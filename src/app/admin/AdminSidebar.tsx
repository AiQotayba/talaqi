"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Cookies from "js-cookie";
import {
  LayoutDashboard,
  BookOpen,
  FileEdit,
  Layers,
  Sparkles,
  Users,
  UserCheck,
  PhoneCall,
  Building2,
  Send,
  Link2,
  ShieldCheck,
  Sliders,
  BarChart3,
  ChevronDown,
  LogOut,
  Compass,
  ExternalLink,
  X,
} from "lucide-react";
import Logo from "@/components/theme/Logo";
import { useAdminNav } from "./AdminShell";

export interface NavSubItem {
  id: string;
  title: string;
  href: string;
  icon?: any;
  badge?: string;
  badgeColor?: string;
}

export interface NavSectionDef {
  id: string;
  title: string;
  href?: string;
  icon: any;
  exact?: boolean;
  badge?: string;
  badgeColor?: string;
  allowedRoles?: string[];
  subItems?: NavSubItem[];
}

// 5 Core Management Hubs + Overview
const NAVIGATION_HUBS: NavSectionDef[] = [
  {
    id: "overview",
    title: "الرئيسية",
    href: "/admin",
    icon: LayoutDashboard,
    exact: true,
    allowedRoles: ["super_admin", "admin", "center_admin", "publisher"],
  },
  {
    id: "trainings",
    title: "إدارة التدريبات",
    icon: BookOpen,
    allowedRoles: ["super_admin", "admin", "center_admin", "publisher"],
    subItems: [
      {
        id: "all-courses",
        title: "جميع التدريبات",
        href: "/admin/courses",
        icon: BookOpen,
      },
      {
        id: "def-courses",
        title: "المسودات والمراجعة",
        href: "/admin/courses?tab=drafts",
        icon: FileEdit,
        badge: "مراجعة",
        badgeColor: "bg-amber-100 text-amber-800",
      },
      {
        id: "sections",
        title: "أقسام وتصنيفات الدورات",
        href: "/admin/courses?tab=sections",
        icon: Layers,
      },
      {
        id: "ai-course",
        title: "توليد تدريب بـ AI",
        href: "/admin/ai-course",
        icon: Sparkles,
        badge: "AI",
        badgeColor: "bg-rose-100 text-rose-700",
      },
    ],
  },
  {
    id: "students",
    title: "الطلاب والطلبات",
    icon: Users,
    allowedRoles: ["super_admin", "admin", "center_admin"],
    subItems: [
      {
        id: "users-details",
        title: "طلبات واهتمامات الطلاب",
        href: "/admin/users-details",
        icon: UserCheck,
        badge: "جديد",
        badgeColor: "bg-purple-100 text-purple-700",
      },
      {
        id: "students-by-phone",
        title: "ملفات الطلاب (حسب الهاتف)",
        href: "/admin/students-by-phone",
        icon: PhoneCall,
        badge: "موحد",
        badgeColor: "bg-amber-100 text-amber-800",
      },
    ],
  },
  {
    id: "centers",
    title: "الجهات والمراكز",
    href: "/admin/centers",
    icon: Building2,
    allowedRoles: ["super_admin", "admin"],
  },
  {
    id: "communication",
    title: "التواصل والحملات",
    icon: Send,
    allowedRoles: ["super_admin", "admin"],
    subItems: [
      {
        id: "send-training",
        title: "إرسال تدريب للطلاب",
        href: "/admin/send-training",
        icon: Send,
        badge: "واتساب",
        badgeColor: "bg-emerald-100 text-emerald-800",
      },
      {
        id: "short-links",
        title: "اختصار وتتبع الروابط",
        href: "/admin/short-links",
        icon: Link2,
        badge: "تتبع",
        badgeColor: "bg-blue-100 text-blue-700",
      },
    ],
  },
  {
    id: "settings",
    title: "إعدادات المنصة",
    icon: ShieldCheck,
    allowedRoles: ["super_admin", "admin"],
    subItems: [
      {
        id: "users",
        title: "المستخدمين والمدراء",
        href: "/admin/users",
        icon: Users,
      },
      {
        id: "sliders",
        title: "إدارة السلايدرات والإعلانات",
        href: "/admin/sliders",
        icon: Sliders,
      },
      {
        id: "stats",
        title: "الإحصائيات الشاملة",
        href: "/admin/stats",
        icon: BarChart3,
      },
    ],
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { mobileOpen, setMobileOpen } = useAdminNav();

  // Current authenticated user state for RBAC
  const [currentUser, setCurrentUser] = useState<{
    name?: string;
    email?: string;
    roles?: string[];
  } | null>(null);

  // Accordion open states
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    trainings: true,
    students: true,
    communication: true,
  });

  // Fetch current user roles once for RBAC
  useEffect(() => {
    let isMounted = true;
    fetch("/api/auth")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isMounted && data?.success && data?.user) {
          setCurrentUser(data.user);
        }
      })
      .catch((err) => {
        console.warn("Could not fetch user roles:", err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Auto-expand section if current route belongs to it
  useEffect(() => {
    NAVIGATION_HUBS.forEach((section) => {
      if (section.subItems) {
        const matches = section.subItems.some((sub) =>
          pathname === sub.href || pathname?.startsWith(`${sub.href}/`)
        );
        if (matches) {
          setOpenSections((prev) => ({ ...prev, [section.id]: true }));
        }
      }
    });
  }, [pathname]);

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (e) {
      console.error("Logout error:", e);
    }
    Cookies.remove("authorization", { path: "/" });
    Cookies.remove("isAdmin", { path: "/" });
    window.location.href = "/auth?route=login";
  };

  // Determine user roles (defaults to admin if not yet loaded)
  const userRoles = currentUser?.roles || ["admin"];
  const isSuperAdmin = userRoles.includes("super_admin");

  // Filter sections by role
  const visibleHubs = NAVIGATION_HUBS.filter((hub) => {
    if (!hub.allowedRoles || hub.allowedRoles.length === 0) return true;
    return hub.allowedRoles.some((r) => userRoles.includes(r));
  });

  const getRoleLabel = () => {
    if (isSuperAdmin) return "مدير عام";
    if (userRoles.includes("admin")) return "مسؤول تلاقي";
    if (userRoles.includes("center_admin")) return "مشرف جهة تدريبية";
    if (userRoles.includes("publisher")) return "ناشر معتمد";
    return "مسؤول";
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-l border-slate-200/80 text-right select-none shadow-xs">
      {/* 1. Brand Header */}
      <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
        <Link
          href="/admin"
          className="flex items-center gap-3 group transition"
          onClick={() => setMobileOpen(false)}
        >
          <Logo size="md" />
        </Link>

        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
          aria-label="إغلاق القائمة"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* 2. Main Navigation List (5 Core Functional Hubs) */}
      <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-1.5 scrollbar-thin">
        <div className="px-3 pb-1.5 text-[11px] font-black text-slate-400 tracking-wider">
          الوظائف الإدارية
        </div>

        {visibleHubs.map((hub) => {
          const Icon = hub.icon;
          const hasSubItems = Boolean(hub.subItems && hub.subItems.length > 0);
          const isSectionOpen = openSections[hub.id] ?? false;

          // Check if parent or any sub-item is active
          const isDirectActive = hub.href
            ? hub.exact
              ? pathname === hub.href
              : pathname === hub.href || pathname?.startsWith(`${hub.href}/`)
            : false;

          const isChildActive = hasSubItems
            ? hub.subItems!.some(
                (sub) => pathname === sub.href || pathname?.startsWith(`${sub.href}/`)
              )
            : false;

          const isHubActive = isDirectActive || isChildActive;

          // Case A: Direct Link (No sub-items, e.g. الرئيسية or المراكز)
          if (!hasSubItems && hub.href) {
            return (
              <Link
                key={hub.id}
                href={hub.href}
                onClick={() => setMobileOpen(false)}
                className={`relative group flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 ${
                  isDirectActive
                    ? "bg-[#206C63]/10 text-[#123D3A] font-black shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
                }`}
              >
                {isDirectActive && (
                  <span className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-6 rounded-l-full bg-[#206C63]" />
                )}

                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                      isDirectActive
                        ? "text-[#206C63]"
                        : "text-slate-400 group-hover:text-slate-700"
                    }`}
                  />
                  <span className="truncate">{hub.title}</span>
                </div>

                {hub.badge && (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      hub.badgeColor || "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {hub.badge}
                  </span>
                )}
              </Link>
            );
          }

          // Case B: Dropdown Section with Sub-Items (Accordion Hub)
          return (
            <div key={hub.id} className="space-y-0.5">
              {/* Hub Header Button */}
              <button
                type="button"
                onClick={() => toggleSection(hub.id)}
                className={`w-full group flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 ${
                  isHubActive && !isSectionOpen
                    ? "bg-[#206C63]/10 text-[#123D3A] font-black"
                    : "text-slate-700 hover:text-slate-950 hover:bg-slate-100/70"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                      isHubActive
                        ? "text-[#206C63]"
                        : "text-slate-400 group-hover:text-slate-700"
                    }`}
                  />
                  <span className="truncate font-extrabold">{hub.title}</span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {hub.badge && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        hub.badgeColor || "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {hub.badge}
                    </span>
                  )}
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                      isSectionOpen ? "rotate-180 text-slate-600" : ""
                    }`}
                  />
                </div>
              </button>

              {/* Sub-Items List with Vertical Guide Connector */}
              {isSectionOpen && hub.subItems && (
                <div className="mr-5 pr-2.5 py-1 border-r-2 border-slate-100 space-y-1">
                  {hub.subItems.map((sub) => {
                    const isSubActive =
                      pathname === sub.href || pathname?.startsWith(`${sub.href}/`);
                    const SubIcon = sub.icon;

                    return (
                      <Link
                        key={sub.id}
                        href={sub.href}
                        onClick={() => setMobileOpen(false)}
                        className={`group flex items-center justify-between px-3 py-1.5 rounded-xl text-xs transition-all duration-150 ${
                          isSubActive
                            ? "bg-[#206C63]/10 text-[#123D3A] font-black shadow-2xs"
                            : "text-slate-500 hover:text-slate-900 hover:bg-slate-50 font-bold"
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {SubIcon ? (
                            <SubIcon
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isSubActive
                                  ? "text-[#206C63]"
                                  : "text-slate-400 group-hover:text-slate-600"
                              }`}
                            />
                          ) : (
                            <span
                              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                isSubActive ? "bg-[#206C63]" : "bg-slate-300"
                              }`}
                            />
                          )}
                          <span className="truncate">{sub.title}</span>
                        </div>

                        {sub.badge && (
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full shrink-0 ${
                              sub.badgeColor || "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {sub.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 3. Bottom Profile Card & Platform Live Preview */}
      <div className="p-3.5 border-t border-slate-100 space-y-2 bg-slate-50/60">
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#123D3A]/10 text-[#123D3A] flex items-center justify-center font-black text-xs shrink-0">
              <ShieldCheck className="w-4 h-4 text-[#206C63]" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-black text-slate-800 truncate">
                {currentUser?.name || getRoleLabel()}
              </span>
              <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>{getRoleLabel()} (متصل)</span>
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition shrink-0"
            title="تسجيل الخروج"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:border-[#206C63] hover:text-[#123D3A] transition shadow-2xs group"
        >
          <span className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#D58A38] group-hover:rotate-45 transition-transform" />
            <span>معاينة المنصة للطلاب</span>
          </span>
          <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600" />
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/40 backdrop-blur-xs transition-opacity"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={`lg:hidden fixed top-0 right-0 z-50 h-full w-72 max-w-[85vw] shadow-2xl transition-transform duration-300 ease-in-out ${
          mobileOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-72 h-screen sticky top-0 shrink-0 z-30">
        {sidebarContent}
      </aside>
    </>
  );
}
