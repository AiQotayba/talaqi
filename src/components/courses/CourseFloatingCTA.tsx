"use client";

import React, { useEffect, useState } from "react";
import { ExternalLink, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface CourseFloatingCTAProps {
  title: string;
  registrationUrl: string | null;
  interestUrl: string;
  isFree: boolean;
  priceText: string;
  providingName?: string;
}

export default function CourseFloatingCTA({
  title,
  registrationUrl,
  interestUrl,
  isFree,
  priceText,
  providingName,
}: CourseFloatingCTAProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const footer = document.getElementById("site-footer");
    if (!footer) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        // When footer enters the screen, hide the floating bar
        if (entry.isIntersecting) {
          setIsVisible(false);
        } else {
          setIsVisible(true);
        }
      },
      {
        root: null,
        rootMargin: "0px 0px 40px 0px",
        threshold: 0.01,
      }
    );

    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  const actionUrl = registrationUrl || interestUrl;
  const isExternal = Boolean(registrationUrl);

  return (
    <aside
      aria-label="شريط التسجيل السريع"
      className={cn(
        "fixed bottom-0 inset-x-0 z-40 p-3 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-8px_30px_rgba(0,0,0,0.12)] transition-all duration-300 ease-out md:hidden",
        isVisible
          ? "translate-y-0 opacity-100 pointer-events-auto"
          : "translate-y-full opacity-0 pointer-events-none"
      )}
    >
      <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
        {/* Course Info Preview */}
        <div className="min-w-0 flex-1 text-right">
          <p className="text-xs font-black text-slate-900 truncate">{title}</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span
              className={cn(
                "text-[10px] font-black px-1.5 py-0.5 rounded-md",
                isFree
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200/70"
                  : "bg-slate-100 text-slate-700"
              )}
            >
              {priceText}
            </span>
            {providingName && (
              <span className="text-[10px] text-slate-500 font-medium truncate max-w-[130px]">
                {providingName}
              </span>
            )}
          </div>
        </div>

        {/* CTA Button */}
        <a
          href={actionUrl}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="shrink-0 px-4 py-2.5 rounded-xl bg-[#123D3A] text-white text-xs font-black shadow-md hover:bg-[#0E2F2D] active:scale-95 transition flex items-center gap-1.5 select-none"
        >
          <span>{isExternal ? "سجل الآن 🚀" : "طلب التدريب ✨"}</span>
          {isExternal ? (
            <ExternalLink className="w-3.5 h-3.5" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-[#D58A38]" />
          )}
        </a>
      </div>
    </aside>
  );
}
