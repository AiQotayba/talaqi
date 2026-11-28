"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Phone,
  MessageCircle,
  Copy,
  Check,
  Search,
  Filter,
  Users,
  Layers,
  FileText,
  Calendar,
  MapPin,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ArrowRight,
  GraduationCap,
  Briefcase,
  Clock,
  RefreshCw,
  PhoneCall,
  CheckCircle2,
  LayoutGrid,
  List,
  Eye,
  User,
  X,
  ArrowUpDown,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface RequestItem {
  _id: string;
  fullName: string;
  phone: string;
  interests: string;
  requiredCourses: string[];
  District: string;
  city: string;
  educationLevel?: string;
  specialization?: string;
  work?: string;
  createdAt: string;
}

interface StudentCandidate {
  phoneKey: string;
  displayPhone: string;
  whatsappNumber: string;
  allPhones: string[];
  primaryName: string;
  allNames: string[];
  hasMultipleNames: boolean;
  totalRequests: number;
  districts: string[];
  firstDate: string;
  lastDate: string;
  requests: RequestItem[];
}

interface ApiResponse {
  success: boolean;
  stats: {
    totalUniquePhones: number;
    candidatesWithMultipleRequests: number;
    totalRawRequests: number;
    filteredCount: number;
  };
  pagination: {
    totalCandidates: number;
    totalPages: number;
    currentPage: number;
    limit: number;
  };
  candidates: StudentCandidate[];
}

