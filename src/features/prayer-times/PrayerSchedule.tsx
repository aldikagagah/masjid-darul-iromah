"use client";

import { useState, useEffect, useMemo } from "react";
import { IPrayerTime } from "@/types";
import { MapPin, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface PrayerScheduleProps {
  data: IPrayerTime;
  className?: string; // Add this line to accept className
}

export function PrayerSchedule({ data, className }: PrayerScheduleProps) {
  const [timeText, setTimeText] = useState("00:00:00");
  const [hijriDate, setHijriDate] = useState(data.hijriDate);
  const [countdown, setCountdown] = useState("--:--:--");
  const [nextPrayerLabel, setNextPrayerLabel] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);

  const prayerItems = useMemo(() => [
    { name: "Subuh", time: data.subuh },
    { name: "Dzuhur", time: data.dzuhur },
    { name: "Ashar", time: data.ashar },
    { name: "Maghrib", time: data.maghrib },
    { name: "Isya", time: data.isya },
  ], [data]);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const currentMs = now.getTime();

      try {
        const hijriFormatter = new Intl.DateTimeFormat("id-ID-u-ca-islamic", {
          day: "numeric",
          month: "long",
          year: "numeric",
        });
        setHijriDate(`${hijriFormatter.format(now)} H`);
      } catch {
        // Keep the server/mock date when Hijri formatting is unavailable.
      }

      // Update local time
      setTimeText(
        now.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );

      // Calculate countdown and active index
      let nextPrayer = null;
      let nextPrayerMs = 0;
      let targetIndex = -1;

      for (let i = 0; i < prayerItems.length; i++) {
        const [h, m] = prayerItems[i].time.split(":").map(Number);
        const prayerDate = new Date(now);
        prayerDate.setHours(h, m, 0, 0);

        if (prayerDate.getTime() > currentMs) {
          nextPrayer = prayerItems[i];
          nextPrayerMs = prayerDate.getTime();
          targetIndex = i;
          break;
        }
      }

      // If all passed, next is subuh tomorrow
      if (!nextPrayer) {
        nextPrayer = prayerItems[0];
        targetIndex = 0;
        const [h, m] = prayerItems[0].time.split(":").map(Number);
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(h, m, 0, 0);
        nextPrayerMs = tomorrow.getTime();
      }

      setActiveIndex(targetIndex);
      setNextPrayerLabel(nextPrayer.name);

      const diffMs = nextPrayerMs - currentMs;
      const hh = Math.floor(diffMs / 3600000).toString().padStart(2, "0");
      const mm = Math.floor((diffMs % 3600000) / 60000).toString().padStart(2, "0");
      const ss = Math.floor((diffMs % 60000) / 1000).toString().padStart(2, "0");

      setCountdown(`-${hh}:${mm}:${ss}`);

    }, 1000);

    return () => clearInterval(timer);
  }, [prayerItems]);

  return (
    <section id="prayer-times" className={cn("relative z-20 scroll-mt-24 bg-[#f7f8f5] py-12 dark:bg-[#101d19] sm:py-16", className)}>
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 rounded-[2rem] border border-primary-800/10 bg-white px-4 py-6 shadow-[0_18px_50px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-[#15241f] sm:px-6 md:p-8 lg:flex-row lg:gap-14 lg:px-8 lg:py-10">

        {/* Left Side: Info & Clock */}
        <div className="flex flex-col md:flex-row items-center lg:items-start gap-6 lg:gap-10 w-full lg:w-1/3 shrink-0">
          <div className="text-center md:text-left space-y-2">
            <h2 className="font-serif text-xl md:text-2xl font-bold text-gray-900 flex items-center justify-center md:justify-start gap-2">
               <MapPin size={22} className="text-accent-500" />
               Jadwal Sholat
            </h2>
            <p className="text-sm text-gray-500 font-medium">Kab. Cilacap dan sekitarnya</p>
            <p className="text-xs font-semibold text-primary-800 bg-primary-50 px-3 py-1.5 rounded-md inline-block mt-2 border border-primary-100/50">
              {hijriDate}
            </p>
          </div>

          <div className="hidden md:block w-px h-28 bg-gray-100" />

          {/* Realtime Clock Client-Side Only */}
          <div className="text-center md:text-left flex flex-col items-center md:items-start">
            <div className="flex items-center justify-center md:justify-start gap-1.5 text-primary-900 mb-1">
              <Clock size={16} className="animate-pulse text-accent-500" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Waktu Lokal</span>
            </div>
            <p className="mb-2 font-serif text-4xl font-bold tracking-tight text-primary-900 tabular-nums drop-shadow-sm lg:text-5xl">
              {timeText}
            </p>
            <div className="flex items-center gap-2 rounded-full border border-gray-100 bg-gray-50 px-3 py-1.5 shadow-sm">
              <span className="rounded-full bg-accent-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent-600">
                Menuju {nextPrayerLabel || "--"}
              </span>
              <span className="text-sm font-bold text-gray-700 tabular-nums">
                {countdown}
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: Prayer Times Grid */}
        <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-5 sm:gap-3 lg:w-3/5 lg:gap-4">
          {prayerItems.map((item, index) => {
            const isActive = index === activeIndex;
            return (
              <div
                key={item.name}
                className={cn(
                  "flex w-full flex-col items-center justify-center rounded-xl border px-1 py-4 transition-all duration-300 sm:px-2 sm:py-5",
                  index === prayerItems.length - 1 && "col-span-2 sm:col-span-1",
                  isActive
                    ? "bg-linear-to-br from-primary-800 to-primary-900 text-white shadow-xl shadow-primary-900/40 lg:scale-[1.08] ring-4 ring-primary-100 relative z-10 border-transparent"
                    : "bg-gray-50/80 text-gray-700 hover:bg-gray-100 hover:border-gray-300 border-gray-100"
                )}
              >
                <span className={cn("text-[9px] sm:text-[10px] md:text-xs font-bold uppercase tracking-wider md:tracking-widest mb-1.5 md:mb-3", isActive ? "text-primary-100" : "text-gray-500")}>
                  {item.name}
                </span>
                <span className={cn("text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold font-serif tabular-nums", isActive ? "text-accent-400 drop-shadow-md" : "text-primary-900")}>
                  {item.time}
                </span>
                {isActive && (
                    <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-4 w-4 bg-accent-500 border-2 border-white"></span>
                    </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
