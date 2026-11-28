"use client";

import React, { createContext, useContext, useState } from "react";
import { AdminSidebar } from "./AdminSidebar";
import { AdminTopNav } from "./AdminTopNav";
import AdminGlobalDialogs from "@/components/admin/AdminGlobalDialogs";

interface AdminNavContextType {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

const AdminNavContext = createContext<AdminNavContextType>({
  mobileOpen: false,
  setMobileOpen: () => {},
});

export const useAdminNav = () => useContext(AdminNavContext);

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <AdminNavContext.Provider value={{ mobileOpen, setMobileOpen }}>
      <div className="min-h-screen bg-[#F8F9FA] flex flex-row w-full text-right" dir="rtl">
        {/* Sidebar */}
        <AdminSidebar />

        {/* Main Workspace Area */}
        <div className="flex-1 flex flex-col min-w-0 min-h-screen">
          <AdminTopNav />
          <main className="flex-1 w-full p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
            {children}
          </main>
        </div>

        {/* Central Global Dialogs */}
        <AdminGlobalDialogs />
      </div>
    </AdminNavContext.Provider>
  );
}
