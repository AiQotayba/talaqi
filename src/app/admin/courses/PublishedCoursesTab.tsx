"use client";

import * as React from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import {
  BookOpen,
  MapPin,
  Calendar,
  Building2,
  DollarSign,
  Globe,
  Layers,
  Filter,
} from "lucide-react";
import { DataTable, type TableColumn } from "@/components/table/data-table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import axios from "axios";

interface CourseRecord {
  _id: string;
  title: string;
  summary?: string;
  context?: string;
  image?: string;
  providingEntity?: {
    name?: string;
    logo?: string;
  };
  center?: string;
  location?: string;
  locationType?: "online" | "in_person" | "hybrid";
  locationDetails?: {
    city?: string;
    district?: string;
    isOnline?: boolean;
  };
  pricing?: {
    isFree?: boolean;
    cost?: number;
    currency?: string;
    stipendProvided?: boolean;
    stipendNote?: string;
  };
  price?: number;
  status?: string;
  createdAt?: string;
}

export default function PublishedCoursesTab() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentPricing = searchParams?.get("pricing") || "all";
  const currentCenter = searchParams?.get("center") || "all";
  const currentPeriod = searchParams?.get("period") || "all";
  const currentLocationType = searchParams?.get("locationType") || "all";

  const [availableCenters, setAvailableCenters] = React.useState<string[]>([]);

  React.useEffect(() => {
    let active = true;
    axios
      .get("/api/admin/centers")
      .then(({ data }) => {
        if (!active) return;
        const orgs = Array.isArray(data) ? data : data?.data || [];
        const names = orgs.map((o: any) => o.name).filter(Boolean);
        setAvailableCenters((prev) => Array.from(new Set([...prev, ...names])));
      })
      .catch((err) => {
        console.warn("Failed to load centers list for filter:", err);
      });

    return () => {
      active = false;
    };
  }, []);

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    if (value === "all" || !value) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleView = (course: CourseRecord) => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    params.set("courseId", course._id);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleEdit = (course: CourseRecord) => {
    const params = new URLSearchParams(searchParams?.toString() || "");
    params.set("editCourseId", course._id);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const columns: TableColumn<CourseRecord>[] = [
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
                alt={row.title || "صورة التدريب"}
                className="w-full h-full object-cover"
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-400">
                <BookOpen className="w-4 h-4 text-slate-400" />
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: "title",
      label: "عنوان التدريب",
      sortable: true,
      render: (_, row) => (
        <div className="flex flex-col min-w-0 py-1">
          <span
            onClick={() => handleView(row)}
            className="font-black text-xs sm:text-sm text-slate-900 hover:text-[#123D3A] cursor-pointer transition truncate max-w-[270px]"
            title={row.title}
          >
            {row.title || "تدريب بدون عنوان"}
          </span>
          <span className="text-[11px] text-slate-400 truncate max-w-[240px] mt-0.5">
            {row.summary || row.context?.slice(0, 45) || "—"}
          </span>
        </div>
      ),
    },
    {
      key: "providingEntity",
      label: "الجهة المنظمة / الشريك",
      sortable: false,
      render: (_, row) => {
        const orgName = row.providingEntity?.name || row.center || "جهة معتمدة";
        return (
          <div className="flex items-center gap-1.5 text-xs text-slate-700 font-bold max-w-[170px] truncate">
            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate" title={orgName}>
              {orgName}
            </span>
          </div>
        );
      },
    },
    {
      key: "location",
      label: "نوع ومكان التدريب",
      sortable: false,
      render: (_, row) => {
        const isOnline =
          row.locationType === "online" ||
          row.location?.includes("عن بعد") ||
          row.location?.includes("أونلاين") ||
          row.locationDetails?.isOnline;
        const isHybrid = row.locationType === "hybrid";
        const city = row.locationDetails?.city || row.location || "إدلب";

        if (isOnline) {
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200/70 whitespace-nowrap">
              <Globe className="w-3.5 h-3.5 text-purple-600 shrink-0" />
              <span>عن بعد (أونلاين)</span>
            </span>
          );
        }

        if (isHybrid) {
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200/70 whitespace-nowrap">
              <Layers className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>هجين ({city})</span>
            </span>
          );
        }

        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold bg-amber-50/80 text-amber-900 border border-amber-200/70 truncate max-w-[150px]">
            <MapPin className="w-3.5 h-3.5 text-[#D58A38] shrink-0" />
            <span className="truncate">{city}</span>
          </span>
        );
      },
    },
    {
      key: "pricing",
      label: "الرسوم",
      sortable: true,
      render: (_, row) => {
        const isFree = row.pricing?.isFree || row.price === 0;
        const cost = row.pricing?.cost || row.price || 0;

        if (isFree) {
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-emerald-50 text-emerald-800 border border-emerald-200/60 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              مجاني 100%
            </span>
          );
        }

        const currencySymbol =
          row.pricing?.currency === "TRY"
            ? "₺"
            : row.pricing?.currency === "SYP"
            ? "ل.س"
            : "$";

        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-blue-50 text-blue-800 border border-blue-200/60 font-mono whitespace-nowrap">
            {cost.toLocaleString("ar-SY")} {currencySymbol}
          </span>
        );
      },
    },
    {
      key: "createdAt",
      label: "تاريخ النشر",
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
      <DataTable<CourseRecord>
        columns={columns}
        apiEndpoint="admin/courses"
        searchPlaceholder="ابحث باسم الدورة، المركز، المدينة، أو الكلمات المفتاحية..."
        emptyMessage="لم يتم العثور على أي دورات تدريبية مطابقة للفلاتر المحددة"
        enableDelete={true}
        enableEdit={true}
        enableView={true}
        deleteTitle="حذف الدورة التدريبية"
        deleteDescription={(row) =>
          `هل أنت متأكد من حذف دورة "${row.title}"؟ سيتم نقلها للأرشيف.`
        }
        extraHeaderActions={
          <div className="flex items-center gap-2 flex-wrap">
            {/* 1. فلتر الجهات المنظمة */}
            <Select
              value={currentCenter}
              onValueChange={(val) => updateParam("center", val)}
            >
              <SelectTrigger className="w-[145px] h-9 text-xs font-bold bg-white rounded-xl border-slate-200">
                <SelectValue placeholder="كافة الجهات" />
              </SelectTrigger>
              <SelectContent className="text-right max-h-56">
                <SelectItem value="all">كافة الجهات المنظمة</SelectItem>
                {availableCenters.map((name, i) => (
                  <SelectItem key={i} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* 2. فلتر التاريخ */}
            <Select
              value={currentPeriod}
              onValueChange={(val) => updateParam("period", val)}
            >
              <SelectTrigger className="w-[130px] h-9 text-xs font-bold bg-white rounded-xl border-slate-200">
                <SelectValue placeholder="تاريخ النشر" />
              </SelectTrigger>
              <SelectContent className="text-right">
                <SelectItem value="all">جميع التواريخ</SelectItem>
                <SelectItem value="today">تدريبات اليوم</SelectItem>
                <SelectItem value="week">هذا الأسبوع</SelectItem>
                <SelectItem value="month">هذا الشهر</SelectItem>
                <SelectItem value="30days">آخر 30 يوماً</SelectItem>
              </SelectContent>
            </Select>

            {/* 3. فلتر نوع الحضور */}
            <Select
              value={currentLocationType}
              onValueChange={(val) => updateParam("locationType", val)}
            >
              <SelectTrigger className="w-[125px] h-9 text-xs font-bold bg-white rounded-xl border-slate-200">
                <SelectValue placeholder="نوع الحضور" />
              </SelectTrigger>
              <SelectContent className="text-right">
                <SelectItem value="all">كل الأنماط</SelectItem>
                <SelectItem value="in_person">حضوري بالمركز</SelectItem>
                <SelectItem value="online">عن بعد (أونلاين)</SelectItem>
                <SelectItem value="hybrid">هجين</SelectItem>
              </SelectContent>
            </Select>

            {/* 4. فلتر الرسوم */}
            <Select
              value={currentPricing}
              onValueChange={(val) => updateParam("pricing", val)}
            >
              <SelectTrigger className="w-[120px] h-9 text-xs font-bold bg-white rounded-xl border-slate-200">
                <SelectValue placeholder="الرسوم" />
              </SelectTrigger>
              <SelectContent className="text-right">
                <SelectItem value="all">كافة الرسوم</SelectItem>
                <SelectItem value="free">مجاني فقط</SelectItem>
                <SelectItem value="paid">مأجور فقط</SelectItem>
              </SelectContent>
            </Select>
          </div>
        }
        actions={{
          onView: handleView,
          onEdit: handleEdit,
        }}
      />
    </div>
  );
}
