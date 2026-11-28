import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import ShortLink from '@/models/ShortLink';
import { authorizeAdmin } from '@/lib/auth';

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await authorizeAdmin(req);
    if (!auth.authorized) return auth.response;

    const { id } = await params;
    if (!id) {
      return NextResponse.json({ success: false, message: 'معرف الرابط مطلوب' }, { status: 400 });
    }

    await connectToDatabase();
    const link = await ShortLink.findById(id);
    if (!link) {
      return NextResponse.json({ success: false, message: 'الرابط غير موجود' }, { status: 404 });
    }

    // Soft delete
    link.deleteState = true;
    await link.save();

    return NextResponse.json({ success: true, message: 'تم حذف الرابط المختصر بنجاح' });
  } catch (error: any) {
    console.error('Error deleting short link:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await authorizeAdmin(req);
    if (!auth.authorized) return auth.response;

    const { id } = await params;
    if (!id) {
      return NextResponse.json({ success: false, message: 'معرف الرابط مطلوب' }, { status: 400 });
    }

    const body = await req.json();
    const { title, isActive } = body;

    await connectToDatabase();
    const link = await ShortLink.findById(id);
    if (!link) {
      return NextResponse.json({ success: false, message: 'الرابط غير موجود' }, { status: 404 });
    }

    if (typeof title === 'string') {
      link.title = title.trim();
    }
    if (typeof isActive === 'boolean') {
      link.isActive = isActive;
    }

    await link.save();

    return NextResponse.json({
      success: true,
      data: link,
      message: 'تم تحديث الرابط بنجاح',
    });
  } catch (error: any) {
    console.error('Error updating short link:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
