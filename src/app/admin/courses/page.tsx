"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import {
  BookOpen,
  Sparkles,
  MessageCircle,
  FileEdit,
  Layers,
  ArrowRight,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import PublishedCoursesTab from "./PublishedCoursesTab";
import DraftCoursesTab from "./DraftCoursesTab";
import SectionsTab from "./SectionsTab";

export default function AdminCoursesPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Tab state synced with URL: 'published' | 'drafts' | 'sections'
  const activeTab = searchParams?.get("tab") || "published";

  const handleTabChange = (val: string) => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    if (val === "published") {
      params.delete("tab");
    } else {
      params.set("tab", val);
    }
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="space-y-6">
      {/* 1. Unified Management Header */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#123D3A] text-white flex items-center justify-center shadow-xs ring-4 ring-[#123D3A]/10 shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
              إدارة التدريبات والبرامج
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              منظومة متكاملة لإدارة التدريبات المنشورة، المسودات للمراجعة، والتصنيفات
            </p>
          </div>
        </div>

        {/* Quick Top Actions */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <Link
            href="/admin/send-training"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition shadow-xs active:scale-95"
          >
            <MessageCircle className="w-4 h-4 fill-white/20" />
            <span>إرسال تدريب للطلاب (واتساب)</span>
          </Link>

          <Link
            href="/admin/ai-course"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-800 hover:to-indigo-800 transition shadow-xs active:scale-95"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>توليد دورة بـ AI ✨</span>
          </Link>
        </div>
      </div>

      {/* 2. Multi-Tab Navigation Box */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 shadow-2xs space-y-5">
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <div className="border-b border-slate-100 pb-3">
            <TabsList className="bg-slate-100/90 p-1 rounded-2xl h-11 inline-flex w-full sm:w-auto">
              <TabsTrigger
                value="published"
                className="rounded-xl px-4 py-2 text-xs font-black flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:text-[#123D3A] data-[state=active]:shadow-xs"
              >
                <BookOpen className="w-4 h-4" />
                <span>التدريبات المنشورة</span>
              </TabsTrigger>

              <TabsTrigger
                value="drafts"
                className="rounded-xl px-4 py-2 text-xs font-black flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:text-purple-700 data-[state=active]:shadow-xs"
              >
                <FileEdit className="w-4 h-4" />
                <span>المسودات والمراجعة</span>
              </TabsTrigger>

              <TabsTrigger
                value="sections"
                className="rounded-xl px-4 py-2 text-xs font-black flex items-center gap-2 data-[state=active]:bg-white data-[state=active]:text-[#D58A38] data-[state=active]:shadow-xs"
              >
                <Layers className="w-4 h-4" />
                <span>الأقسام والتصنيفات</span>
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Tab 1: التدريبات المنشورة */}
          <TabsContent value="published" className="mt-4 focus-visible:outline-none">
            <PublishedCoursesTab />
          </TabsContent>

          {/* Tab 2: المسودات وقيد المراجعة */}
          <TabsContent value="drafts" className="mt-4 focus-visible:outline-none">
            <DraftCoursesTab />
          </TabsContent>

          {/* Tab 3: الأقسام والتصنيفات */}
          <TabsContent value="sections" className="mt-4 focus-visible:outline-none">
            <SectionsTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
