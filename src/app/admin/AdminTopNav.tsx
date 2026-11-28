"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Sparkles,
  Compass,
  ChevronLeft,
  Bell,
  Menu,
  MessageCircle,
  Send,
} from "lucide-react";
import { useAdminNav } from "./AdminShell";
import PeriodSelector from "@/components/dashboard/PeriodSelector";

const BREADCRUMB_MAP: Record<string, string> = {
  "/admin": "مؤشرات الأداء",
  "/admin/users-details": "طلبات واهتمامات الطلاب",
  "/admin/students-by-phone": "ملفات الطلاب الموحدة (حسب الهاتف)",
  "/admin/send-training": "إرسال التدريبات للطلاب",
  "/admin/short-links": "اختصار وإدارة الروابط",
  "/admin/courses": "الدورات والتدريبات المعتمدة",
  "/admin/def-courses": "مسودات الدورات والمقترحات",
  "/admin/ai-course": "توليد دورة بالذكاء الاصطناعي",
  "/admin/users": "حسابات المستخدمين والمدراء",
  "/admin/centers": "المراكز والمنظمات بإدلب",
  "/admin/sections": "إدارة الأقسام والتصنيفات",
  "/admin/sliders": "إدارة السلايدرات والإعلانات",
  "/admin/stats": "الإحصائيات الشاملة للمنصة",
};

function PeriodSelectorWrapper() {
  const searchParams = useSearchParams();
  const currentPeriod = searchParams?.get("period") || "week";
  const from = searchParams?.get("from") || "";
  const to = searchParams?.get("to") || "";
  return <PeriodSelector currentPeriod={currentPeriod} initialFrom={from} initialTo={to} />;
}

export function AdminTopNav() {
  const pathname = usePathname() || "";
  const currentTitle = BREADCRUMB_MAP[pathname] || "لوحة التحكم";
  const isHome = pathname === "/admin";
  const { setMobileOpen } = useAdminNav();

  return (
    <header className="sticky top-0 z-20 w-full bg-white/85 backdrop-blur-md border-b border-slate-200/70 px-4 sm:px-8 py-2.5 sm:py-3 flex items-center justify-between transition-all gap-2">
      {/* 1. Mobile Menu Toggle Button + Title / مؤشرات الأداء */}
      <div className="flex items-center gap-2 sm:gap-3 text-right shrink-0">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="lg:hidden p-1.5 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition active:scale-95"
          aria-label="فتح القائمة الجانبية"
        >
          <Menu className="w-5 h-5 text-[#123D3A]" />
        </button>

        {isHome ? (
          <div className="flex items-center gap-2">
            <h1 className="text-sm sm:text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse hidden sm:inline-block" />
              <span>مؤشرات الأداء</span>
            </h1>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href="/admin"
              className="text-xs font-bold text-slate-400 hover:text-slate-700 transition"
            >
              الرئيسية
            </Link>
            <ChevronLeft className="w-3.5 h-3.5 text-slate-300" />
            <span className="text-xs sm:text-sm font-black text-slate-800">
              {currentTitle}
            </span>
          </div>
        )}
      </div>

      {/* 2. Fast Actions & Indicators: When isHome, render PeriodSelector in Nav */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* On home page: Period Selector directly in TopNav */}
        {isHome && (
          <React.Suspense fallback={<div className="w-28 sm:w-36 h-8 bg-slate-100 rounded-xl animate-pulse" />}>
            <PeriodSelectorWrapper />
          </React.Suspense>
        )}

        {/* On student records pages: Primary action to send training via WhatsApp */}
        {(pathname === "/admin/users-details" || pathname === "/admin/students-by-phone") && (
          <Link
            href="/admin/send-training"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-2xs transition active:scale-95"
            title="إرسال تدريب للطلاب عبر واتساب"
          >
            <Send className="w-3.5 h-3.5 rotate-180" />
            <span className="hidden sm:inline">إرسال تدريب للطلاب</span>
            <span className="sm:hidden">إرسال تدريب</span>
          </Link>
        )}

        {/* AI Action */}
        <Link
          href="/admin/ai-course"
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200/60 text-xs font-bold shadow-2xs transition active:scale-95"
          title="توليد دورة بالذكاء الاصطناعي"
        >
          <Sparkles className="w-3.5 h-3.5 text-purple-600" />
          <span className="hidden md:inline">توليد دورة AI</span>
        </Link>

        {/* Public Website Preview */}
        <Link
          href="/"
          target="_blank"
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl border border-slate-200/80 bg-white text-slate-700 hover:text-[#123D3A] hover:border-[#206C63]/50 text-xs font-bold transition shadow-2xs"
          title="معاينة الموقع للطلاب"
        >
          <Compass className="w-3.5 h-3.5 text-[#D58A38]" />
          <span className="hidden md:inline">معاينة المنصة</span>
        </Link>

        {/* Notification Bell */}
        <Link
          href="/admin/users-details"
          className="p-2 rounded-xl border border-slate-200/80 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition relative shadow-2xs"
          title="طلبات الطلاب الجديدة"
        >
          <Bell className="w-4 h-4 text-slate-500" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#D58A38]" />
        </Link>
      </div>
    </header>
  );
}
