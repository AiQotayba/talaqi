"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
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
  Building2,
  Calendar,
  Sparkles,
  FileEdit,
  Clock,
  CheckCircle2,
  FileText,
  Bot,
} from "lucide-react";

interface DefCourseDetailsDialogProps {
  draftId: string | null;
  onClose: () => void;
  onAIGenerate?: (draftId: string) => void;
}

export default function DefCourseDetailsDialog({
  draftId,
  onClose,
  onAIGenerate,
}: DefCourseDetailsDialogProps) {
  const router = useRouter();
  const [draft, setDraft] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!draftId) {
      setDraft(null);
      setError(null);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    axios
      .get(`/api/admin/def-courses/${draftId}`)
      .then(({ data }) => {
        if (active) {
          setDraft(data?.data || data);
        }
      })
      .catch((err) => {
        if (active) {
          console.error("Error fetching draft details:", err);
          setError("فشل في تحميل تفاصيل المسودة، قد تكون حُذفت.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [draftId]);

  const isOpen = Boolean(draftId);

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

  const isApproved = draft?.status === "approved";
  const orgName = draft?.organizationName || draft?.Source || "جهة غير محددة";
  const location = draft?.location || "غير محدد";

  const handleGenerate = () => {
    if (!draftId) return;
    if (onAIGenerate) {
      onAIGenerate(draftId);
    } else {
      router.push(`/admin/ai-course?draftId=${draftId}`);
    }
    onClose();
  };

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

        {!loading && !error && draft && (
          <div className="flex flex-col min-h-0 h-full">
            {/* Header: Exact structure of Control Panel / UserDetailsDialog */}
            <div className="p-5 sm:p-6 border-b border-slate-100 bg-gradient-to-b from-slate-50 to-white shrink-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-700 to-indigo-700 text-white flex items-center justify-center font-black text-xl shadow-xs shrink-0 ring-4 ring-purple-600/10">
                    <FileEdit className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <DialogTitle className="text-base sm:text-lg font-black text-slate-900 truncate">
                      {draft.title || draft.rawText?.slice(0, 40) || "مسودة إعلان تدريبي"}
                    </DialogTitle>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <div className="flex items-center gap-1 text-xs text-slate-600 font-bold">
                        <Building2 className="w-3.5 h-3.5 text-purple-700 shrink-0" />
                        <span className="truncate max-w-[170px]" title={orgName}>
                          {orgName}
                        </span>
                      </div>
                      <span className="text-slate-300">•</span>
                      <div className="flex items-center gap-1 text-xs text-slate-500 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-[#D58A38] shrink-0" />
                        <span>{location}</span>
                      </div>
                      <span className="text-slate-300">•</span>
                      <div className="flex items-center gap-1 text-xs text-slate-400 font-medium">
                        <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>{formatDate(draft.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Status Badge */}
                <div className="shrink-0 self-start sm:self-auto">
                  {isApproved ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-xs font-black">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      معتمدة ومنشورة
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-amber-50 text-amber-800 border border-amber-200/80 text-xs font-black">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      قيد المراجعة
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-sm">
              {/* 1. Official Poster / Image if present */}
              {draft.image &&
                (draft.image.startsWith("http") ||
                  draft.image.startsWith("/api/blob") ||
                  draft.image.startsWith("/")) && (
                  <div className="relative rounded-2xl border border-slate-200/90 overflow-hidden bg-slate-900/5 p-2 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={draft.image}
                      alt={draft.title || "بوستر التدريب"}
                      className="w-full max-h-[260px] object-contain rounded-xl bg-white border border-slate-100"
                    />
                  </div>
                )}

              {/* 2. Featured Draft Summary Card (Purple/Amber themed) */}
              <div className="p-4 bg-gradient-to-br from-purple-50/80 to-indigo-50/40 border border-purple-200/80 rounded-2xl space-y-2.5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-black text-purple-950">
                    <div className="w-6 h-6 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center shrink-0">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                    <span>بيانات المصدر والمعالجة</span>
                  </div>

                  <span className="text-[11px] font-bold text-purple-900 bg-white/90 border border-purple-300 px-2.5 py-0.5 rounded-lg shadow-2xs">
                    {draft.Source || "إدخال يدوي"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs pt-1">
                  <div className="p-2.5 rounded-xl bg-white/80 border border-purple-200/50 space-y-0.5">
                    <span className="text-[10px] text-slate-400 font-bold block">الجهة / المصدر</span>
                    <span className="font-bold text-slate-800 block truncate">{orgName}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/80 border border-purple-200/50 space-y-0.5">
                    <span className="text-[10px] text-slate-400 font-bold block">المدينة / الموقع</span>
                    <span className="font-bold text-slate-800 block truncate">{location}</span>
                  </div>
                </div>
              </div>

              {/* 3. Raw Text Content */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-slate-700 block flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  النص الخام لإعلان التدريب المستورد:
                </span>
                <div className="p-4 rounded-2xl bg-white border border-slate-200/90 text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-wrap max-h-72 overflow-y-auto">
                  {draft.context || draft.rawText || "لا يوجد نص تفصيلي للمسودة."}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3 shrink-0">
              <Button
                variant="outline"
                onClick={onClose}
                className="rounded-xl text-xs font-bold h-10 px-4 border-slate-200 text-slate-700 hover:bg-slate-100"
              >
                إغلاق النافذة
              </Button>

              <div className="flex items-center gap-2">
                {!isApproved && (
                  <Button
                    onClick={handleGenerate}
                    className="rounded-xl text-xs font-black h-10 px-5 bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-800 hover:to-indigo-800 text-white flex items-center gap-1.5 shadow-xs transition active:scale-95"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>توليد واعتماد بالـ AI ✨</span>
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
