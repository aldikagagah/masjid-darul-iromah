"use client";

import { useState, useEffect } from "react";
import { IAnnouncement } from "@/types";
import { X, Info, AlertTriangle, BellRing } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface AnnouncementBannerProps {
  announcement: IAnnouncement | null;
}

export function AnnouncementBanner({ announcement }: AnnouncementBannerProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Show banner after short delay conditionally
    if (announcement) {
      const timer = setTimeout(() => setIsVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, [announcement]);

  if (!announcement || !isVisible) return null;

  const getIcon = () => {
    switch (announcement.type) {
      case "urgent": return <AlertTriangle className="text-red-500 shrink-0" size={20} />;
      case "warning": return <BellRing className="text-orange-500 shrink-0" size={20} />;
      default: return <Info className="text-primary-400 shrink-0" size={20} />;
    }
  };

  const getThemeClasses = () => {
    switch (announcement.type) {
      case "urgent": return "bg-red-50 border-red-200";
      case "warning": return "bg-orange-50 border-orange-200";
      default: return "bg-primary-900 text-white border-primary-800";
    }
  };

  const getTextClasses = () => {
    switch (announcement.type) {
      case "urgent": return "text-red-900";
      case "warning": return "text-orange-900";
      default: return "text-white";
    }
  };

  return (
    <div className={cn(
      "fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom))] left-3 right-3 z-50 w-[calc(100vw-1.5rem)] sm:left-auto sm:right-8 sm:w-[22rem]",
      "animate-in slide-in-from-bottom-5 fade-in duration-500"
    )}>
      <div className={cn(
        "relative max-h-[32vh] overflow-y-auto rounded-xl border p-3 pr-9 shadow-2xl sm:max-h-none sm:p-4 sm:pr-10",
        getThemeClasses()
      )}>
        <button
          onClick={() => setIsVisible(false)}
          className={cn(
            "absolute right-2.5 top-2.5 rounded-md p-1 transition-colors sm:right-3 sm:top-3",
            announcement.type === "info" ? "text-primary-300 hover:text-white hover:bg-primary-800" : "text-gray-400 hover:text-gray-900 hover:bg-black/5"
          )}
          aria-label="Tutup pengumuman"
        >
          <X size={16} />
        </button>

        <div className="flex items-start gap-2.5 sm:gap-4">
          <div className="mt-0.5">
             {getIcon()}
          </div>
          <div className="min-w-0">
            <p className={cn("mb-1.5 text-xs font-medium leading-snug sm:mb-2 sm:text-sm sm:leading-relaxed", getTextClasses())}>
              {announcement.message}
            </p>
            {announcement.linkText && (
              <Link
                href={announcement.linkUrl || "#"}
                className={cn(
                  "inline-flex items-center text-xs font-bold sm:text-sm",
                  announcement.type === "info" ? "text-accent-400 hover:text-accent-300" : "text-primary-800 hover:text-primary-900"
                )}
              >
                {announcement.linkText}
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
