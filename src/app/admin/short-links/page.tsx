"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Link2,
  Copy,
  Check,
  ExternalLink,
  Plus,
  Search,
  MousePointerClick,
  Calendar,
  Clock,
  Sparkles,
  RefreshCw,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface ShortLinkItem {
  _id: string;
  originalUrl: string;
  shortCode: string;
  shortUrl: string;
  title?: string;
  clicks: number;
  lastClickedAt?: string;
  isActive: boolean;
  createdAt: string;
}

export default function ShortLinksPage() {
  const [links, setLinks] = useState<ShortLinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [stats, setStats] = useState({ totalLinks: 0, totalClicks: 0 });

  // Creation form state
  const [originalUrl, setOriginalUrl] = useState("");
  const [title, setTitle] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [recentResult, setRecentResult] = useState<{
    shortUrl: string;
    isExisting: boolean;
    originalUrl: string;
  } | null>(null);

  // Copy state for items
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchLinks = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/admin/short-links", {
        params: { search: search.trim() },
      });
      if (res.data.success) {
        setLinks(res.data.data || []);
        setStats(res.data.stats || { totalLinks: 0, totalClicks: 0 });
      }
    } catch (err: any) {
      toast.error("فشل في تحميل الروابط المختصرة");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLinks();
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!originalUrl.trim()) {
      toast.error("يرجى إدخال الرابط المراد اختصاره");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await axios.post("/api/admin/short-links", {
        originalUrl: originalUrl.trim(),
        title: title.trim() || undefined,
        customCode: customCode.trim() || undefined,
      });

      if (res.data.success) {
        const item = res.data;
        setRecentResult({
          shortUrl: item.shortUrl,
          isExisting: item.isExisting,
          originalUrl: originalUrl.trim(),
        });

        if (item.isExisting) {
          toast.info("تم استرجاع الرابط المختصر الموجود مسبقاً لهذا الرابط");
        } else {
          toast.success("تم إنشاء الرابط المختصر بنجاح");
        }

        // Reset form
        setOriginalUrl("");
        setTitle("");
        setCustomCode("");
        fetchLinks();
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || "حدث خطأ أثناء اختصار الرابط";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("تم نسخ الرابط إلى الحافظة");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا الرابط المختصر؟")) return;
    try {
      const res = await axios.delete(`/api/admin/short-links/${id}`);
      if (res.data.success) {
        toast.success("تم حذف الرابط بنجاح");
        setLinks((prev) => prev.filter((l) => l._id !== id));
        setStats((prev) => ({ ...prev, totalLinks: Math.max(0, prev.totalLinks - 1) }));
      }
    } catch (err: any) {
      toast.error("فشل حذف الرابط");
    }
  };

  return (
    <div className="space-y-6 pb-12" dir="rtl">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div>
          <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span className="p-2 rounded-xl bg-[#123D3A]/10 text-[#123D3A]">
              <Link2 className="w-5 h-5" />
            </span>
            <span>اختصار وإدارة الروابط</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            اختصار الروابط الطويلة وحساب النقرات عليها تلقائياً، مع ضمان عدم تكرار الروابط الموجودة مسبقاً.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchLinks}
          disabled={loading}
          className="self-start sm:self-auto px-3 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>تحديث القائمة</span>
        </button>
      </div>

      {/* 2. Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400">إجمالي الروابط</span>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
              {stats.totalLinks}
            </h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Link2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400">إجمالي النقرات والزيارات</span>
            <h3 className="text-xl sm:text-2xl font-black text-emerald-600 mt-1">
              {stats.totalClicks}
            </h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <MousePointerClick className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400">معدل التحويل التراكمي</span>
            <h3 className="text-xl sm:text-2xl font-black text-[#123D3A] mt-1">
              {stats.totalLinks > 0 ? (stats.totalClicks / stats.totalLinks).toFixed(1) : 0}{" "}
              <span className="text-xs font-normal text-slate-400">نقرة / رابط</span>
            </h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 3. Shorten Form Box */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
        <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#D58A38]" />
          <span>اختصار رابط جديد</span>
        </h2>

        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            {/* Long URL */}
            <div className="md:col-span-6 space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">الرابط المراد اختصاره *</Label>
              <Input
                value={originalUrl}
                onChange={(e) => setOriginalUrl(e.target.value)}
                placeholder="https://talaqi.vercel.app/courses/..."
                className="h-10 text-xs font-mono font-medium rounded-xl border-slate-200 focus:border-[#123D3A]"
                dir="ltr"
                required
              />
            </div>

            {/* Optional Title */}
            <div className="md:col-span-3 space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">عنوان توضيحي (اختياري)</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثال: دورة صُنّاع المستقبل"
                className="h-10 text-xs rounded-xl border-slate-200 focus:border-[#123D3A]"
              />
            </div>

            {/* Custom Code */}
            <div className="md:col-span-2 space-y-1.5">
              <Label className="text-xs font-bold text-slate-700">كود مخصص (اختياري)</Label>
              <Input
                value={customCode}
                onChange={(e) => setCustomCode(e.target.value)}
                placeholder="auto"
                className="h-10 text-xs font-mono rounded-xl border-slate-200 focus:border-[#123D3A]"
                dir="ltr"
              />
            </div>

            {/* Submit Button */}
            <div className="md:col-span-1">
              <Button
                type="submit"
                disabled={isSubmitting || !originalUrl.trim()}
                className="w-full h-10 bg-[#123D3A] hover:bg-[#123D3A]/90 text-white font-bold text-xs rounded-xl transition"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <span>اختصار</span>
                )}
              </Button>
            </div>
          </div>
        </form>

        {/* Recent Generated Result Banner */}
        {recentResult && (
          <div className="mt-4 p-4 rounded-xl border border-emerald-200 bg-emerald-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>
                  {recentResult.isExisting
                    ? "تم استرجاع الرابط المختصر الموجود مسبقاً لهذا الرابط"
                    : "تم اختصار الرابط بنجاح"}
                </span>
              </div>
              <p className="text-xs font-mono font-bold text-[#123D3A]" dir="ltr">
                {recentResult.shortUrl}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                size="sm"
                variant="outline"
                onClick={() => copyToClipboard(recentResult.shortUrl, "recent")}
                className="h-8 text-xs font-bold bg-white border-emerald-300 text-emerald-800 hover:bg-emerald-100/50"
              >
                {copiedId === "recent" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span className="mr-1">نسخ الرابط</span>
              </Button>
              <a
                href={recentResult.shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-8 px-2.5 rounded-lg border border-emerald-300 bg-white text-emerald-800 hover:bg-emerald-100/50 flex items-center justify-center text-xs font-bold transition"
                title="تجربة فتح الرابط"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}
      </div>

      {/* 4. Links Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden space-y-4 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <Link2 className="w-4 h-4 text-[#123D3A]" />
            <span>قائمة الروابط المختصرة</span>
            <span className="px-2 py-0.5 rounded-full text-[11px] bg-slate-100 text-slate-600 font-bold">
              {links.length}
            </span>
          </h2>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث بالاسم، الكود، أو الرابط..."
              className="h-9 pr-9 pl-3 text-xs rounded-xl border-slate-200"
            />
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="space-y-2 py-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : links.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Link2 className="w-6 h-6" />
            </div>
            <p className="text-xs font-bold text-slate-500">لا توجد روابط مختصرة مطابقة للبحث</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 bg-slate-50/50">
                  <th className="py-2.5 px-3">الرابط المختصر</th>
                  <th className="py-2.5 px-3">العنوان / الوجهة الأصلية</th>
                  <th className="py-2.5 px-3 text-center">النقرات</th>
                  <th className="py-2.5 px-3">تاريخ الإنشاء</th>
                  <th className="py-2.5 px-3">آخر نقرة</th>
                  <th className="py-2.5 px-3 text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {links.map((link) => {
                  const isCopied = copiedId === link._id;
                  return (
                    <tr key={link._id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Short Link */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5" dir="ltr">
                          <span className="font-mono font-bold text-[#123D3A] text-xs">
                            /s/{link.shortCode}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(link.shortUrl, link._id)}
                            className="p-1 rounded-md text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 transition"
                            title="نسخ الرابط"
                          >
                            {isCopied ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <a
                            href={link.shortUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 rounded-md text-slate-400 hover:text-[#123D3A] hover:bg-slate-100 transition"
                            title="فتح الرابط"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </td>

                      {/* Original URL and title */}
                      <td className="py-3 px-3 max-w-xs">
                        <div className="space-y-0.5">
                          {link.title ? (
                            <p className="font-bold text-slate-800 text-xs truncate">
                              {link.title}
                            </p>
                          ) : (
                            <span className="text-[11px] text-slate-400">بدون عنوان</span>
                          )}
                          <p
                            className="text-[11px] font-mono text-slate-400 truncate max-w-sm"
                            dir="ltr"
                            title={link.originalUrl}
                          >
                            {link.originalUrl}
                          </p>
                        </div>
                      </td>

                      {/* Clicks Badge */}
                      <td className="py-3 px-3 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                          <MousePointerClick className="w-3 h-3 text-emerald-600" />
                          <span>{link.clicks}</span>
                        </span>
                      </td>

                      {/* Created At */}
                      <td className="py-3 px-3 text-slate-500 text-[11px]">
                        {new Date(link.createdAt).toLocaleDateString("ar-SY", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </td>

                      {/* Last Clicked */}
                      <td className="py-3 px-3 text-slate-500 text-[11px]">
                        {link.lastClickedAt ? (
                          new Date(link.lastClickedAt).toLocaleDateString("ar-SY", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        ) : (
                          <span className="text-slate-300">لم يُنقر بعد</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleDelete(link._id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                          title="حذف الرابط"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
