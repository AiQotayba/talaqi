import MarkdownIt from 'markdown-it';
import Link from 'next/link';
import mongoose from 'mongoose';
import { connectToDatabase } from '@/lib/db';
import Course from '@/models/Course';
import { 
  Building2, 
  MapPin, 
  Calendar, 
  Users, 
  DollarSign, 
  Bus, 
  Share2, 
  ExternalLink, 
  CheckCircle2, 
  Sparkles,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import CourseFloatingCTA from '@/components/courses/CourseFloatingCTA';

function isSafeUrl(url: string): boolean {
    if (!url || typeof url !== 'string') return false;
    try {
        const parsed = new URL(url);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
        return false;
    }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    try {
        if (!id || !mongoose.isValidObjectId(id)) {
            return { title: 'تفاصيل الدورة التدريبية | تلاقي' };
        }
        await connectToDatabase();
        const course = await Course.findOne({
            _id: id,
            status: 'published',
            deleteState: { $ne: true },
        }).lean();
        if (course) {
            return {
                title: `${course.title} | تلاقي`,
                description: course.summary || course.title,
                openGraph: {
                    title: course.title,
                    description: course.summary || course.title,
                },
            };
        }
    } catch (e) {}

    return {
        title: 'تفاصيل الدورة التدريبية | تلاقي',
    };
}

interface OneCourseProps {
    params: Promise<{ id: string }>;
    searchParams?: Promise<{ exp?: string; validUntil?: string }>;
}

export default async function OneCourse({ params, searchParams }: OneCourseProps) {
    const { id } = await params;
    const resolvedSearchParams = searchParams ? await searchParams : {};
    const expParam = resolvedSearchParams?.exp || resolvedSearchParams?.validUntil || null;
    // Security: html: false prevents Stored XSS from arbitrary HTML tags in course descriptions
    const md = new MarkdownIt({ html: false, linkify: true });

    let course: any = null;
    try {
        if (id && mongoose.isValidObjectId(id)) {
            await connectToDatabase();
            course = await Course.findOne({
                _id: id,
                status: 'published',
                deleteState: { $ne: true },
            }).lean();
        }
    } catch (err) {
        console.error("Error loading course:", err);
    }

    if (!course) {
        return (
            <div className="w-full max-w-4xl mx-auto px-4 py-20 text-center">
                <div className="w-16 h-16 mx-auto rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-4">
                    <Sparkles className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-black text-slate-900 mb-2">الدورة غير موجودة أو انتهى موعدها</h2>
                <p className="text-slate-500 text-sm mb-6">قد تكون الدورة قد أُغلقت أو تم تحديث رابطها.</p>
                <Link
                    href="/courses"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary-600 text-white font-bold text-sm hover:bg-primary-700 transition"
                >
                    <ArrowRight className="w-4 h-4" />
                    <span>تصفح الدورات الأخرى المتاحة</span>
                </Link>
            </div>
        );
    }

    const {
        title,
        context,
        links,
        location,
        locationDetails,
        ageEligibility,
        age,
        nationality,
        price,
        pricing,
        image,
        providingEntity,
        publishingEntity,
        dates,
    } = course;

    const actualPrice = pricing?.cost ?? price;
    const isFree = pricing?.isFree ?? (actualPrice === 0);
    const currencySymbol = pricing?.currency === "TRY" ? "₺" : pricing?.currency === "SYP" ? "ل.س" : "$";
    const priceText = isFree
        ? "مجانية 100%"
        : pricing?.currency === "TRY"
            ? `${Number(actualPrice).toLocaleString("ar-SY")} ₺`
            : pricing?.currency === "SYP"
                ? `${Number(actualPrice).toLocaleString("ar-SY")} ل.س`
                : `${actualPrice} $`;

    const displayLocation = location || locationDetails?.city || "أونلاين (عن بعد)";
    const startAge = ageEligibility?.start ?? age?.start;
    const endAge = ageEligibility?.end ?? age?.end;
    const hasAgeConstraint = (Number(startAge) > 0) || (Number(endAge) > 0 && Number(endAge) < 100);
    const ageText = hasAgeConstraint
        ? (Number(startAge) > 0 && Number(endAge) > 0 && Number(endAge) < 100
            ? `من ${startAge} لـ ${endAge} سنة`
            : Number(startAge) > 0
                ? `من ${startAge} سنة فما فوق`
                : `حتى ${endAge} سنة`)
        : null;

    const providingName = providingEntity?.name || "";
    const publishingName = publishingEntity?.name || "";
    const safeLinks = Array.isArray(links) ? links.filter(isSafeUrl) : [];

    const now = new Date();

    // Link Expiry Check (?exp=<timestamp_from_Date.now> or ISO):
    // The link's validity controls hiding the "طلب الدورة وتسجيل الاهتمام" button during that 1 week window.
    let isLinkActive = false;
    if (expParam) {
        let expDate: Date | null = null;
        if (/^\d+$/.test(expParam)) {
            const num = Number(expParam);
            expDate = new Date(num < 10000000000 ? num * 1000 : num);
        } else {
            expDate = new Date(expParam);
        }

        if (expDate && !isNaN(expDate.getTime())) {
            isLinkActive = now.getTime() <= expDate.getTime();
        }
    }

    // Hide interest button during the 1 week validity of the campaign link
    const hideInterestButton = isLinkActive && safeLinks.length > 0;

    return (
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-5 space-y-4">
            {/* Course Header Banner */}
            <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 sm:p-6">
                    
                    {/* Main Content Info: Title, Location & Age, then Registration CTA */}
                    <div className="lg:col-span-7 order-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2.5">
                            {/* 1. Title: Smaller, focused font size */}
                            <h1 className="text-lg sm:text-xl md:text-2xl font-black text-slate-900 leading-snug">
                                {title}
                            </h1>

                            {/* 2. Location (Pin) and Age only */}
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm font-bold text-slate-700">
                                <div className="flex items-center gap-1.5">
                                    <MapPin className="w-4 h-4 text-[#D58A38] shrink-0" />
                                    <span>{displayLocation}</span>
                                </div>

                                {ageText && (
                                    <div className="flex items-center gap-1.5 text-slate-600">
                                        <Users className="w-4 h-4 text-slate-400 shrink-0" />
                                        <span>{ageText}</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* 3. Primary Registration CTA */}
                        <div className="pt-1">
                            {hideInterestButton ? (
                                <div className="space-y-2.5">
                                    <a
                                        href={safeLinks[0]}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="w-full py-3.5 sm:py-4 px-6 rounded-2xl bg-[#123D3A] hover:bg-[#0E2F2D] text-white font-black text-sm sm:text-base text-center shadow-md shadow-[#123D3A]/20 transition flex items-center justify-center gap-2.5 group active:scale-[0.99]"
                                    >
                                        <span>التسجيل المباشر في التدريب 🚀</span>
                                        <ExternalLink className="w-4 h-4 sm:w-5 sm:h-5 group-hover:translate-x-[-2px] transition-transform" />
                                    </a>

                                    <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200/80 text-xs font-bold text-emerald-800">
                                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                        <span>التسجيل متاح ومباشر عبر استمارة الجهة المقدمة. اضغط على الزر أعلاه للبدء.</span>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                                    {safeLinks.length > 0 && (
                                        <a
                                            href={safeLinks[0]}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex-1 py-3.5 px-6 rounded-xl bg-[#123D3A] hover:bg-[#0E2F2D] text-white font-extrabold text-sm text-center shadow-md transition flex items-center justify-center gap-2"
                                        >
                                            <span>التسجيل المباشر في الاستمارة 🚀</span>
                                            <ExternalLink className="w-4 h-4" />
                                        </a>
                                    )}

                                    <Link
                                        href={`/apply?interest=${encodeURIComponent(title)}`}
                                        className="flex-1 py-3.5 px-6 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm text-center shadow-md transition flex items-center justify-center gap-2"
                                    >
                                        <span>طلب الدورة وتسجيل اهتمامي ✨</span>
                                        <Sparkles className="w-4 h-4 text-[#D58A38]" />
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Thumbnail / Poster */}
                    <div className="lg:col-span-5 order-2 flex items-center justify-center">
                        {image && image.length > 5 ? (
                            <img
                                loading="lazy"
                                src={image}
                                alt={title}
                                className="w-full max-h-[260px] sm:max-h-[280px] object-cover rounded-2xl shadow-sm border border-slate-100"
                            />
                        ) : (
                            <div className="w-full min-h-[200px] bg-gradient-to-br from-[#123D3A] via-[#164e4a] to-[#206C63] rounded-2xl flex flex-col items-center justify-center text-white p-6 text-center shadow-xs">
                                <Building2 className="w-12 h-12 mb-3 opacity-80" />
                                <span className="font-bold text-base opacity-95">{providingName || "دورة تدريبية معتمدة"}</span>
                            </div>
                        )}
                    </div>

                </div>
            </div>

            {/* Course Context / Body Details */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-8 shadow-xs space-y-5">
                <div className="border-b border-slate-100 pb-3">
                    <h2 className="text-lg sm:text-xl font-black text-slate-900">تفاصيل ومحاور التدريب</h2>
                    <p className="text-xs text-slate-500 mt-0.5">المعلومات والشروط الكاملة الصادرة عن الجهة التدريبية</p>
                </div>

                {/* Metadata Badges moved here to Details */}
                <div className="flex flex-wrap items-center gap-2 pb-2">
                    {providingName && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-[#123D3A]/5 text-[#123D3A] border border-[#123D3A]/15">
                            <Building2 className="w-3.5 h-3.5 text-[#123D3A]" />
                            <span>الجهة المقدمة: {providingName}</span>
                        </span>
                    )}

                    <span className={cn(
                        "text-xs font-black px-3 py-1.5 rounded-xl border inline-flex items-center gap-1",
                        isFree
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : "bg-slate-100 text-slate-800 border-slate-200"
                    )}>
                        <DollarSign className="w-3.5 h-3.5" />
                        <span>الرسوم: {priceText}</span>
                    </span>

                    {nationality && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 border border-slate-200/80">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>الجنسية: {nationality === 'All' ? 'متاح لجميع الجنسيات' : nationality}</span>
                        </span>
                    )}

                    {dates?.startDate && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 border border-slate-200/80">
                            <Calendar className="w-3.5 h-3.5 text-slate-500" />
                            <span>تاريخ البدء: {new Date(dates.startDate).toLocaleDateString('ar-LB')}</span>
                        </span>
                    )}

                    {publishingName && publishingName !== providingName && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1.5 rounded-xl bg-slate-50 text-slate-600 border border-slate-200/60">
                            <span>نشر بواسطة: {publishingName}</span>
                        </span>
                    )}
                </div>

                <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed text-sm sm:text-base space-y-4">
                    {context?.split("\\n").filter(Boolean).map((line: string, index: number) => (
                        <div key={index} dangerouslySetInnerHTML={{ __html: md.render(line) }} />
                    ))}
                </div>

                {/* Additional Links list */}
                {safeLinks.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-slate-100 bg-slate-50 p-4 rounded-xl">
                        <h4 className="text-sm font-bold text-slate-900 mb-2">روابط الاستمارات والتسجيل المرفقة:</h4>
                        <div className="space-y-1.5">
                            {safeLinks.map((link: string, index: number) => (
                                <a
                                    key={index}
                                    href={link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs sm:text-sm text-primary-700 hover:text-primary-800 font-semibold flex items-center gap-1.5 break-all"
                                >
                                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                                    <span>{link}</span>
                                </a>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Mobile Floating Sticky Registration Bar */}
            <CourseFloatingCTA
                title={title}
                registrationUrl={safeLinks[0] || null}
                interestUrl={`/apply?interest=${encodeURIComponent(title)}`}
                isFree={isFree}
                priceText={priceText}
                providingName={providingName}
            />
        </div>
    );
}