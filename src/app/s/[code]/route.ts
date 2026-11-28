import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import ShortLink from '@/models/ShortLink';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    if (!code) {
      return NextResponse.redirect(new URL('/', request.url), 307);
    }

    await connectToDatabase();
    const shortLink = await ShortLink.findOne({
      shortCode: code.trim(),
      isActive: true,
      deleteState: { $ne: true },
    });

    if (!shortLink) {
      return NextResponse.redirect(new URL('/courses?ref=link_not_found', request.url), 307);
    }

    // Check expiration if expiresAt is set
    if (shortLink.expiresAt && new Date() > new Date(shortLink.expiresAt)) {
      return NextResponse.redirect(new URL('/courses?ref=link_expired', request.url), 307);
    }

    // Increment click count asynchronously without slowing down user redirect
    ShortLink.updateOne(
      { _id: shortLink._id },
      {
        $inc: { clicks: 1 },
        $set: { lastClickedAt: new Date() },
      }
    ).catch((err) => {
      console.error('Error incrementing short link clicks:', err);
    });

    let destination = shortLink.originalUrl?.trim();
    if (!destination) {
      return NextResponse.redirect(new URL('/', request.url), 307);
    }

    // Handle relative paths
    if (destination.startsWith('/')) {
      return NextResponse.redirect(new URL(destination, request.url), 307);
    }

    // Handle external or absolute URLs
    if (!destination.startsWith('http://') && !destination.startsWith('https://')) {
      destination = `https://${destination}`;
    }

    return NextResponse.redirect(new URL(destination), 307);
  } catch (error) {
    console.error('Error in short link redirection:', error);
    return NextResponse.redirect(new URL('/', request.url), 307);
  }
}
