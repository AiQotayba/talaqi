"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import {
  GraduationCap,
  Phone,
  MapPin,
  Calendar,
  MessageCircle,
  BookOpen,
  Filter,
  CheckCircle2,
  Clock,
  User,
  Eye,
  Languages,
  Sparkles,
  Copy,
  Send,
  Check,
  ExternalLink,
  Laptop,
  DollarSign,
  Mail,
  PhoneCall,
  FileText,
} from "lucide-react";
import { DataTable, type TableColumn } from "@/components/table/data-table";
import { Button } from "@/components/ui/button";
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
import { POPULAR_LOCATIONS } from "@/app/(public)/apply/page";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface UserDetailRecord {
  _id: string;
  fullName: string;
  phone: string;
  email?: string;
  District?: string;
  city?: string;
  interests?: string;
  educationLevel?: string;
  specialization?: string;
  englishLevel?: string;
  computerUsage?: string;
  nationality?: string;
  work?: string;
  freeCourses?: boolean;
  paidCourses?: boolean;
  paidCoursesLimit?: number;
  requiredCourses?: string[];
  createdAt?: string;
  create_at?: string;
}

export default function AdminUsersDetailsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Active Filters
  const currentDateFilter = searchParams?.get("date_filter") || "all";
  const currentDistrict = searchParams?.get("district") || "all";

  // Selected Student for "مشاهدة الملف" Modal
  const [selectedStudent, setSelectedStudent] = React.useState<UserDetailRecord | null>(null);

  // Student for "مشاهدة الواتساب" Modal
  const [waPreviewStudent, setWaPreviewStudent] = React.useState<UserDetailRecord | null>(null);
  const [waCustomMessage, setWaCustomMessage] = React.useState<string>("");
  const [copiedWaMessage, setCopiedWaMessage] = React.useState<boolean>(false);

  // Handle Date Filter
  const handleDateFilterChange = (value: string) => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    if (value === "all") {
      params.delete("date_filter");
    } else {
      params.set("date_filter", value);
    }
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  // Handle District / City Filter
  const handleDistrictChange = (value: string) => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    if (value === "all") {
      params.delete("district");
    } else {
      params.set("district", value);
    }
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  // View full profile modal
  const handleView = (student: UserDetailRecord) => {
    setSelectedStudent(student);
  };

  // Open WhatsApp Preview Modal
  const handleOpenWaPreview = (student: UserDetailRecord) => {
    const name = student.fullName || "طالبنا العزيز";
    const interest = student.interests || "التدريب والتأهيل المهني";
    const location = [student.District || "إدلب", student.city].filter(Boolean).join(" - ");
    const defaultTemplate = `السلام عليكم ورحمة الله وبركاته، مرحباً بك أ/ ${name}\nنتواصل معك من فريق منصة "تلاقي" بخصوص رغبتك واهتمامك المسجل في: (${interest}) في منطقة (${location}).\n\nنود إعلامك بتوفر فرص تدريبية وتأهيلية مناسبة لاهتماماتك. هل يناسبك تزويدك بالتفاصيل وروابط التسجيل المتاحة؟`;

    setWaCustomMessage(defaultTemplate);
    setWaPreviewStudent(student);
    setCopiedWaMessage(false);
  };

  // Helper to format clean phone
  const formatCleanPhone = (phone?: string) => {
    if (!phone) return "";
    let clean = phone.replace(/[^0-9]/g, "");
    if (clean.startsWith("00")) clean = clean.substring(2);
    if (clean.startsWith("09")) clean = "963" + clean.substring(1);
    return clean;
  };

  // Copy WhatsApp message to clipboard
  const handleCopyWaMessage = () => {
    if (!waCustomMessage) return;
    navigator.clipboard.writeText(waCustomMessage);
    setCopiedWaMessage(true);
    toast.success("تم نسخ نص رسالة الواتساب بنجاح");
    setTimeout(() => setCopiedWaMessage(false), 2000);
  };

  // Send WhatsApp message directly
  const handleSendWaFromModal = () => {
    if (!waPreviewStudent) return;
    const cleanPhone = formatCleanPhone(waPreviewStudent.phone);
    if (!cleanPhone) {
      toast.error("رقم الهاتف غير متاح للواتساب");
      return;
    }
    const isMobileDevice =
      typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const waUrl = isMobileDevice
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(waCustomMessage)}`
      : `https://api  .whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(waCustomMessage)}`;

    window.open(waUrl, "_blank", "noopener,noreferrer");
    setWaPreviewStudent(null);
  };

  // Mobile & Grid Card Renderer
  const renderStudentCard = (student: UserDetailRecord) => {
    const cleanPhone = formatCleanPhone(student.phone);
    const locationText = [student.District || "إدلب", student.city].filter(Boolean).join(" - ");
    const requestDate = student.createdAt || student.create_at;

    return (
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-2xs space-y-3 text-right transition hover:border-[#123D3A]/40 hover:shadow-xs flex flex-col justify-between">
        <div className="space-y-2.5">
          {/* Top: Student Name & Location (بدلاً من رقم التليفون) */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#123D3A]/10 text-[#123D3A] flex items-center justify-center font-black text-sm shrink-0">
              {student.fullName?.charAt(0) || "ط"}
            </div>
            <div className="min-w-0 flex-1">
              <h3
                onClick={() => handleView(student)}
                className="font-bold text-slate-900 text-sm leading-snug hover:text-[#123D3A] cursor-pointer transition truncate"
              >
                {student.fullName || "طالب بدون اسم"}
              </h3>
              {/* المكان بدلاً من رقم التليفون */}
              <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="font-medium text-slate-600 truncate">
                  {locationText || "إدلب"}
                </span>
              </div>
            </div>
          </div>

          {/* كتابة الحالة فقط دون نصوص حشو */}
          <div className="flex flex-wrap items-center w-full gap-1.5 pt-0.5">

            {student.interests && (
              <span className="inline-block w-full px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200/60 whitespace-normal break-words leading-relaxed">
                {student.interests}
              </span>
            )}
          </div>
        </div>

        {/* Footer: الأزرار الثلاثة + التاريخ */}
        <div className="space-y-2 flex flex-row justify-between">
          {/* التاريخ في الـ footer */}
          {requestDate && (
            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-400" />
              </span>
              <span className="font-medium text-slate-500">
                {new Date(requestDate).toLocaleDateString("ar-SY", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
          )}
          {/* 3 Action Buttons */}
          <div className="gap-2 flex flex-row *:w-[30px] justify-end">
            {/* Button 1: واتساب المباشر */}
            <a
              href={cleanPhone ? `https://wa.me/${cleanPhone}` : "#"}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (!cleanPhone) {
                  e.preventDefault();
                  toast.error("رقم الهاتف غير متاح للواتساب");
                }
              }}
              className="flex items-center justify-center gap-1 py-2 px-1 rounded-xl text-xs font-black text-white bg-emerald-600 hover:bg-emerald-700 transition active:scale-95 shadow-2xs"
              title="مراسلة مباشرة عبر واتساب"
            >
              <MessageCircle className="w-3.5 h-3.5 fill-white/20" />
            </a>

            {/* Button 2: مشاهدة الملف */}
            <button
              type="button"
              onClick={() => handleView(student)}
              className="flex items-center justify-center gap-1 py-2 px-1 rounded-xl text-xs font-black text-slate-700 bg-slate-100 hover:bg-slate-200 transition active:scale-95 border border-slate-200/60"
              title="استعراض كامل استمارة الطالب"
            >
              <Eye className="w-3.5 h-3.5 text-slate-600" />
            </button>

            {/* Button 3: مشاهدة الواتساب */}
            <button
              type="button"
              onClick={() => handleOpenWaPreview(student)}
              className="flex items-center justify-center gap-1 py-2 px-1 rounded-xl text-xs font-black text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/60 transition active:scale-95"
              title="معاينة وتخصيص رسالة الواتساب"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            </button>
          </div>

        </div>
      </div>
    );
  };

  // Desktop Table Columns
  const columns: TableColumn<UserDetailRecord>[] = [
    {
      key: "fullName",
      label: "اسم الطالب",
      sortable: true,
      render: (_, row) => (
        <div className="flex items-center gap-3 py-1">
          <div className="w-9 h-9 rounded-xl bg-[#123D3A]/10 text-[#123D3A] flex items-center justify-center font-bold text-sm shrink-0">
            {row.fullName?.charAt(0) || "ط"}
          </div>
          <div className="flex flex-col min-w-0">
            <span
              onClick={() => handleView(row)}
              className="font-bold text-slate-900 hover:text-[#123D3A] cursor-pointer transition truncate max-w-[200px]"
            >
              {row.fullName || "طالب بدون اسم"}
            </span>
            <span className="text-[11px] text-slate-400 font-mono" dir="ltr">
              {row.phone || "—"}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: "phone",
      label: "رقم الهاتف والواتساب",
      sortable: false,
      render: (val, row) => {
        const clean = formatCleanPhone(String(val || ""));
        return (
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold text-slate-700" dir="ltr">
              {String(val || "—")}
            </span>
            {clean && (
              <div className="flex items-center gap-1">
                <a
                  href={`https://wa.me/${clean}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 rounded-md text-emerald-600 hover:bg-emerald-50 transition"
                  title="مراسلة سريعة عبر واتساب"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MessageCircle className="w-4 h-4 fill-emerald-500/20" />
                </a>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenWaPreview(row);
                  }}
                  className="p-1 rounded-md text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 transition"
                  title="معاينة رسالة الواتساب"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: "location",
      label: "المنطقة والمدينة",
      render: (_, row) => {
        const loc = [row.District || "إدلب", row.city].filter(Boolean).join(" - ");
        return (
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate max-w-[160px] font-medium">{loc || "إدلب"}</span>
          </div>
        );
      },
    },

    {
      key: "interests",
      label: "الاهتمام التدريبي المطلوب",
      render: (val) => (
        <div className="max-w-[240px] truncate">
          <span className="inline-block text-xs font-semibold px-2 py-0.5 rounded-md bg-[#D58A38]/10 text-[#A06018] truncate max-w-full">
            {String(val || "عام / غير محدد")}
          </span>
        </div>
      ),
    },
    {
      key: "createdAt",
      label: "تاريخ الطلب",
      sortable: true,
      render: (val) => {
        if (!val) return <span className="text-xs text-slate-400">—</span>;
        const date = new Date(val);
        const formatted = date.toLocaleDateString("ar-SY", {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
        return (
          <div className="flex items-center gap-1 text-xs text-slate-500">
            <Calendar className="w-3 h-3 text-slate-400" />
            <span>{formatted}</span>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      {/* 1. Header: Switcher Tabs + Prominent Page Title for First-time Users */}
      <div className="space-y-3">
        {/* Navigation Tabs */}
        <div className="flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200/80 w-fit">
          <span className="px-3.5 py-1.5 rounded-lg bg-white text-xs font-black text-[#123D3A] shadow-2xs flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-[#206C63]" />
            <span>الاستمارات الفردية</span>
          </span>
          <Link
            href="/admin/students-by-phone"
            className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition"
          >
            <PhoneCall className="w-3.5 h-3.5 text-[#D58A38]" />
            <span>السجل الموحد (حسب الهاتف)</span>
          </Link>
        </div>

        {/* Large Prominent Title */}
        <div className="pb-1 border-b border-slate-100">
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            استمارات اهتمامات الطلاب
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            سجل استمارات التسجيل الفردية للطلاب في محافظة إدلب ومتابعة اهتماماتهم التدريبية
          </p>
        </div>
      </div>

      {/* 2. Main Box: DataTable with Filters Integrated in its Header */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-6 shadow-2xs space-y-4">
        <DataTable<UserDetailRecord>
          columns={columns}
          apiEndpoint="admin/users-details"
          searchPlaceholder="ابحث باسم الطالب، الهاتف، المدينة، أو الرغبة..."
          emptyMessage="لم يتم العثور على أي طلبات طلابية مطابقة للبحث أو التصفية"
          enableDelete={true}
          enableEdit={false}
          enableView={true}
          renderMobileCard={renderStudentCard}
          allowViewToggle={true}
          defaultViewMode="table"
          deleteTitle="حذف طلب الطالب"
          deleteDescription={(row) =>
            `هل أنت متأكد من حذف استمارة الطالب "${row.fullName}"؟ سيتم حذف بيانات الاتصال نهائياً.`
          }
          extraHeaderActions={
            <div className="flex items-center gap-2 flex-wrap">
              {/* 1. Date Filter Select (Single Calendar Icon - No Double Icons) */}
              <Select value={currentDateFilter} onValueChange={handleDateFilterChange}>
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

              {/* 2. District Filter Select (Single MapPin Icon - No Double Icons) */}
              <Select value={currentDistrict} onValueChange={handleDistrictChange}>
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

              {/* Reset Filter Button if active */}
              {(currentDateFilter !== "all" || currentDistrict !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    const params = new URLSearchParams(searchParams?.toString() || "");
                    params.delete("date_filter");
                    params.delete("district");
                    params.set("page", "1");
                    router.push(`${pathname}?${params.toString()}`, { scroll: false });
                  }}
                  className="h-9 px-2.5 rounded-xl text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 border border-red-200 transition active:scale-95"
                  title="إلغاء كافة الفلاتر"
                >
                  ✕
                </button>
              )}
            </div>
          }
          actions={{
            onView: handleView,
          }}
        />
      </div>

      {/* 1. Modal: مشاهدة الملف الكامل للطالب */}
      <Dialog open={!!selectedStudent} onOpenChange={(open) => !open && setSelectedStudent(null)}>
        <DialogContent className="max-w-xl text-right">
          {selectedStudent && (
            <div className="space-y-4">
              <DialogHeader className="text-right pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#123D3A]/10 text-[#123D3A] flex items-center justify-center font-black text-lg shrink-0">
                    {selectedStudent.fullName?.charAt(0) || "ط"}
                  </div>
                  <div>
                    <DialogTitle className="text-base sm:text-lg font-black text-slate-900">
                      {selectedStudent.fullName}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-slate-500 mt-0.5">
                      استمارة طالب مسجلة في منصة تلاقي
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              {/* Quick Contact Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="font-mono text-slate-700 font-semibold" dir="ltr">
                    {selectedStudent.phone || "—"}
                  </span>
                </div>
                {formatCleanPhone(selectedStudent.phone) && (
                  <div className="flex items-center justify-end gap-2">
                    <a
                      href={`https://wa.me/${formatCleanPhone(selectedStudent.phone)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-2xs"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>واتساب</span>
                    </a>
                  </div>
                )}
              </div>

              {/* Student Application Details Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="p-2.5 bg-slate-50 rounded-xl space-y-0.5">
                  <span className="text-[10px] text-slate-400 font-bold block">المنطقة والمدينة</span>
                  <span className="font-bold text-slate-800 truncate block">
                    {[selectedStudent.District || "إدلب", selectedStudent.city].filter(Boolean).join(" - ") || "إدلب"}
                  </span>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl space-y-0.5">
                  <span className="text-[10px] text-slate-400 font-bold block">المستوى التعليمي</span>
                  <span className="font-bold text-slate-800 truncate block">
                    {selectedStudent.educationLevel || "غير محدد"}
                  </span>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl space-y-0.5">
                  <span className="text-[10px] text-slate-400 font-bold block">التخصص الأكاديمي</span>
                  <span className="font-bold text-slate-800 truncate block">
                    {selectedStudent.specialization || "غير محدد"}
                  </span>
                </div>


                <div className="p-2.5 bg-slate-50 rounded-xl space-y-0.5">
                  <span className="text-[10px] text-slate-400 font-bold block">استخدام الحاسوب</span>
                  <span className="font-bold text-slate-800 truncate block">
                    {selectedStudent.computerUsage || "متوسط"}
                  </span>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl space-y-0.5">
                  <span className="text-[10px] text-slate-400 font-bold block">تفضيل الرسوم</span>
                  <span className="font-bold text-slate-800 truncate block">
                    {selectedStudent.freeCourses && selectedStudent.paidCourses
                      ? `مجاني ومدفوع ($${selectedStudent.paidCoursesLimit || 0})`
                      : selectedStudent.freeCourses
                        ? "مجاني فقط"
                        : `مدفوع ($${selectedStudent.paidCoursesLimit || 0})`}
                  </span>
                </div>
              </div>

              {/* Interests & Desired Skills Box */}
              <div className="p-3.5 bg-amber-50/70 border border-amber-200/60 rounded-xl space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-amber-900">
                  <span className="flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#D58A38]" />
                    <span>الاهتمامات والرغبات المسجلة:</span>
                  </span>
                  {selectedStudent.createdAt && (
                    <span className="text-[11px] text-amber-800/70 font-normal">
                      {new Date(selectedStudent.createdAt).toLocaleDateString("ar-SY")}
                    </span>
                  )}
                </div>
                <p className="text-xs font-bold text-slate-800 leading-relaxed break-words whitespace-normal">
                  {selectedStudent.interests || "عام / غير محدد"}
                </p>

                {selectedStudent.requiredCourses && selectedStudent.requiredCourses.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-amber-200/60 mt-2">
                    {selectedStudent.requiredCourses.map((rc, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-amber-200 text-amber-900"
                      >
                        {rc}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 2. Modal: مشاهدة الواتساب وتخصيص الرسالة */}
      <Dialog open={!!waPreviewStudent} onOpenChange={(open) => !open && setWaPreviewStudent(null)}>
        <DialogContent className="max-w-lg text-right">
          {waPreviewStudent && (
            <div className="space-y-4">
              <DialogHeader className="text-right pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <MessageCircle className="w-5 h-5 fill-emerald-500/20" />
                  </div>
                  <div>
                    <DialogTitle className="text-base font-black text-slate-900">
                      معاينة رسالة الواتساب للطالب
                    </DialogTitle>
                    <DialogDescription className="text-xs text-slate-500 mt-0.5">
                      تخصيص نص الرسالة وإرسالها مباشرة أو نسخها
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              {/* Recipient info pill */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-slate-400 font-bold block">المستلم:</span>
                  <span className="font-bold text-slate-800">{waPreviewStudent.fullName}</span>
                </div>
                <div className="text-left space-y-0.5" dir="ltr">
                  <span className="text-[10px] text-slate-400 font-bold block">رقم الهاتف:</span>
                  <span className="font-mono text-slate-700 font-bold">{waPreviewStudent.phone}</span>
                </div>
              </div>

              {/* Editable Message Textarea */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                  <span>نص الرسالة:</span>
                  <span className="text-[11px] text-slate-400 font-normal">يمكنك تعديل الرسالة قبل الإرسال</span>
                </label>
                <textarea
                  value={waCustomMessage}
                  onChange={(e) => setWaCustomMessage(e.target.value)}
                  rows={5}
                  className="w-full text-xs font-medium p-3 rounded-xl border border-slate-200 bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition leading-relaxed resize-none text-right"
                  placeholder="اكتب نص الرسالة..."
                />
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCopyWaMessage}
                  className="text-xs font-bold border-slate-200 text-slate-700 rounded-xl h-9 gap-1.5"
                >
                  {copiedWaMessage ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>تم النسخ!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-500" />
                      <span>نسخ النص</span>
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  onClick={handleSendWaFromModal}
                  className="text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl h-9 gap-1.5 shadow-2xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>فتح في واتساب والإرسال</span>
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