export default function StudentsByPhonePage() {
  const [candidates, setCandidates] = useState<StudentCandidate[]>([]);
  const [stats, setStats] = useState({
    totalUniquePhones: 0,
    candidatesWithMultipleRequests: 0,
    totalRawRequests: 0,
    filteredCount: 0,
  });
  const [pagination, setPagination] = useState({
    totalCandidates: 0,
    totalPages: 1,
    currentPage: 1,
    limit: 15,
  });

  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [selectedCandidate, setSelectedCandidate] = useState<StudentCandidate | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [duplicatesOnly, setDuplicatesOnly] = useState(false);
  const [dateFilter, setDateFilter] = useState("all");
  const [districtFilter, setDistrictFilter] = useState("all");
  const [sortBy, setSortBy] = useState("most_requests");
  const [page, setPage] = useState(1);
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(handler);
  }, [search]);

  // Fetch candidates from API
  const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "15",
        sort_by: sortBy,
        duplicates_only: String(duplicatesOnly),
      });

      if (dateFilter && dateFilter !== "all") {
        params.set("date_filter", dateFilter);
      }

      if (districtFilter && districtFilter !== "all") {
        params.set("district", districtFilter);
      }

      if (debouncedSearch) {
        params.set("search", debouncedSearch);
      }

      const res = await fetch(`/api/admin/students-by-phone?${params.toString()}`);
      const data: ApiResponse = await res.json();

      if (data.success) {
        setCandidates(data.candidates);
        setStats(data.stats);
        setPagination(data.pagination);
      } else {
        toast.error("فشل تحميل سجل الطلاب");
      }
    } catch (err) {
      console.error("Fetch error:", err);
      toast.error("حدث خطأ أثناء جلب البيانات");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page, debouncedSearch, duplicatesOnly, dateFilter, districtFilter, sortBy]);

  const handleCopy = (phone: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(phone);
    setCopiedPhone(phone);
    toast.success("تم نسخ رقم الهاتف بنجاح");
    setTimeout(() => setCopiedPhone(null), 2000);
  };

  const hasActiveFilters =
    dateFilter !== "all" || districtFilter !== "all" || duplicatesOnly || search !== "";

  const resetFilters = () => {
    setDateFilter("all");
    setDistrictFilter("all");
    setDuplicatesOnly(false);
    setSearch("");
    setPage(1);
  };

  return (
    <div className="space-y-4 pb-12 text-right">
      {/* 1. Header: Switcher Tabs + Prominent Page Title for First-time Users */}
      <div className="space-y-3">
        {/* Navigation Tabs */}
        <div className="flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200/80 w-fit">
          <Link
            href="/admin/users-details"
            className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition"
          >
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            <span>الاستمارات الفردية</span>
          </Link>
          <span className="px-3.5 py-1.5 rounded-lg bg-white text-xs font-black text-[#123D3A] shadow-2xs flex items-center gap-1.5">
            <PhoneCall className="w-3.5 h-3.5 text-[#D58A38]" />
            <span>السجل الموحد (حسب الهاتف)</span>
          </span>
        </div>

        {/* Large Prominent Title & Summary Tags */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-1 border-b border-slate-100">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              السجل الموحد للطلاب
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              تجميع تلقائي لكافة طلبات واستمارات التدريب لكل طالب بناءً على رقم هاتفه
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="text-xs font-bold px-3 py-1 rounded-xl bg-slate-100 text-slate-800 font-mono shadow-2xs"
              title="إجمالي أرقام الطلاب المسجلين بالمنصة"
            >
              {stats.totalUniquePhones} طالب
            </span>
            <span
              className="text-xs font-bold px-3 py-1 rounded-xl bg-amber-50 text-[#D58A38] border border-amber-200/60 font-mono shadow-2xs"
              title="طلاب أرسلوا طلبات متعددة بنفس رقم الهاتف"
            >
              {stats.candidatesWithMultipleRequests} متعدد الطلبات
            </span>
          </div>
        </div>
      </div>

      {/* 2. Unified Controls Bar: Search, Date Filter, District Filter, Sort, Duplicates, and View Toggle (Grid/Table) */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-3 shadow-2xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث برقم الهاتف، اسم الطالب، أو التدريب..."
            className="w-full pr-10 pl-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#206C63] focus:bg-white transition"
          />
        </div>

        {/* Filters and Controls on the Same Row */}
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {/* 1. Date Filter (Single Calendar Icon on Trigger - No Double Icons) */}
          <Select
            value={dateFilter}
            onValueChange={(val) => {
              setDateFilter(val);
              setPage(1);
            }}
          >
            <SelectTrigger
              className="w-[145px] sm:w-[150px] h-9 text-xs font-bold rounded-xl border-slate-200 bg-slate-50 hover:bg-slate-100/80 transition"
              title="تصفية حسب الفترة الزمنية"
            >
              <div className="flex items-center gap-1.5 text-slate-700 truncate">
                <Calendar className="w-3.5 h-3.5 text-[#206C63] shrink-0" />
                <SelectValue placeholder="كافة الفترات" />
              </div>
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="all" className="text-xs font-bold">
                كافة الفترات
              </SelectItem>
              <SelectItem value="today" className="text-xs font-bold">
                طلبات اليوم
              </SelectItem>
              <SelectItem value="week" className="text-xs font-bold">
                هذا الأسبوع
              </SelectItem>
              <SelectItem value="month" className="text-xs font-bold">
                هذا الشهر
              </SelectItem>
              <SelectItem value="30days" className="text-xs font-bold">
                آخر 30 يوماً
              </SelectItem>
            </SelectContent>
          </Select>

          {/* 2. District Filter (Single MapPin Icon on Trigger - No Double Icons) */}
          <Select
            value={districtFilter}
            onValueChange={(val) => {
              setDistrictFilter(val);
              setPage(1);
            }}
          >
            <SelectTrigger
              className="w-[150px] sm:w-[160px] h-9 text-xs font-bold rounded-xl border-slate-200 bg-slate-50 hover:bg-slate-100/80 transition"
              title="تصفية حسب المنطقة الجغرافية"
            >
              <div className="flex items-center gap-1.5 text-slate-700 truncate">
                <MapPin className="w-3.5 h-3.5 text-[#D58A38] shrink-0" />
                <SelectValue placeholder="كافة المناطق" />
              </div>
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="all" className="text-xs font-bold">
                كافة المناطق
              </SelectItem>
              <SelectItem value="مدينة إدلب" className="text-xs font-bold">
                مدينة إدلب
              </SelectItem>
              <SelectItem value="سرمدا" className="text-xs font-bold">
                سرمدا والدانا
              </SelectItem>
              <SelectItem value="أريحا" className="text-xs font-bold">
                أريحا وجبل الزاوية
              </SelectItem>
              <SelectItem value="سلقين" className="text-xs font-bold">
                سلقين وحارم
              </SelectItem>
              <SelectItem value="جسر الشغور" className="text-xs font-bold">
                جسر الشغور
              </SelectItem>
              <SelectItem value="بنش" className="text-xs font-bold">
                بنش وتفتناز
              </SelectItem>
              <SelectItem value="أطمة" className="text-xs font-bold">
                أطمة ومخيمات الشمال
              </SelectItem>
              <SelectItem value="عفرين" className="text-xs font-bold">
                عفرين
              </SelectItem>
              <SelectItem value="أونلاين" className="text-xs font-bold">
                أونلاين / عن بعد
              </SelectItem>
            </SelectContent>
          </Select>

          {/* 3. Duplicates Toggle Pill with Tooltip ("تيلوب") */}
          <button
            type="button"
            onClick={() => {
              setDuplicatesOnly(!duplicatesOnly);
              setPage(1);
            }}
            className={`h-9 px-2.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
              duplicatesOnly
                ? "bg-[#D58A38] text-white border-[#D58A38] shadow-2xs"
                : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
            }`}
            title={
              duplicatesOnly
                ? "عرض كافة الطلاب"
                : "تصفية: إظهار الطلاب ذوي الطلبات المتعددة فقط (2+)"
            }
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="font-mono text-[11px] px-1 rounded-full bg-black/10">
              {stats.candidatesWithMultipleRequests}
            </span>
          </button>

          {/* 4. Sort Selector with ArrowUpDown Icon */}
          <div className="flex items-center gap-1 px-2 h-9 rounded-xl bg-slate-50 border border-slate-200">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(1);
              }}
              className="bg-transparent text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
              title="ترتيب النتائج"
            >
              <option value="most_requests">الأكثر طلباً</option>
              <option value="recent">الأحدث تسجيلاً</option>
              <option value="name">أبجدياً بالاسم</option>
            </select>
          </div>

          {/* 5. Reset Filters if Active */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="h-9 px-2.5 rounded-xl text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 border border-red-200 transition active:scale-95"
              title="إلغاء كافة الفلاتر"
            >
              ✕
            </button>
          )}

          {/* 6. Refresh Button with Tooltip */}
          <Button
            onClick={() => fetchData()}
            variant="outline"
            size="sm"
            className="h-9 w-9 p-0 rounded-xl border-slate-200 text-slate-600 shadow-2xs"
            title="تحديث البيانات"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </Button>

          {/* 7. View Mode Switcher: Pure Icons with Tooltips ("تيلوب") */}
          <div className="flex items-center p-0.5 rounded-xl bg-slate-100 border border-slate-200/80">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg transition ${
                viewMode === "grid"
                  ? "bg-white text-[#123D3A] shadow-2xs"
                  : "text-slate-400 hover:text-slate-700"
              }`}
              title="عرض كشبكة (Grid)"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg transition ${
                viewMode === "table"
                  ? "bg-white text-[#123D3A] shadow-2xs"
                  : "text-slate-400 hover:text-slate-700"
              }`}
              title="عرض كجدول (Table)"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 3. Main Content: Skeletons vs Empty vs Loaded Content (Grid / Table) */}
      {loading ? (
        viewMode === "grid" ? (
          /* Grid Skeleton Loader */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs space-y-3"
              >
                <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-slate-100">
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <Skeleton className="w-10 h-10 rounded-xl shrink-0" />
                    <div className="space-y-1.5 flex-1">
                      <Skeleton className="h-4 w-3/5 rounded-md" />
                      <Skeleton className="h-3 w-2/5 rounded-md" />
                    </div>
                  </div>
                  <Skeleton className="h-6 w-12 rounded-full" />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-7 w-28 rounded-xl" />
                  <Skeleton className="h-7 w-16 rounded-xl" />
                </div>
                <div className="space-y-1.5 pt-1">
                  <Skeleton className="h-7 w-full rounded-xl" />
                  <Skeleton className="h-7 w-4/5 rounded-xl" />
                </div>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <Skeleton className="h-3.5 w-20 rounded-md" />
                  <Skeleton className="h-7 w-7 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Table Skeleton Loader */
          <div className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs overflow-hidden">
            <div className="p-3.5 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between">
              <Skeleton className="h-4 w-32 rounded-md" />
              <Skeleton className="h-4 w-20 rounded-md" />
            </div>
            <div className="divide-y divide-slate-100">
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className="p-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 w-48 shrink-0">
                    <Skeleton className="w-8 h-8 rounded-xl shrink-0" />
                    <div className="space-y-1 flex-1">
                      <Skeleton className="h-3.5 w-24 rounded-md" />
                      <Skeleton className="h-2.5 w-16 rounded-md" />
                    </div>
                  </div>
                  <Skeleton className="h-4 w-28 rounded-md" />
                  <Skeleton className="h-5 w-12 rounded-full" />
                  <Skeleton className="h-4 w-44 rounded-md hidden lg:block" />
                  <Skeleton className="h-4 w-20 rounded-md hidden md:block" />
                  <Skeleton className="h-4 w-20 rounded-md" />
                  <Skeleton className="h-7 w-7 rounded-lg" />
                </div>
              ))}
            </div>
          </div>
        )
      ) : candidates.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80 space-y-3">
          <Users className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-black text-slate-800">
            لا توجد نتائج مطابقة للبحث أو التصفية
          </h3>
          <p className="text-xs text-slate-400">
            جرب تغيير كلمات البحث أو إعادة ضبط فلاتر التاريخ والمنطقة
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 rounded-xl bg-[#123D3A] text-white text-xs font-bold"
          >
            إعادة تعيين الفلاتر
          </button>
        </div>
      ) : viewMode === "grid" ? (
        /* ======================== GRID VIEW: Ultra-Clean & Simplified ======================== */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {candidates.map((cand) => {
            const hasMultiple = cand.totalRequests > 1;
            const alternateNames = cand.allNames.filter((n) => n !== cand.primaryName);

            return (
              <div
                key={cand.phoneKey}
                className={`group bg-white rounded-2xl border p-4 transition-all duration-200 shadow-2xs hover:shadow-md flex flex-col justify-between space-y-3 ${
                  hasMultiple
                    ? "border-amber-300/80 hover:border-amber-400"
                    : "border-slate-200/80 hover:border-[#206C63]/40"
                }`}
              >
                {/* 1. Header: Avatar + Primary Name + Alternates Underneath + Requests Badge */}
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-black text-sm border shadow-2xs ${
                          hasMultiple
                            ? "bg-amber-50 text-[#D58A38] border-amber-200"
                            : "bg-purple-50 text-purple-700 border-purple-100"
                        }`}
                      >
                        {cand.primaryName.charAt(0)}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm sm:text-base font-black text-slate-900 tracking-tight truncate">
                          {cand.primaryName}
                        </h3>

                        {/* Alternate names displayed quietly underneath */}
                        {alternateNames.length > 0 && (
                          <p
                            className="text-[11px] text-slate-400 font-medium truncate mt-0.5"
                            title={`أسماء بديلة: ${alternateNames.join(" • ")}`}
                          >
                            أسماء بديلة: {alternateNames.join(" • ")}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Total requests badge */}
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full font-mono shrink-0 flex items-center gap-1 ${
                        hasMultiple
                          ? "bg-[#D58A38] text-white"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      <Layers className="w-3 h-3" />
                      <span>
                        {cand.totalRequests}{" "}
                        {cand.totalRequests === 1
                          ? "طلب"
                          : cand.totalRequests === 2
                          ? "طلبان"
                          : "طلبات"}
                      </span>
                    </span>
                  </div>

                  {/* 2. Direct Contact Strip: Phone Copy & WhatsApp */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={(e) => handleCopy(cand.displayPhone, e)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-xs font-mono font-bold text-slate-800 transition active:scale-95"
                      title="نسخ رقم الهاتف"
                    >
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span dir="ltr">{cand.displayPhone}</span>
                      {copiedPhone === cand.displayPhone ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>

                    <a
                      href={`https://wa.me/${cand.whatsappNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-2xs active:scale-95"
                      title="مراسلة واتساب فورية"
                    >
                      <MessageCircle className="w-3.5 h-3.5 fill-white/20" />
                      <span>واتساب</span>
                    </a>
                  </div>

                  {/* 3. Simplified Trainings: Latest 2 requests as single-line strips + '+N' indicator */}
                  <div className="space-y-1.5 pt-2 border-t border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 block">
                      أحدث التدريبات المطلوبة:
                    </span>

                    {cand.requests.slice(0, 2).map((req, rIdx) => (
                      <div
                        key={req._id || rIdx}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-[#F8F9FA] border border-slate-200/60 text-xs hover:border-[#206C63]/40 transition"
                      >
                        <span className="font-bold text-[#123D3A] truncate flex-1 leading-snug">
                          {req.interests || "تدريب وتأهيل مهني"}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono shrink-0 flex items-center gap-1">
                          <Calendar className="w-2.5 h-2.5 text-slate-400" />
                          <span>{new Date(req.createdAt).toLocaleDateString("ar-EG")}</span>
                        </span>
                      </div>
                    ))}

                    {cand.requests.length > 2 && (
                      <button
                        type="button"
                        onClick={() => setSelectedCandidate(cand)}
                        className="w-full text-center py-1 rounded-lg text-[11px] font-bold text-[#206C63] hover:text-[#123D3A] hover:bg-slate-50 transition"
                      >
                        +{cand.requests.length - 2} تدريبات أخرى مقدمة بهذا الرقم...
                      </button>
                    )}
                  </div>
                </div>

                {/* 4. Bottom Footer: Location + Date + Detail Icon Button with Tooltip ("تيلوب") */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1 font-bold text-slate-600 truncate max-w-[130px]">
                      <MapPin className="w-3 h-3 text-[#D58A38] shrink-0" />
                      <span className="truncate">{cand.districts.join("، ") || "إدلب"}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      <span>{new Date(cand.lastDate).toLocaleDateString("ar-EG")}</span>
                    </span>
                  </div>

                  {/* Detail Button with Tooltip */}
                  <button
                    type="button"
                    onClick={() => setSelectedCandidate(cand)}
                    className="p-1.5 rounded-xl bg-slate-100 hover:bg-[#123D3A] hover:text-white text-slate-700 transition active:scale-95 shadow-2xs border border-slate-200/60"
                    title="عرض السجل والتفاصيل الكاملة للطالب"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ======================== TABLE VIEW: Fast, Compact & Direct ======================== */
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-[#F8F9FA] border-b border-slate-200 text-slate-700 text-xs font-bold">
                  <th className="py-3 px-4">الطالب</th>
                  <th className="py-3 px-4">الهاتف والواتساب</th>
                  <th className="py-3 px-4 text-center">الطلبات</th>
                  <th className="py-3 px-4">أحدث التدريبات المطلوبة</th>
                  <th className="py-3 px-4">المنطقة</th>
                  <th className="py-3 px-4">آخر تفاعل</th>
                  <th className="py-3 px-4 text-center">الإجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {candidates.map((cand) => {
                  const hasMultiple = cand.totalRequests > 1;
                  const alternateNames = cand.allNames.filter((n) => n !== cand.primaryName);

                  return (
                    <tr
                      key={cand.phoneKey}
                      className="hover:bg-slate-50/80 transition cursor-pointer"
                      onClick={() => setSelectedCandidate(cand)}
                    >
                      {/* Name + Alternates */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-black text-xs border ${
                              hasMultiple
                                ? "bg-amber-50 text-[#D58A38] border-amber-200"
                                : "bg-purple-50 text-purple-700 border-purple-100"
                            }`}
                          >
                            {cand.primaryName.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <span className="font-bold text-slate-900 block truncate">
                              {cand.primaryName}
                            </span>
                            {alternateNames.length > 0 && (
                              <span className="text-[10px] text-slate-400 block truncate">
                                بديلة: {alternateNames.join("، ")}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Phone & WhatsApp */}
                      <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => handleCopy(cand.displayPhone, e)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200/80 font-mono font-bold text-slate-700 text-xs"
                            title="نسخ رقم الهاتف"
                          >
                            <span dir="ltr">{cand.displayPhone}</span>
                            {copiedPhone === cand.displayPhone ? (
                              <Check className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Copy className="w-3 h-3 text-slate-400" />
                            )}
                          </button>
                          <a
                            href={`https://wa.me/${cand.whatsappNumber}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition shadow-2xs"
                            title="واتساب مباشر"
                          >
                            <MessageCircle className="w-3 h-3 fill-white/20" />
                          </a>
                        </div>
                      </td>

                      {/* Requests Count */}
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-block font-mono font-bold text-xs px-2 py-0.5 rounded-full ${
                            hasMultiple
                              ? "bg-amber-100 text-amber-900"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {cand.totalRequests}
                        </span>
                      </td>

                      {/* Latest Trainings Chips */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 flex-wrap max-w-xs">
                          {cand.requests.slice(0, 1).map((req, rIdx) => (
                            <span
                              key={req._id || rIdx}
                              className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[#206C63]/10 text-[#206C63] truncate max-w-[200px]"
                            >
                              {req.interests}
                            </span>
                          ))}
                          {cand.requests.length > 1 && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 font-mono">
                              +{cand.requests.length - 1}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* District */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 text-slate-600 font-medium text-xs">
                          <MapPin className="w-3.5 h-3.5 text-[#D58A38] shrink-0" />
                          <span className="truncate max-w-[140px]">
                            {cand.districts.join("، ") || "إدلب"}
                          </span>
                        </div>
                      </td>

                      {/* Date */}
                      <td className="py-3 px-4 font-mono text-slate-500 text-xs">
                        {new Date(cand.lastDate).toLocaleDateString("ar-EG")}
                      </td>

                      {/* Action: Pure Icon Button with Tooltip ("تيلوب") */}
                      <td className="py-3 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => setSelectedCandidate(cand)}
                          className="p-1.5 rounded-xl bg-slate-100 hover:bg-[#123D3A] hover:text-white text-slate-700 transition active:scale-95 shadow-2xs mx-auto"
                          title="عرض السجل والتفاصيل الكاملة للطالب"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. Pagination */}
      {pagination.totalPages > 1 && (
        <div className="pt-2 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-500">
            صفحة <strong className="text-slate-900">{pagination.currentPage}</strong> من{" "}
            <strong className="text-slate-900">{pagination.totalPages}</strong> (
            {stats.filteredCount} طالب)
          </span>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              variant="outline"
              size="sm"
              className="rounded-xl border-slate-200 text-xs font-bold shadow-2xs"
            >
              السابق
            </Button>
            <Button
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              disabled={page >= pagination.totalPages}
              variant="outline"
              size="sm"
              className="rounded-xl border-slate-200 text-xs font-bold shadow-2xs"
            >
              التالي
            </Button>
          </div>
        </div>
      )}

      {/* ======================== 5. IN-PAGE DIALOG: Complete Student History ======================== */}
      <Dialog
        open={!!selectedCandidate}
        onOpenChange={(open) => !open && setSelectedCandidate(null)}
      >
        <DialogContent className="max-w-2xl text-right p-5 sm:p-6 space-y-4 max-h-[85vh] overflow-y-auto">
          {selectedCandidate && (
            <>
              {/* Modal Header */}
              <DialogHeader className="text-right pb-3 border-b border-slate-100">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#123D3A]/10 text-[#123D3A] flex items-center justify-center font-black text-lg shrink-0">
                      {selectedCandidate.primaryName.charAt(0)}
                    </div>
                    <div>
                      <DialogTitle className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2 flex-wrap">
                        <span>{selectedCandidate.primaryName}</span>
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-mono">
                          {selectedCandidate.totalRequests} طلبات مسجلة
                        </span>
                      </DialogTitle>
                      <DialogDescription className="text-xs text-slate-400 mt-0.5">
                        سجل الملف الموحد لجميع طلبات التدريب المرتبطة برقم الهاتف
                      </DialogDescription>
                    </div>
                  </div>

                  {/* Contact Buttons in Modal */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(selectedCandidate.displayPhone)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 font-mono font-bold text-xs text-slate-800 transition"
                      title="نسخ رقم الهاتف"
                    >
                      <Phone className="w-3.5 h-3.5 text-slate-500" />
                      <span dir="ltr">{selectedCandidate.displayPhone}</span>
                      {copiedPhone === selectedCandidate.displayPhone ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>

                    <a
                      href={`https://wa.me/${selectedCandidate.whatsappNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-2xs"
                      title="مراسلة واتساب فورية"
                    >
                      <MessageCircle className="w-3.5 h-3.5 fill-white/20" />
                      <span>واتساب</span>
                    </a>
                  </div>
                </div>

                {/* Alternate Names Banner if present */}
                {selectedCandidate.hasMultipleNames && (
                  <div className="mt-3 p-2.5 rounded-xl bg-amber-50 border border-amber-200/80 text-xs flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#D58A38] shrink-0" />
                    <span className="font-bold text-amber-900">
                      الأسماء المستخدمة في الطلبات:
                    </span>
                    <span className="text-amber-800 font-medium">
                      {selectedCandidate.allNames.join(" • ")}
                    </span>
                  </div>
                )}
              </DialogHeader>

              {/* Chronological List of All Training Requests */}
              <div className="space-y-3 pt-1">
                <span className="text-xs font-black text-slate-800 block">
                  كافة طلبات التدريب المسجلة بهذا الرقم ({selectedCandidate.requests.length}):
                </span>

                <div className="space-y-2.5">
                  {selectedCandidate.requests.map((req, rIdx) => (
                    <div
                      key={req._id || rIdx}
                      className="p-3.5 rounded-2xl bg-[#F8F9FA] border border-slate-200/80 space-y-2 hover:bg-white hover:border-[#206C63]/50 transition shadow-2xs"
                    >
                      {/* Top row of request: Request # + Date + Registered Name */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-[#206C63] font-mono">
                            طلب #{selectedCandidate.requests.length - rIdx}
                          </span>
                          <span className="text-xs font-bold text-slate-700">
                            الاسم في هذا الطلب:{" "}
                            <strong className="text-slate-900">{req.fullName || "—"}</strong>
                          </span>
                        </div>

                        <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{new Date(req.createdAt).toLocaleDateString("ar-EG")}</span>
                        </span>
                      </div>

                      {/* Course / Interests */}
                      <p className="text-sm font-black text-[#123D3A] leading-relaxed">
                        {req.interests || "تدريب وتأهيل مهني"}
                      </p>

                      {/* Details Strip: Location, Education, Work */}
                      <div className="pt-2 border-t border-slate-200/60 flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                        <span className="flex items-center gap-1 font-medium">
                          <MapPin className="w-3.5 h-3.5 text-[#D58A38]" />
                          <span>
                            {[req.District || "إدلب", req.city].filter(Boolean).join(" - ")}
                          </span>
                        </span>

                        {req.educationLevel && (
                          <span className="flex items-center gap-1">
                            <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                            <span>
                              {req.educationLevel} {req.specialization ? `(${req.specialization})` : ""}
                            </span>
                          </span>
                        )}

                        {req.work && (
                          <span className="flex items-center gap-1">
                            <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                            <span>{req.work}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Close Button */}
              <div className="pt-3 border-t border-slate-100 flex justify-end">
                <Button
                  type="button"
                  onClick={() => setSelectedCandidate(null)}
                  className="rounded-xl bg-[#123D3A] text-white hover:bg-[#0E2F2D] text-xs font-bold px-4"
                >
                  إغلاق
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
