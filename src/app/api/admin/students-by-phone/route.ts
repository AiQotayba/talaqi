import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import UserDetails from '@/models/UserDetails';
import { authorizeAdmin } from '@/lib/auth';

function normalizePhone(phone: any): string {
  if (!phone) return '';
  let clean = String(phone).replace(/[^0-9]/g, '');
  if (clean.startsWith('00963')) clean = clean.substring(5);
  else if (clean.startsWith('963')) clean = clean.substring(3);
  else if (clean.startsWith('09')) clean = clean.substring(1);
  else if (clean.startsWith('0')) clean = clean.substring(1);
  return clean; // returns 9-digit local key e.g. "93112345"
}

function formatDisplayPhone(raw: string, cleanKey: string): string {
  if (raw && (raw.startsWith('09') || raw.startsWith('+963'))) {
    return raw;
  }
  return cleanKey ? `0${cleanKey}` : raw || 'غير محدد';
}

export async function GET(req: NextRequest) {
  try {
    const auth = await authorizeAdmin(req);
    if (!auth.authorized) return auth.response;

    await connectToDatabase();
    const { searchParams } = new URL(req.url);

    const search = searchParams.get('search')?.trim().toLowerCase() || '';
    const duplicatesOnly = searchParams.get('duplicates_only') === 'true';
    const districtFilter = searchParams.get('district')?.trim() || '';
    const dateFilter = searchParams.get('date_filter')?.trim() || '';
    const sortBy = searchParams.get('sort_by') || 'most_requests'; // 'most_requests' | 'recent' | 'name'
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.max(1, parseInt(searchParams.get('limit') || '20', 10));

    // 1. Base Query
    const baseQuery: any = {
      deleteState: { $ne: true },
      phone: { $exists: true, $ne: '' },
    };

    // Geographic District Filter
    if (districtFilter && districtFilter !== 'all' && districtFilter !== 'الكل') {
      baseQuery.$or = [
        { District: { $regex: districtFilter, $options: 'i' } },
        { city: { $regex: districtFilter, $options: 'i' } },
      ];
    }

    // Date Range Filter
    const now = new Date();
    let dateRange: { $gte?: Date; $lte?: Date } | null = null;

    if (dateFilter === 'today') {
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
      const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      dateRange = { $gte: todayStart, $lte: todayEnd };
    } else if (dateFilter === 'week') {
      const dayOfWeek = now.getDay();
      const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek, 0, 0, 0);
      const weekEnd = new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000 - 1);
      dateRange = { $gte: weekStart, $lte: weekEnd };
    } else if (dateFilter === 'month') {
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
      const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      const monthEnd = new Date(now.getFullYear(), now.getMonth(), daysInMonth, 23, 59, 59, 999);
      dateRange = { $gte: monthStart, $lte: monthEnd };
    } else if (dateFilter === '30days') {
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      dateRange = { $gte: thirtyDaysAgo };
    }

    if (dateRange) {
      baseQuery.$and = [
        {
          $or: [
            { createdAt: dateRange },
            { create_at: dateRange },
          ],
        },
      ];
    }

    const rawDocs: any[] = await UserDetails.find(baseQuery)
      .sort({ createdAt: -1, create_at: -1 })
      .lean();

    // 2. Group by normalized phone
    interface GroupItem {
      phoneKey: string;
      displayPhone: string;
      whatsappNumber: string;
      allPhones: Set<string>;
      names: Set<string>;
      districts: Set<string>;
      totalRequests: number;
      firstDate: Date;
      lastDate: Date;
      requests: any[];
    }

    const groupedMap = new Map<string, GroupItem>();

    for (const doc of rawDocs) {
      const rawPhone = String(doc.phone || '').trim();
      const cleanKey = normalizePhone(rawPhone) || rawPhone;

      if (!groupedMap.has(cleanKey)) {
        groupedMap.set(cleanKey, {
          phoneKey: cleanKey,
          displayPhone: formatDisplayPhone(rawPhone, cleanKey),
          whatsappNumber: cleanKey.startsWith('9') ? `963${cleanKey}` : cleanKey,
          allPhones: new Set<string>(),
          names: new Set<string>(),
          districts: new Set<string>(),
          totalRequests: 0,
          firstDate: doc.createdAt || doc.create_at || new Date(),
          lastDate: doc.createdAt || doc.create_at || new Date(),
          requests: [],
        });
      }

      const group = groupedMap.get(cleanKey);
      if (!group) continue;
      group.totalRequests += 1;
      if (rawPhone) group.allPhones.add(rawPhone);
      if (doc.fullName) group.names.add(doc.fullName.trim());
      if (doc.District) group.districts.add(doc.District.trim());

      const docDate = new Date(doc.createdAt || doc.create_at || Date.now());
      if (docDate < new Date(group.firstDate)) group.firstDate = docDate;
      if (docDate > new Date(group.lastDate)) group.lastDate = docDate;

      group.requests.push({
        _id: String(doc._id),
        fullName: doc.fullName || '',
        phone: rawPhone,
        interests: doc.interests || 'طلب تدريب عام',
        requiredCourses: doc.requiredCourses || [],
        District: doc.District || '',
        city: doc.city || '',
        educationLevel: doc.educationLevel || '',
        specialization: doc.specialization || '',
        work: doc.work || '',
        createdAt: doc.createdAt || doc.create_at || new Date(),
      });
    }

    // 3. Convert Sets to Arrays and prepare final candidate objects
    let candidates = Array.from(groupedMap.values()).map((g) => {
      const allNamesArr: string[] = Array.from(g.names);
      const primaryName: string = allNamesArr.slice().sort((a, b) => b.length - a.length)[0] || 'طالب مسجل';

      return {
        phoneKey: g.phoneKey,
        displayPhone: g.displayPhone,
        whatsappNumber: g.whatsappNumber,
        allPhones: Array.from(g.allPhones),
        primaryName,
        allNames: allNamesArr,
        hasMultipleNames: allNamesArr.length > 1,
        totalRequests: g.totalRequests,
        districts: Array.from(g.districts),
        firstDate: g.firstDate,
        lastDate: g.lastDate,
        requests: g.requests.sort(
          (a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ),
      };
    });

    // 4. Calculate Stats
    const totalUniquePhones = candidates.length;
    const candidatesWithMultipleRequests = candidates.filter((c) => c.totalRequests > 1).length;
    const totalRawRequests = rawDocs.length;

    // 5. Duplicates Only Filter
    if (duplicatesOnly) {
      candidates = candidates.filter((c) => c.totalRequests > 1);
    }

    // 6. Search Filter
    if (search) {
      candidates = candidates.filter((c) => {
        const phoneMatch = c.phoneKey.includes(search) || c.displayPhone.includes(search);
        const nameMatch = c.allNames.some((n: string) => n.toLowerCase().includes(search));
        const districtMatch = c.districts.some((d: string) => d.toLowerCase().includes(search));
        const interestMatch = c.requests.some((r: any) =>
          String(r.interests || '').toLowerCase().includes(search)
        );
        return phoneMatch || nameMatch || districtMatch || interestMatch;
      });
    }

    // 7. Sort
    if (sortBy === 'recent') {
      candidates.sort((a, b) => new Date(b.lastDate).getTime() - new Date(a.lastDate).getTime());
    } else if (sortBy === 'name') {
      candidates.sort((a, b) => a.primaryName.localeCompare(b.primaryName, 'ar'));
    } else {
      candidates.sort((a, b) => {
        if (b.totalRequests !== a.totalRequests) {
          return b.totalRequests - a.totalRequests;
        }
        return new Date(b.lastDate).getTime() - new Date(a.lastDate).getTime();
      });
    }

    // 8. Pagination
    const totalFiltered = candidates.length;
    const totalPages = Math.ceil(totalFiltered / limit) || 1;
    const startIndex = (page - 1) * limit;
    const paginatedCandidates = candidates.slice(startIndex, startIndex + limit);

    return NextResponse.json({
      success: true,
      stats: {
        totalUniquePhones,
        candidatesWithMultipleRequests,
        totalRawRequests,
        filteredCount: totalFiltered,
      },
      pagination: {
        totalCandidates: totalFiltered,
        totalPages,
        currentPage: page,
        limit,
      },
      candidates: paginatedCandidates,
    });
  } catch (error: any) {
    console.error('Error fetching students by phone:', error);
    return NextResponse.json(
      { success: false, message: 'حدث خطأ أثناء تجميع طلبات الطلاب حسب رقم الهاتف', error: error.message },
      { status: 500 }
    );
  }
}
