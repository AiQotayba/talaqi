import Link from "next/link";
import Headers from "./config";
import { connectToDatabase } from "@/lib/db";
import Course from "@/models/Course";
import DefCourse from "@/models/DefCourse";
import UserDetails from "@/models/UserDetails";
import {
  BookOpen,
  FileEdit,
  UserCheck,
  Sparkles,
  ChevronLeft,
  MessageCircle,
  Send,
  Building2,
  Layers,
  BarChart3,
  ExternalLink,
  MapPin,
  Phone,
  Users,
  Sliders,
} from "lucide-react";
import StudentRegistrationChart, { DayDataPoint } from "@/components/charts/StudentRegistrationChart";

interface AdminHomeProps {
  searchParams?: Promise<{
    period?: string;
    from?: string;
    to?: string;
  }>;
}

export default async function HomeAdmin({ searchParams }: AdminHomeProps) {
  await Headers();

  const resolvedParams = searchParams ? await searchParams : {};
  const period = resolvedParams?.period || "week";
  const from = resolvedParams?.from || "";
  const to = resolvedParams?.to || "";

  // Compute date range
  const now = new Date();
  let startDate: Date | null = null;
  let endDate: Date | null = null;
  let periodLabel = "خلال هذا الأسبوع";

  if (period === "day") {
    startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
    endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    periodLabel = "اليوم";
  } else if (period === "week") {
    const dayOfWeek = now.getDay();
    startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek, 0, 0, 0);
    endDate = new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000 - 1);
    periodLabel = "خلال هذا الأسبوع";
  } else if (period === "month") {
    startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    endDate = new Date(now.getFullYear(), now.getMonth(), daysInMonth, 23, 59, 59, 999);
    const monthNames = [
      "كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران",
      "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"
    ];
    periodLabel = `خلال شهر ${monthNames[now.getMonth()]}`;
  } else if (period === "30days") {
    startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    endDate = new Date(now.getTime());
    periodLabel = "خلال آخر 30 يوماً";
  } else if (period === "custom") {
    if (from) startDate = new Date(from);
    if (to) endDate = new Date(new Date(to).getTime() + 24 * 60 * 60 * 1000 - 1);
    periodLabel = from && to ? `من ${from} إلى ${to}` : "فترة مخصصة";
  } else {
    startDate = null;
    endDate = null;
    periodLabel = "جميع الفترات";
  }

  // Course filter
  const courseDateFilter: any = {};
  if (startDate && endDate) {
    courseDateFilter.createdAt = { $gte: startDate, $lte: endDate };
  } else if (startDate) {
    courseDateFilter.createdAt = { $gte: startDate };
  }

  // Student filter
  const studentDateFilter: any = {};
  if (startDate && endDate) {
    studentDateFilter.$or = [
      { createdAt: { $gte: startDate, $lte: endDate } },
      { create_at: { $gte: startDate, $lte: endDate } },
    ];
  } else if (startDate) {
    studentDateFilter.$or = [
      { createdAt: { $gte: startDate } },
      { create_at: { $gte: startDate } },
    ];
  }

  let coursesCount = 0;
  let pendingDefCoursesCount = 0;
  let periodStudentsCount = 0;
  let chartData: DayDataPoint[] = [];
  let pendingDrafts: any[] = [];
  let recentStudents: any[] = [];
  let recentCourses: any[] = [];

  try {
    await connectToDatabase();

    const [
      coursesInPeriod,
      pendingDraftsCount,
      studentsInPeriod,
      rawDrafts,
      rawStudents,
      rawCourses,
      allPeriodStudents,
    ] = await Promise.all([
      // 1. Courses created in period
      Course.countDocuments({
        deleteState: { $ne: true },
        ...courseDateFilter,
      }),
      // 2. Pending drafts needing review
      DefCourse.countDocuments({
        deleteState: { $ne: true },
        status: "pending",
      }),
      // 3. Student requests in period
      UserDetails.countDocuments({
        deleteState: { $ne: true },
        ...studentDateFilter,
      }),
      // 4. Latest 4 pending drafts
      DefCourse.find({
        deleteState: { $ne: true },
        status: "pending",
      })
        .sort({ createdAt: -1 })
        .limit(4)
        .lean(),
      // 5. Latest student inquiries
      UserDetails.find({
        deleteState: { $ne: true },
        ...studentDateFilter,
      })
        .sort({ createdAt: -1, create_at: -1 })
        .limit(6)
        .lean(),
      // 6. Latest approved courses
      Course.find({
        deleteState: { $ne: true },
      })
        .sort({ createdAt: -1 })
        .limit(4)
        .lean(),
      // 7. All students in period for Chart aggregation
      UserDetails.find({
        deleteState: { $ne: true },
        ...studentDateFilter,
      })
        .select("createdAt create_at")
        .sort({ createdAt: 1 })
        .lean(),
    ]);

    coursesCount = coursesInPeriod;
    pendingDefCoursesCount = pendingDraftsCount;
    periodStudentsCount = studentsInPeriod;
    pendingDrafts = JSON.parse(JSON.stringify(rawDrafts));
    recentStudents = JSON.parse(JSON.stringify(rawStudents));
    recentCourses = JSON.parse(JSON.stringify(rawCourses));

    // Build chart data depending on period
    if (period === "day") {
      const slots = [
        { label: "12 ص", startH: 0, endH: 2 },
        { label: "3 ص", startH: 3, endH: 5 },
        { label: "6 ص", startH: 6, endH: 8 },
        { label: "9 ص", startH: 9, endH: 11 },
        { label: "12 ظ", startH: 12, endH: 14 },
        { label: "3 ع", startH: 15, endH: 17 },
        { label: "6 م", startH: 18, endH: 20 },
        { label: "9 م", startH: 21, endH: 23 },
      ];
      chartData = slots.map((slot) => {
        let count = 0;
        allPeriodStudents.forEach((student: any) => {
          const d = new Date(student.createdAt || student.create_at);
          const h = d.getHours();
          if (h >= slot.startH && h <= slot.endH) {
            count++;
          }
        });
        return {
          date: `slot-${slot.startH}`,
          label: slot.label,
          count,
        };
      });
    } else if (period === "week") {
      const dayNames = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
      const startOfWeek = new Date(startDate || now);
      const weekPoints: DayDataPoint[] = [];

      for (let i = 0; i < 7; i++) {
        const d = new Date(startOfWeek.getFullYear(), startOfWeek.getMonth(), startOfWeek.getDate() + i);
        const dayYear = d.getFullYear();
        const dayMonth = d.getMonth();
        const dayDate = d.getDate();

        let count = 0;
        allPeriodStudents.forEach((student: any) => {
          const sDate = new Date(student.createdAt || student.create_at);
          if (
            sDate.getFullYear() === dayYear &&
            sDate.getMonth() === dayMonth &&
            sDate.getDate() === dayDate
          ) {
            count++;
          }
        });

        weekPoints.push({
          date: `${dayYear}-${dayMonth + 1}-${dayDate}`,
          label: `${dayNames[d.getDay()]} ${dayDate}`,
          count,
        });
      }
      chartData = weekPoints;
    } else if (period === "month") {
      const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      const monthPoints: DayDataPoint[] = [];

      for (let day = 1; day <= daysInMonth; day++) {
        let count = 0;
        allPeriodStudents.forEach((student: any) => {
          const sDate = new Date(student.createdAt || student.create_at);
          if (
            sDate.getMonth() === now.getMonth() &&
            sDate.getFullYear() === now.getFullYear() &&
            sDate.getDate() === day
          ) {
            count++;
          }
        });

        monthPoints.push({
          date: `day-${day}`,
          label: `${day}`,
          count,
        });
      }
      chartData = monthPoints;
    } else {
      const monthsMap = new Map<string, number>();
      allPeriodStudents.forEach((student: any) => {
        const sDate = new Date(student.createdAt || student.create_at);
        const key = `${sDate.getMonth() + 1}/${sDate.getFullYear().toString().slice(2)}`;
        monthsMap.set(key, (monthsMap.get(key) || 0) + 1);
      });
      chartData = Array.from(monthsMap.entries()).map(([label, count]) => ({
        date: label,
        label,
        count,
      }));
    }
  } catch (error: any) {
    console.error("Error loading admin dashboard stats:", error);
  }

  const formatCleanPhone = (phone: string) => {
    if (!phone) return "";
    let clean = phone.replace(/[^0-9]/g, "");
    if (clean.startsWith("00")) clean = clean.substring(2);
    if (clean.startsWith("09")) clean = "963" + clean.substring(1);
    return clean;
  };

  // Main Categories: Horizontal Row with Scroll
  const MAIN_CATEGORIES = [
    {
      title: "طلبات الطلاب",
      href: "/admin/users-details",
      icon: UserCheck,
      bg: "bg-purple-50 hover:bg-purple-100/80 border-purple-100 text-purple-700",
      iconColor: "text-purple-600",
      badgeCount: periodStudentsCount,
    },
    {
      title: "الدورات والتدريبات",
      href: "/admin/courses",
      icon: BookOpen,
      bg: "bg-[#E2ECE9] hover:bg-[#C5D8D3]/80 border-[#206C63]/20 text-[#123D3A]",
      iconColor: "text-[#206C63]",
      badgeText: "قريباً",
    },
    {
      title: "إرسال للطلاب",
      href: "/admin/send-training",
      icon: Send,
      bg: "bg-emerald-50 hover:bg-emerald-100/80 border-emerald-100 text-emerald-800",
      iconColor: "text-emerald-700",
    },
    {
      title: "مسودات ومقترحات",
      href: "/admin/def-courses",
      icon: FileEdit,
      bg: "bg-amber-50 hover:bg-amber-100/80 border-amber-100 text-amber-800",
      iconColor: "text-[#D58A38]",
      badgeCount: pendingDefCoursesCount,
    },
    {
      title: "توليد دورة AI",
      href: "/admin/ai-course",
      icon: Sparkles,
      bg: "bg-rose-50 hover:bg-rose-100/80 border-rose-100 text-rose-700",
      iconColor: "text-rose-600",
    },
    {
      title: "المراكز والمنظمات",
      href: "/admin/centers",
      icon: Building2,
      bg: "bg-sky-50 hover:bg-sky-100/80 border-sky-100 text-sky-800",
      iconColor: "text-sky-700",
      badgeText: "قريباً",
    },
    {
      title: "أقسام الدورات",
      href: "/admin/sections",
      icon: Layers,
      bg: "bg-indigo-50 hover:bg-indigo-100/80 border-indigo-100 text-indigo-700",
      iconColor: "text-indigo-600",
      badgeText: "قريباً",
    },
    {
      title: "التحليلات الشاملة",
      href: "/admin/stats",
      icon: BarChart3,
      bg: "bg-teal-50 hover:bg-teal-100/80 border-teal-100 text-teal-800",
      iconColor: "text-teal-700",
      badgeText: "قريباً",
    },
    {
      title: "المستخدمين والمدراء",
      href: "/admin/users",
      icon: Users,
      bg: "bg-slate-50 hover:bg-slate-100/80 border-slate-200 text-slate-800",
      iconColor: "text-slate-700",
      badgeText: "قريباً",
    },
    {
      title: "السلايدات والإعلانات",
      href: "/admin/sliders",
      icon: Sliders,
      bg: "bg-orange-50 hover:bg-orange-100/80 border-orange-100 text-orange-800",
      iconColor: "text-orange-700",
      badgeText: "قريباً",
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* 1. SECTION: الأقسام الرئيسية (مع شارات أرقام الإحصائيات كـ Notification) */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs sm:text-sm font-black text-slate-800 tracking-tight">
            الأقسام الرئيسية
          </h3>
          <Link
            href="/admin/sections"
            className="text-xs font-bold text-[#206C63] hover:text-[#123D3A] flex items-center gap-1 transition"
          >
            <span>عرض الكل</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Horizontal Scrollable Categories Container */}
        <div className="flex items-center gap-3 sm:gap-4 overflow-x-auto pb-2 pt-1 scroll-smooth no-scrollbar">
          {MAIN_CATEGORIES.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <Link
                key={idx}
                href={cat.href}
                className="shrink-0 flex flex-col items-center gap-2 group p-1 transition hover:-translate-y-0.5"
              >
                <div className="relative">
                  <div
                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl sm:rounded-3xl border flex items-center justify-center transition-all duration-200 shadow-2xs group-hover:shadow-md ${cat.bg}`}
                  >
                    <Icon className={`w-6 h-6 sm:w-7 sm:h-7 transition-transform duration-200 group-hover:scale-110 ${cat.iconColor}`} />
                  </div>
                  {cat.badgeText ? (
                    <span className="absolute -top-1.5 -right-1 px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-700 text-[10px] font-black border border-slate-200/90 shadow-2xs whitespace-nowrap">
                      {cat.badgeText}
                    </span>
                  ) : typeof cat.badgeCount === "number" ? (
                    <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1.5 rounded-full bg-[#123D3A] text-white text-[11px] font-black font-mono flex items-center justify-center shadow-xs border-2 border-white ring-1 ring-black/5 animate-in fade-in zoom-in">
                      {cat.badgeCount}
                    </span>
                  ) : null}
                </div>
                <span className="text-[11px] sm:text-xs font-bold text-slate-700 group-hover:text-slate-950 text-center whitespace-nowrap">
                  {cat.title}
                </span>
              </Link>
            );
          })}
        </div>
      </section>



      {/* 3. SECTION: إحصائيات وأحدث طلبات الطلاب */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Right side: Chart */}
        <div className="lg:col-span-7">
          <StudentRegistrationChart
            data={chartData}
            periodLabel={periodLabel}
            totalCount={periodStudentsCount}
          />
        </div>

        {/* Left side: Recent Student Requests */}
        <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="text-xs sm:text-sm font-black text-slate-800 tracking-tight">
              أحدث طلبات الطلاب
            </h3>
            <Link
              href="/admin/users-details"
              className="text-xs font-bold text-[#206C63] hover:text-[#123D3A] flex items-center gap-1 transition"
            >
              <span>عرض الكل</span>
              <ChevronLeft className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentStudents.length === 0 ? (
            <div className="p-6 text-center text-slate-400 text-xs font-medium">
              لا توجد طلبات مسجلة {periodLabel}
            </div>
          ) : (
            <div className="space-y-2">
              {recentStudents.slice(0, 4).map((student: any) => {
                const idStr = student._id.toString();
                const cleanPhone = formatCleanPhone(student.phone);
                const studentName = student.fullName || "طالب غير مسمى";
                const interest = student.interests || "تدريب عام";
                const district = student.District || "إدلب";

                return (
                  <div
                    key={idStr}
                    className="p-2.5 rounded-xl border border-slate-100 hover:border-[#206C63]/30 hover:bg-slate-50/70 transition flex items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 border border-purple-100 flex items-center justify-center font-black text-xs shrink-0">
                        {studentName.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/admin/users-details?userId=${idStr}`}
                          className="text-xs font-bold text-slate-900 truncate block hover:text-[#123D3A] transition"
                        >
                          {studentName}
                        </Link>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-0.5">
                          <span className="truncate">{district}</span>
                          <span>•</span>
                          <span className="text-amber-800 font-medium truncate max-w-[120px]">
                            {interest}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {cleanPhone && (
                        <a
                          href={`https://wa.me/${cleanPhone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-7 h-7 rounded-lg bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200/60 flex items-center justify-center transition shadow-2xs"
                          title="مراسلة عبر واتساب"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <Link
                        href={`/admin?userId=${idStr}`}
                        className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                        title="عرض الاستمارة"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 5. SECTION: مسودات وتدريبات بانتظار الاعتماد */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs sm:text-sm font-black text-slate-800 tracking-tight">
            {pendingDrafts.length > 0 ? "مسودات وتدريبات للمراجعة" : "أحدث التدريبات النشطة"}
          </h3>
          <Link
            href={pendingDrafts.length > 0 ? "/admin/def-courses" : "/admin/courses"}
            className="text-xs font-bold text-[#206C63] hover:text-[#123D3A] flex items-center gap-1 transition"
          >
            <span>عرض الكل</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </Link>
        </div>

        {pendingDrafts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {pendingDrafts.map((draft: any) => {
              const idStr = draft._id.toString();
              const draftTitle = draft.title || draft.rawText?.slice(0, 40) || "مسودة دورة تدريبية";
              const orgName = draft.organizationName || "جهة غير محددة";

              return (
                <div
                  key={idStr}
                  className="group bg-white border border-slate-200/80 rounded-2xl p-4 hover:border-amber-400/60 hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/60">
                      قيد المراجعة
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {draft.createdAt ? new Date(draft.createdAt).toLocaleDateString("ar-EG") : ""}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-900 line-clamp-2 leading-relaxed">
                      {draftTitle}
                    </h4>
                    <span className="text-[11px] text-slate-500 block truncate">
                      {orgName}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <Link
                      href={`/admin/ai-course?draftId=${idStr}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#123D3A] hover:bg-[#0E2F2D] text-white text-xs font-bold transition shadow-2xs active:scale-95"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>اعتماد بالـ AI</span>
                    </Link>

                    <Link
                      href={`/admin/def-courses?courseId=${idStr}`}
                      className="text-[11px] font-bold text-slate-500 hover:text-slate-900"
                    >
                      مراجعة
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : recentCourses.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {recentCourses.map((course: any) => {
              const idStr = course._id.toString();
              const courseTitle = course.title || "دورة تدريبية";
              const orgName = course.providingEntity?.name || "منصة تلاقي";

              return (
                <div
                  key={idStr}
                  className="group bg-white border border-slate-200/80 rounded-2xl p-4 hover:border-[#206C63]/40 hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/60">
                      نشطة
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {course.createdAt ? new Date(course.createdAt).toLocaleDateString("ar-EG") : ""}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-900 line-clamp-2 leading-relaxed">
                      {courseTitle}
                    </h4>
                    <span className="text-[11px] text-slate-500 block truncate">
                      {orgName}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <Link
                      href={`/courses/${idStr}`}
                      target="_blank"
                      className="text-[11px] font-bold text-[#206C63] hover:text-[#123D3A] flex items-center gap-1 transition"
                    >
                      <span>معاينة للطلاب</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>

                    <Link
                      href={`/admin/courses?courseId=${idStr}`}
                      className="text-[11px] font-bold text-slate-600 hover:text-slate-900"
                    >
                      إدارة
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 rounded-2xl bg-white border border-slate-200/80 text-center text-slate-400 text-xs">
            لا توجد تدريبات متاحة حالياً
          </div>
        )}
      </section>
    </div>
  );
}
