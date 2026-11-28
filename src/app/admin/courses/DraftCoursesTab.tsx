"use client";

import * as React from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import {
  FileEdit,
  Sparkles,
  MapPin,
  Calendar,
  CheckCircle2,
  Clock,
  Building2,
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

interface DefCourseRecord {
  _id: string;
  title?: string;
  context?: string;
  rawText?: string;
  image?: string;
  Source?: string;
  sourceUrl?: string;
  location?: string;
  organizationName?: string;
  processedByAi?: boolean;
  status: "pending" | "approved" | "rejected";
  createdAt?: string;
}

export default function DraftCoursesTab() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentStatus = searchParams?.get("status") || "all";

  const handleStatusChange = (value: string) => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    if (value === "all") {
      params.delete("status");
    } else {
      params.set("status", value);
    }
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleView = (draft: DefCourseRecord) => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    params.set("draftId", draft._id);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleAIGenerate = (draftId: string) => {
    router.push(`/admin/ai-course?draftId=${draftId}`);
  };

  const columns: TableColumn<DefCourseRecord>[] = [
    {
      key: "image",
      label: "الصورة",
      sortable: false,
      render: (_, row) => {
        const imgUrl = row.image;
        const hasValidImg =
          typeof imgUrl === "string" &&
          (imgUrl.startsWith("http") ||
            imgUrl.startsWith("/api/blob") ||
            imgUrl.startsWith("/"));

        return (
          <div className="w-14 h-10 rounded-lg bg-slate-100 overflow-hidden border border-slate-200/80 shrink-0 flex items-center justify-center relative shadow-2xs">
            {hasValidImg ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imgUrl}
                alt={row.title || "مسودة"}
                className="w-full h-full object-cover"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-purple-50 to-indigo-50 flex items-center justify-center text-purple-400">
                <FileEdit className="w-4 h-4" />
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: "title",
      label: "عنوان / نص المسودة",
      sortable: true,
      render: (_, row) => (
        <div className="flex flex-col min-w-0 py-1">
          <span
            onClick={() => handleView(row)}
            className="font-black text-xs sm:text-sm text-slate-900 hover:text-purple-700 cursor-pointer transition truncate max-w-[280px]"
            title={row.title || row.rawText || "مسودة"}
          >
            {row.title || row.rawText?.slice(0, 45) || "مسودة إعلان تدريبي خام"}
          </span>
          <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5 truncate">
            {row.organizationName && (
              <span className="text-slate-500 font-medium truncate max-w-[150px]">
                {row.organizationName}
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: "Source",
      label: "المصدر والجهة",
      sortable: false,
      render: (val, row) => {
        const srcText = String(val || row.organizationName || "إدخال يدوي");
        return (
          <div className="flex items-center gap-1 text-xs text-slate-700 font-bold max-w-[160px] truncate">
            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate" title={srcText}>
              {srcText}
            </span>
          </div>
        );
      },
    },
    {
      key: "location",
      label: "المدينة / الموقع",
      sortable: false,
      render: (val) => {
        const loc = val || "إدلب";
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold bg-amber-50/80 text-amber-900 border border-amber-200/70 truncate max-w-[130px]">
            <MapPin className="w-3 h-3 text-[#D58A38] shrink-0" />
            <span className="truncate">{loc}</span>
          </span>
        );
      },
    },
    {
      key: "status",
      label: "حالة المعالجة",
      sortable: true,
      render: (val) => {
        const isApproved = val === "approved";
        return isApproved ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-50 text-emerald-800 border border-emerald-200/60 whitespace-nowrap">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            معتمدة ومنشورة
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-amber-50 text-amber-800 border border-amber-200/60 whitespace-nowrap">
            <Clock className="w-3 h-3 text-amber-600" />
            قيد المراجعة
          </span>
        );
      },
    },
    {
      key: "aiAction",
      label: "الاعتماد بالذكاء الاصطناعي",
      sortable: false,
      render: (_, row) => {
        if (row.status === "approved") {
          return (
            <span className="text-[11px] font-bold text-slate-400">
              تم النشر سابقاً ✓
            </span>
          );
        }

        return (
          <Button
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleAIGenerate(row._id);
            }}
            className="h-8 px-3 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-800 hover:to-indigo-800 text-white font-bold text-xs shadow-xs gap-1.5 transition active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>توليد واعتماد ✨</span>
          </Button>
        );
      },
    },
    {
      key: "createdAt",
      label: "تاريخ الإضافة",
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
          <div className="flex items-center gap-1 text-xs text-slate-500 whitespace-nowrap">
            <Calendar className="w-3 h-3 text-slate-400" />
            <span>{formatted}</span>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <DataTable<DefCourseRecord>
        columns={columns}
        apiEndpoint="admin/def-courses"
        searchPlaceholder="ابحث بنص المسودة، المصدر، أو المدينة..."
        emptyMessage="لم يتم العثور على أي مسودات أو إعلانات مطابقة"
        enableDelete={true}
        enableEdit={false}
        enableView={true}
        deleteTitle="حذف المسودة"
        deleteDescription={(row) =>
          `هل أنت متأكد من حذف مسودة "${row.title || 'الإعلان'}"؟`
        }
        extraHeaderActions={
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 hidden sm:inline">
              حالة المسودة:
            </span>
            <Select value={currentStatus} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-[140px] h-9 text-xs font-bold bg-white rounded-xl border-slate-200">
                <SelectValue placeholder="تصفية بالحالة" />
              </SelectTrigger>
              <SelectContent className="text-right">
                <SelectItem value="all">كافة المسودات</SelectItem>
                <SelectItem value="pending">بانتظار المعالجة</SelectItem>
                <SelectItem value="approved">معتمدة ومنشورة</SelectItem>
              </SelectContent>
            </Select>
          </div>
        }
        actions={{
          onView: handleView,
        }}
      />
    </div>
  );
}
