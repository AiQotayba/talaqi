import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { connectToDatabase } from '@/lib/db';
import ShortLink from '@/models/ShortLink';
import { authorizeAdmin } from '@/lib/auth';

function getBaseUrl(req: NextRequest): string {
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || 'talaqi.vercel.app';
  const proto = req.headers.get('x-forwarded-proto') || (host.includes('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}

function generateShortCode(length = 6): string {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(length);
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars[bytes[i] % chars.length];
  }
  return code;
}

export async function GET(req: NextRequest) {
  try {
    const auth = await authorizeAdmin(req);
    if (!auth.authorized) return auth.response;

    await connectToDatabase();

    const searchParams = req.nextUrl.searchParams;
    const search = searchParams.get('search')?.trim() || '';
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
    const limit = Math.max(1, Math.min(100, parseInt(searchParams.get('limit') || '50', 10)));
    const skip = (page - 1) * limit;

    const query: any = { deleteState: { $ne: true } };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { shortCode: { $regex: search, $options: 'i' } },
        { originalUrl: { $regex: search, $options: 'i' } },
      ];
    }

    const [shortLinks, total, totalStats] = await Promise.all([
      ShortLink.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      ShortLink.countDocuments(query),
      ShortLink.aggregate([
        { $match: { deleteState: { $ne: true } } },
        { $group: { _id: null, totalClicks: { $sum: '$clicks' } } },
      ]),
    ]);

    const baseUrl = getBaseUrl(req);
    const enrichedLinks = shortLinks.map((item: any) => ({
      ...item,
      shortUrl: `${baseUrl}/s/${item.shortCode}`,
    }));

    return NextResponse.json({
      success: true,
      data: enrichedLinks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      stats: {
        totalLinks: total,
        totalClicks: totalStats[0]?.totalClicks || 0,
      },
    });
  } catch (error: any) {
    console.error('Error fetching short links:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await authorizeAdmin(req);
    if (!auth.authorized) return auth.response;

    const body = await req.json();
    const { originalUrl, title, customCode, description } = body || {};

    if (!originalUrl || typeof originalUrl !== 'string' || !originalUrl.trim()) {
      return NextResponse.json(
        { success: false, message: 'الرابط الأصلي مطلوب' },
        { status: 400 }
      );
    }

    const cleanUrl = originalUrl.trim();
    await connectToDatabase();
    const baseUrl = getBaseUrl(req);

    // Rule: If the URL was already shortened before, return the existing short link!
    const existing = await ShortLink.findOne({
      originalUrl: cleanUrl,
      deleteState: { $ne: true },
    });

    if (existing) {
      if (title && !existing.title) {
        existing.title = title.trim();
        await existing.save();
      }

      return NextResponse.json({
        success: true,
        isExisting: true,
        shortCode: existing.shortCode,
        shortUrl: `${baseUrl}/s/${existing.shortCode}`,
        data: existing,
        message: 'تم استرجاع الرابط المختصر الموجود مسبقاً لهذا الرابط',
      });
    }

    // Handle Custom Code or Auto Generation
    let codeToUse = '';
    if (customCode && typeof customCode === 'string' && customCode.trim()) {
      const sanitized = customCode.trim();
      if (!/^[a-zA-Z0-9_-]{3,30}$/.test(sanitized)) {
        return NextResponse.json(
          {
            success: false,
            message: 'الكود المخصص غير صالح (يجب أن يتكون من 3 إلى 30 حرف أو رقم أو شرطة)',
          },
          { status: 400 }
        );
      }

      const duplicate = await ShortLink.findOne({ shortCode: sanitized });
      if (duplicate) {
        return NextResponse.json(
          { success: false, message: 'الكود المخصص مستخدم مسبقاً، يرجى اختيار كود آخر' },
          { status: 409 }
        );
      }
      codeToUse = sanitized;
    } else {
      let isUnique = false;
      let attempts = 0;
      while (!isUnique && attempts < 10) {
        codeToUse = generateShortCode(6);
        const duplicate = await ShortLink.findOne({ shortCode: codeToUse });
        if (!duplicate) {
          isUnique = true;
        }
        attempts++;
      }
      if (!isUnique) {
        codeToUse = generateShortCode(8);
      }
    }

    const newLink = await ShortLink.create({
      originalUrl: cleanUrl,
      shortCode: codeToUse,
      title: title?.trim() || '',
      description: description?.trim() || '',
      clicks: 0,
      isActive: true,
      deleteState: false,
      createdBy: auth.user?._id?.toString() || auth.user?.email || 'admin',
    });

    return NextResponse.json(
      {
        success: true,
        isExisting: false,
        shortCode: newLink.shortCode,
        shortUrl: `${baseUrl}/s/${newLink.shortCode}`,
        data: newLink,
        message: 'تم إنشاء الرابط المختصر بنجاح',
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error creating short link:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
