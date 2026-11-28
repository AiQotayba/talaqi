import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import Course from '@/models/Course';
import { authorizeAdmin } from '@/lib/auth';

export async function GET(req: NextRequest) {
  try {
    const auth = await authorizeAdmin(req);
    if (!auth.authorized) return auth.response;

    await connectToDatabase();
    const { searchParams } = new URL(req.url);

    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.max(1, parseInt(searchParams.get('limit') || '10', 10));
    const search = searchParams.get('search')?.trim();
    const pricingFilter = searchParams.get('pricing');
    const statusFilter = searchParams.get('status');
    const centerFilter = searchParams.get('center');
    const periodFilter = searchParams.get('period');
    const locationTypeFilter = searchParams.get('locationType');
    const sortField = searchParams.get('sort_field') || 'createdAt';
    const sortOrder = searchParams.get('sort_order') === 'asc' ? 1 : -1;

    const conditions: any[] = [{ deleteState: { $ne: true } }];

    // Search filter across title, summary, provider, and city
    if (search) {
      const regex = new RegExp(search.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&'), 'i');
      conditions.push({
        $or: [
          { title: regex },
          { summary: regex },
          { 'providingEntity.name': regex },
          { 'locationDetails.city': regex },
          { location: regex },
          { keys: regex },
        ],
      });
    }

    // Organizing Entity (Center) filter
    if (centerFilter && centerFilter !== 'all') {
      const centerRegex = new RegExp(`^${centerFilter.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')}$`, 'i');
      conditions.push({
        $or: [
          { 'providingEntity.name': centerRegex },
          { center: centerRegex },
        ],
      });
    }

    // Published Date / Period filter
    if (periodFilter && periodFilter !== 'all') {
      const now = new Date();
      let start: Date | null = null;
      if (periodFilter === 'today') {
        start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
      } else if (periodFilter === 'week') {
        start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      } else if (periodFilter === 'month') {
        start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
      } else if (periodFilter === '30days') {
        start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      }
      if (start) {
        conditions.push({ createdAt: { $gte: start } });
      }
    }

    // Location Type filter (online, in_person, hybrid)
    if (locationTypeFilter && locationTypeFilter !== 'all') {
      conditions.push({ locationType: locationTypeFilter });
    }

    // Pricing filter
    if (pricingFilter === 'free') {
      conditions.push({
        $or: [{ 'pricing.isFree': true }, { price: 0 }],
      });
    } else if (pricingFilter === 'paid') {
      conditions.push({
        'pricing.isFree': false,
        $or: [{ 'pricing.cost': { $gt: 0 } }, { price: { $gt: 0 } }],
      });
    }

    // Status filter
    if (statusFilter && statusFilter !== 'all') {
      conditions.push({ status: statusFilter });
    }

    const query = conditions.length === 1 ? conditions[0] : { $and: conditions };

    // Sort options
    const sortOption: any = {};
    if (sortField === 'id' || sortField === '_id') {
      sortOption._id = sortOrder;
    } else if (sortField === 'pricing') {
      sortOption['pricing.cost'] = sortOrder;
    } else {
      sortOption[sortField] = sortOrder;
      if (sortField !== '_id') {
        sortOption._id = -1;
      }
    }

    const skip = (page - 1) * limit;

    const [total, data, rawCenters] = await Promise.all([
      Course.countDocuments(query),
      Course.find(query)
        .sort(sortOption)
        .skip(skip)
        .limit(limit)
        .lean(),
      Course.distinct('providingEntity.name', { deleteState: { $ne: true } }),
    ]);

    const distinctCenters = Array.from(new Set(rawCenters.filter(Boolean)));

    return NextResponse.json({
      isError: false,
      data,
      meta: {
        current_page: page,
        last_page: Math.ceil(total / limit) || 1,
        per_page: limit,
        total,
        centers: distinctCenters,
      },
    });
  } catch (error: any) {
    console.error('Admin Courses GET Error:', error);
    return NextResponse.json(
      { isError: true, message: error.message || 'حدث خطأ في الخادم' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await authorizeAdmin(req);
    if (!auth.authorized) return auth.response;

    const user = auth.user;
    const body = await req.json();
    await connectToDatabase();

    // 1. تنظيف وتأمين حقل الصورة لمنع أخطاء Cast to string (مثل كائن FileList { '0': {} })
    if (typeof body.image !== 'string' || body.image.trim() === '[object Object]') {
      body.image = '';
    } else {
      body.image = body.image.trim();
    }

    // 2. معالجة الروابط
    if (typeof body.links === 'string') {
      body.links = body.links.split(/[\n,]+/).map((l: string) => l.trim()).filter(Boolean);
    } else if (!Array.isArray(body.links)) {
      body.links = [];
    }

    // 3. معالجة الكلمات المفتاحية
    if (typeof body.keys === 'string') {
      body.keys = body.keys.split(/[\n,]+/).map((k: string) => k.trim()).filter(Boolean);
    } else if (!Array.isArray(body.keys)) {
      body.keys = [];
    }

    // 4. مطابقة الفئة العمرية
    const rawAge = body.ageEligibility || body.age;
    const startAge = Number(rawAge?.start);
    const endAge = Number(rawAge?.end);
    if (startAge > 0 || (endAge > 0 && endAge < 100)) {
      body.ageEligibility = {
        start: Math.min(100, Math.max(0, startAge || 0)),
        end: Math.min(100, Math.max(0, endAge || 100)),
      };
      body.age = body.ageEligibility;
    } else {
      delete body.age;
      delete body.ageEligibility;
    }

    // 5. مطابقة الجنسيات
    if (!body.nationalityEligibility && body.nationality) {
      body.nationalityEligibility = Array.isArray(body.nationality)
        ? body.nationality
        : [body.nationality];
    }

    // 6. إعداد الجهة الناشرة إن لم تكن محددة
    if (!body.publishingEntity) {
      body.publishingEntity = {
        publisherType: 'platform',
        publisherId: user?._id || null,
        name: user?.name || 'منصة تلاقي',
      };
    }

    // 7. إعداد الجهة المقدمة إن لم تكن محددة
    if (!body.providingEntity) {
      body.providingEntity = {
        name: body.center || 'جهة تدريبية',
        logo: '',
      };
    }

    // 8. تسوية العملة والرسوم (دعم USD و TRY و SYP)
    const normalizeCurrency = (curr?: string) => {
      if (curr === 'TRY') return 'TRY';
      if (curr === 'SYP') return 'SYP';
      return 'USD';
    };

    if (body.pricing) {
      body.pricing.currency = normalizeCurrency(body.pricing.currency || body.currency);
    } else if (body.price !== undefined) {
      const cost = Number(body.price) || 0;
      body.pricing = {
        isFree: cost === 0,
        cost,
        currency: normalizeCurrency(body.currency),
      };
    }

    const newCourse = await Course.create(body);
    return NextResponse.json({ isError: false, data: newCourse }, { status: 201 });
  } catch (error: any) {
    console.error('Course Creation Error:', error);
    return NextResponse.json({ isError: true, message: error.message }, { status: 400 });
  }
}
