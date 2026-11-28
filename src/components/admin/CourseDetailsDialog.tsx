"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CourseDialogSkeleton } from "@/components/ui/skeleton";
import {
  MapPin,
  DollarSign,
  Building2,
  Calendar,
  MessageCircle,
  FileEdit,
  Tag,
  BookOpen,
  Globe,
  Users,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

interface CourseDetailsDialogProps {
  courseId: string | null;
  onClose: () => void;
  onEdit?: (courseId: string) => void;
}

export default function CourseDetailsDialog({
  courseId,
  onClose,
  onEdit,
}: CourseDetailsDialogProps) {
  const router = useRouter();
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!courseId) {
      setCourse(null);
      setError(null);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    axios
      .get(`/api/admin/courses/${courseId}`)
      .then(({ data }) => {
        if (active) {
          setCourse(data?.data || data);
        }
      })
      .catch((err) => {
        if (active) {
          console.error("Error fetching course details:", err);
          setError("فشل في تحميل تفاصيل الدورة، قد تكون حُذفت.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [courseId]);

  const isOpen = Boolean(courseId);

  const formatDate = (dateStr?: string | Date) => {
    if (!dateStr) return "غير محدد";
    try {
      return new Date(dateStr).toLocaleDateString("ar-SY", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return String(dateStr);
    }
  };

  const isFree = course?.pricing?.isFree || course?.price === 0;
  const cost = course?.pricing?.cost || course?.price || 0;
  const currencySymbol =
    course?.pricing?.currency === "TRY"
      ? "₺"
      : course?.pricing?.currency === "SYP"
      ? "ل.س"
      : "$";
  const currencyName =
    course?.pricing?.currency === "TRY"
      ? "ليرة تركية"
      : course?.pricing?.currency === "SYP"
      ? "ليرة سورية"
      : "دولار أمريكي";

  const isOnline =
    course?.locationType === "online" ||
    course?.location?.includes("عن بعد") ||
    course?.location?.includes("أونلاين");
  const isHybrid = course?.locationType === "hybrid";

  const locationDisplay = isOnline
    ? "عن بعد (أونلاين)"
    : isHybrid
    ? `هجين (${course?.locationDetails?.city || course?.location || "إدلب"})`
    : course?.locationDetails?.city || course?.location || "إدلب المدينة";

  const orgName = course?.providingEntity?.name || course?.center || "جهة تدريبية معتمدة";

  const startAge = course?.ageEligibility?.start ?? course?.age?.start;
  const endAge = course?.ageEligibility?.end ?? course?.age?.end;
  const hasAgeConstraint =
    (Number(startAge) > 0) || (Number(endAge) > 0 && Number(endAge) < 100);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[92vh] flex flex-col p-0 rounded-3xl border border-slate-200/90 shadow-2xl overflow-hidden [&>button]:text-slate-400 [&>button]:hover:text-slate-700 bg-white text-right">
        {loading && <CourseDialogSkeleton />}

        {error && (
          <div className="p-12 text-center space-y-3">
            <p className="text-xs sm:text-sm font-bold text-red-600">{error}</p>
            <Button
              variant="outline"
              onClick={onClose}
              className="rounded-xl text-xs font-bold"
            >
              إغلاق النافذة
            </Button>
          </div>
        )}

        {!loading && !error && course && (
          <div className="flex flex-col min-h-0 h-full">
            {/* Header: Exact structure of Control Panel / UserDetailsDialog */}
            <div className="p-5 sm:p-6 border-b border-slate-100 bg-gradient-to-b from-slate-50 to-white shrink-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-[#123D3A] text-white flex items-center justify-center font-black text-xl shadow-xs shrink-0 ring-4 ring-[#123D3A]/10">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <DialogTitle className="text-base sm:text-lg font-black text-slate-900 truncate">
                      {course.title || "دورة بدون عنوان"}
                    </DialogTitle>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <div className="flex items-center gap-1 text-xs text-slate-600 font-bold">
                        <Building2 className="w-3.5 h-3.5 text-[#123D3A] shrink-0" />
                        <span className="truncate max-w-[170px]" title={orgName}>
                          {orgName}
                        </span>
                      </div>
                      <span className="text-slate-300">•</span>
                      <div className="flex items-center gap-1 text-xs text-slate-500 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-[#D58A38] shrink-0" />
                        <span>{locationDisplay}</span>
                      </div>
                      <span className="text-slate-300">•</span>
                      <div className="flex items-center gap-1 text-xs text-slate-400 font-medium">
                        <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{formatDate(course.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Free or Paid Badge */}
                <div className="shrink-0 self-start sm:self-auto">
                  {isFree ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-xs font-black">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      منحة مجانية 100%
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-blue-50 text-blue-800 border border-blue-200/80 text-xs font-black font-mono">
                      <DollarSign className="w-3.5 h-3.5 text-blue-600" />
                      {cost.toLocaleString("ar-SY")} {currencySymbol}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-sm">
              {/* 1. Official Image Poster (Displayed Fully if exists) */}
              {course.image &&
                (course.image.startsWith("http") ||
                  course.image.startsWith("/api/blob") ||
                  course.image.startsWith("/")) && (
                  <div className="relative rounded-2xl border border-slate-200/90 overflow-hidden bg-slate-900/5 p-2 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={course.image}
                      alt={course.title}
                      className="w-full max-h-[260px] object-contain rounded-xl bg-white border border-slate-100"
                    />
                  </div>
                )}

              {/* 2. Featured Summary Card (Amber themed, matching student card) */}
              <div className="p-4 bg-gradient-to-br from-amber-50/90 to-amber-50/40 border border-amber-200/80 rounded-2xl space-y-2.5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-black text-amber-900">
                    <div className="w-6 h-6 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <span>الملخص العام ومحاور التدريب</span>
                  </div>

                  <span className="text-[11px] font-bold text-amber-900 bg-white/90 border border-amber-300 px-2.5 py-0.5 rounded-lg shadow-2xs">
                    {isFree ? "تدريب مجاني" : `رسوم: ${cost} ${currencyName}`}
                  </span>
                </div>

                <div className="p-3 bg-white/80 rounded-xl border border-amber-200/50">
                  <p className="text-xs sm:text-sm font-bold text-slate-900 leading-relaxed whitespace-normal break-words">
                    {course.summary || course.context?.slice(0, 180) || "لا يوجد ملخص مخصص للدورة."}
                  </p>
                </div>
              </div>

              {/* 3. 4 Key Specifications Grid */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/60 space-y-1">
                  <span className="text-[11px] font-bold text-slate-400 block flex items-center gap-1">
                    <Globe className="w-3 h-3 text-[#123D3A]" />
                    نوع ومكان الحضور
                  </span>
                  <span className="font-black text-slate-800 text-xs sm:text-sm block">
                    {locationDisplay}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/60 space-y-1">
                  <span className="text-[11px] font-bold text-slate-400 block flex items-center gap-1">
                    <DollarSign className="w-3 h-3 text-emerald-600" />
                    الرسوم والتمويل
                  </span>
                  <span className="font-black text-slate-800 text-xs sm:text-sm block">
                    {isFree ? "مجاني 100%" : `${cost} ${currencyName}`}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/60 space-y-1">
                  <span className="text-[11px] font-bold text-slate-400 block flex items-center gap-1">
                    <Users className="w-3 h-3 text-purple-600" />
                    الفئة العمرية
                  </span>
                  <span className="font-black text-slate-800 text-xs sm:text-sm block">
                    {hasAgeConstraint
                      ? Number(startAge) > 0 && Number(endAge) > 0 && Number(endAge) < 100
                        ? `من ${startAge} إلى ${endAge} سنة`
                        : Number(startAge) > 0
                        ? `من ${startAge} سنة فما فوق`
                        : `حتى ${endAge} سنة`
                      : "متاح لكافة الأعمار"}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/60 space-y-1">
                  <span className="text-[11px] font-bold text-slate-400 block flex items-center gap-1">
                    <Building2 className="w-3 h-3 text-blue-600" />
                    الجنسية المستهدفة
                  </span>
                  <span className="font-black text-slate-800 text-xs sm:text-sm block">
                    {Array.isArray(course.nationalityEligibility)
                      ? course.nationalityEligibility.join("، ")
                      : course.nationality || "كافة الجنسيات"}
                  </span>
                </div>
              </div>

              {/* 4. Full Context / Content & Requirements */}
              {course.context && (
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-700 block">
                    تفاصيل المحتوى وشروط الالتحاق
                  </span>
                  <div className="p-4 rounded-2xl bg-white border border-slate-200/90 text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                    {course.context}
                  </div>
                </div>
              )}

              {/* 5. Keywords / Tags */}
              {course.keys &&
                (Array.isArray(course.keys) ? course.keys.length > 0 : Boolean(course.keys)) && (
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-slate-500 block flex items-center gap-1">
                      <Tag className="w-3 h-3 text-slate-400" />
                      التصنيفات والكلمات المفتاحية:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(Array.isArray(course.keys)
                        ? course.keys
                        : String(course.keys).split(/[,،]+/)
                      ).map((tag: string, idx: number) => (
                        <span
                          key={idx}
                          className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200/60"
                        >
                          {tag.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
            </div>

            {/* Footer: Close + Edit + WhatsApp without messy links */}
            <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3 shrink-0">
              <Button
                variant="outline"
                onClick={onClose}
                className="rounded-xl text-xs font-bold h-10 px-4 border-slate-200 text-slate-700 hover:bg-slate-100"
              >
                إغلاق النافذة
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  onClick={() => {
                    if (onEdit) {
                      onEdit(course._id);
                    } else {
                      router.push(`?editCourseId=${course._id}`);
                    }
                  }}
                  className="rounded-xl text-xs font-black h-10 px-4 bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-1.5 shadow-xs transition active:scale-95"
                >
                  <FileEdit className="w-3.5 h-3.5" />
                  <span>تعديل الدورة</span>
                </Button>

                <Link
                  href={`/admin/send-training?courseId=${course._id}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs transition shadow-2xs active:scale-95"
                >
                  <MessageCircle className="w-4 h-4 fill-white/20" />
                  <span>مراسلة واتساب</span>
                </Link>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
