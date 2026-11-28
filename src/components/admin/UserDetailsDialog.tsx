"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { UserDialogSkeleton } from "@/components/ui/skeleton";
import {
  Phone,
  MapPin,
  Calendar,
  MessageCircle,
  BookOpen,
  GraduationCap,
  Laptop,
  Languages,
  Briefcase,
  Mail,
  Copy,
  Check,
} from "lucide-react";
import dataJson from "@/static/data.json";
import { toast } from "sonner";

interface UserDetailsDialogProps {
  userId: string | null;
  onClose: () => void;
}

export default function UserDetailsDialog({
  userId,
  onClose,
}: UserDetailsDialogProps) {
  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedPhone, setCopiedPhone] = useState(false);

  useEffect(() => {
    if (!userId) {
      setStudent(null);
      setError(null);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    axios
      .get(`/api/admin/users-details/${userId}`)
      .then(({ data }) => {
        if (active) {
          setStudent(data?.data || data);
        }
      })
      .catch((err) => {
        if (active) {
          console.error("Error fetching user details:", err);
          setError("فشل في تحميل بيانات الطالب أو أنه غير موجود.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const isOpen = Boolean(userId);

  const formatCleanPhone = (phoneStr?: string) => {
    if (!phoneStr) return "";
    let clean = phoneStr.replace(/[^0-9]/g, "");
    if (clean.startsWith("00")) clean = clean.substring(2);
    if (clean.startsWith("09")) clean = "963" + clean.substring(1);
    return clean;
  };

  const formatField = (
    key: "educationOptions" | "englishLevel" | "computerUsage" | "nationality",
    val?: string
  ) => {
    if (!val) return "غير محدد";
    const options = (dataJson as any)[key];
    const match = options?.find((item: any) => item.value === val);
    return match?.label || val;
  };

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

  const handleCopyPhone = () => {
    if (!student?.phone) return;
    navigator.clipboard.writeText(student.phone);
    setCopiedPhone(true);
    toast.success("تم نسخ رقم الهاتف بنجاح 📋");
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  const cleanPhone = student?.phone ? formatCleanPhone(student.phone) : "";
  const locationString = [student?.District || "إدلب", student?.city]
    .filter(Boolean)
    .join(" - ");

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[92vh] flex flex-col p-0 rounded-3xl border border-slate-200/90 shadow-2xl overflow-hidden [&>button]:text-slate-400 [&>button]:hover:text-slate-700 bg-white text-right">
        {loading && <UserDialogSkeleton />}

        {error && (
          <div className="p-12 text-center space-y-3">
            <p className="text-xs sm:text-sm font-bold text-red-600">{error}</p>
            <Button
              variant="outline"
              onClick={onClose}
              className="rounded-xl text-xs font-bold"
            >
              إغلاق
            </Button>
          </div>
        )}

        {!loading && !error && student && (
          <div className="flex flex-col min-h-0 h-full">
            {/* Header: Name, Avatar, Quick Contact */}
            <div className="p-5 sm:p-6 border-b border-slate-100 bg-gradient-to-b from-slate-50 to-white shrink-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-[#123D3A] text-white flex items-center justify-center font-black text-xl shadow-xs shrink-0 ring-4 ring-[#123D3A]/10">
                    {student.fullName ? student.fullName.charAt(0) : "ط"}
                  </div>
                  <div className="min-w-0">
                    <DialogTitle className="text-base sm:text-lg font-black text-slate-900 truncate">
                      {student.fullName || "طالب بدون اسم"}
                    </DialogTitle>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <div className="flex items-center gap-1 text-xs text-slate-500 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-[#D58A38] shrink-0" />
                        <span>{locationString || "إدلب"}</span>

                      </div>
                      <div className="p-3 space-y-1 flex flex-row gap-3">
                        <div className="flex items-center justify-between">
                          <Calendar className="w-3 h-3 text-slate-400" />
                        </div>
                        <span className="text-xs font-bold text-slate-800 block truncate !mt-0">
                          {formatDate(student.createdAt || student.create_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* Scrollable Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-sm">
              {/* 1. Main Training Interests Card */}
              <div className="p-4 bg-gradient-to-br from-amber-50/90 to-amber-50/40 border border-amber-200/80 rounded-2xl space-y-2.5 shadow-2xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-black text-amber-900">
                    <div className="w-6 h-6 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                      <BookOpen className="w-3.5 h-3.5" />
                    </div>
                    <span>الاهتمامات والرغبات التدريبية المطلوبة</span>
                  </div>

                  {/* Course Fees preference badge */}
                  <div>
                    {student.freeCourses && student.paidCourses ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-white border border-amber-300 text-amber-900 text-[11px] font-bold">
                        مجانية ومأجورة (${student.paidCoursesLimit || 0})
                      </span>
                    ) : student.freeCourses ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-900 text-[11px] font-bold">
                        دورات مجانية
                      </span>
                    ) : student.paidCourses ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-900 text-[11px] font-bold">
                        دورات مأجورة (${student.paidCoursesLimit || 0})
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="p-3 bg-white/80 rounded-xl border border-amber-200/50">
                  <p className="text-xs sm:text-sm font-bold text-slate-900 leading-relaxed whitespace-normal break-words">
                    {student.interests || "عام / غير محدد"}
                  </p>
                </div>

                {/* Optional: Required Courses pills */}
                {Array.isArray(student.requiredCourses) &&
                  student.requiredCourses.length > 0 && (
                    <div className="pt-1.5 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold text-amber-800/80">
                      </span>
                      {student.requiredCourses.map((rc: string, idx: number) => (
                        <span
                          key={idx}
                          className="px-2.5 py-0.5 rounded-lg bg-white border border-amber-200 text-amber-900 text-[11px] font-bold shadow-2xs"
                        >
                          {rc}
                        </span>
                      ))}
                    </div>
                  )}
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
                {cleanPhone && (
                  <a
                    href={`https://wa.me/${cleanPhone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs transition shadow-2xs active:scale-95"
                  >
                    <MessageCircle className="w-4 h-4 fill-white/20" />
                    <span>مراسلة واتساب</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
