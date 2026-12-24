"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Pause, Play, Sparkles } from "lucide-react";
import { PatternOverlay } from "@/components/ui/PatternOverlay";
import { TypewriterText } from "@/components/ui/TypewriterText";
import { reflections } from "@/data/reflections";

export function HeroSection() {
  const [activeReflection, setActiveReflection] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;

    const timer = window.setInterval(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setActiveReflection((current) => (current + 1) % reflections.length);
    }, 10000);

    return () => window.clearInterval(timer);
  }, [paused]);

  const reflection = reflections[activeReflection];

  return (
    <section id="top" className="relative overflow-hidden bg-[#044231] pt-28 pb-8 text-white sm:pb-10 lg:min-h-[720px]">
      <PatternOverlay className="z-0 opacity-[0.07] mix-blend-overlay" />
      <div className="pointer-events-none absolute right-0 top-0 z-0 h-[500px] w-[500px] rounded-full bg-accent-500/20 blur-[100px]" />
      <div className="pointer-events-none absolute bottom-0 left-0 z-0 h-[600px] w-[600px] -translate-x-1/4 translate-y-1/4 rounded-full bg-secondary-900/30 blur-[120px]" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-6 pt-4 text-center lg:col-span-7 lg:space-y-8 lg:pt-0 lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white shadow-lg backdrop-blur-md">
              <Sparkles className="h-4 w-4 text-accent-400" />
              Website Portal Integratif DKM
            </div>

            <h1 className="font-serif text-4xl font-black leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[4rem]">
              Harmoni &amp; Kesejukan Umat di{" "}
              <TypewriterText
                text="Masjid Darul Iqomah"
                className="bg-linear-to-r from-accent-400 to-accent-600 bg-clip-text text-transparent"
                cursorClassName="text-accent-500"
              />
            </h1>

            <p className="mx-auto max-w-2xl text-lg font-light leading-relaxed text-primary-50/80 sm:text-xl lg:mx-0">
              Menjadi pusat spiritual, pendidikan, dan ukhuwah Islamiyah yang inklusif untuk peradaban masyarakat Cipari.
            </p>

            <div className="flex flex-col items-stretch justify-center gap-4 pt-4 sm:flex-row sm:items-center sm:justify-center lg:justify-start lg:pt-6">
              <a href="#events" className="inline-flex h-12 w-full items-center justify-center rounded-md bg-primary-800 px-8 text-base font-medium text-white shadow-xl transition-colors hover:bg-primary-900 sm:w-auto">
                Lihat Kajian Terbaru
                <ArrowRight size={18} className="ml-2" />
              </a>
              <a href="#about" className="inline-flex h-12 w-full items-center justify-center rounded-md border border-white/30 px-8 text-base font-medium text-white backdrop-blur-sm transition-colors hover:bg-white hover:text-primary-900 sm:w-auto">
                Jelajahi Masjid
              </a>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-white/10 pt-6 lg:pt-10">
              <div>
                <p className="font-serif text-2xl font-bold text-white sm:text-3xl">1990</p>
                <p className="text-xs font-medium text-primary-100/70 sm:text-sm">Tahun Berdiri</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-white sm:text-3xl">2,5K+</p>
                <p className="text-xs font-medium text-primary-100/70 sm:text-sm">Jamaah Aktif</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-white sm:text-3xl">24/7</p>
                <p className="text-xs font-medium text-primary-100/70 sm:text-sm">Masjid Terbuka</p>
              </div>
            </div>
          </div>

          <div className="relative lg:col-span-5">
            <div className="relative mx-auto aspect-[16/10] w-full max-w-xl sm:aspect-[16/9] lg:aspect-[4/5]">
              <div className="absolute inset-0 overflow-hidden rounded-4xl border border-white/10 bg-linear-to-br from-primary-700 to-primary-900 shadow-2xl" />
              <div className="absolute inset-0 rounded-[2rem] bg-[url('/images/dummy-mosque-bg.png')] bg-cover bg-center shadow-2xl ring-1 ring-white/20" />
              <div className="absolute left-3 top-6 hidden items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-3 shadow-xl backdrop-blur-md sm:flex lg:-left-12 lg:top-10 lg:gap-4 lg:p-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-500 text-xl font-bold text-white">27</div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-primary-100">Keutamaan</p>
                  <p className="font-bold leading-tight text-white">Sholat Berjamaah</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          className="mt-10 rounded-2xl border border-white/15 bg-primary-950/55 px-5 py-4 backdrop-blur-md sm:px-6"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <div className="grid gap-4 md:grid-cols-[105px_minmax(0,1fr)_auto] md:items-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-accent-400">Renungan</p>
            <div className="min-w-0 md:flex md:items-baseline md:gap-5">
              <p key={`arabic-${activeReflection}`} dir="rtl" lang="ar" className="font-serif text-xl leading-relaxed text-white sm:text-2xl">
                {reflection.arabic}
              </p>
              <p key={`text-${activeReflection}`} className="mt-1 text-sm leading-relaxed text-primary-100/80 md:mt-0">
                {reflection.text} <span className="whitespace-nowrap text-accent-300">{reflection.source}</span>
              </p>
            </div>
            <div className="flex items-center justify-between gap-3 md:justify-end">
              <div className="flex gap-1.5">
                {reflections.map((item, index) => (
                  <button
                    key={item.source}
                    type="button"
                    onClick={() => setActiveReflection(index)}
                    className={`h-1 rounded-full transition-all ${index === activeReflection ? "w-7 bg-accent-400" : "w-3 bg-white/30"}`}
                    aria-label={`Tampilkan renungan ${index + 1}`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setPaused((current) => !current)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white"
                aria-label={paused ? "Putar renungan" : "Jeda renungan"}
              >
                {paused ? <Play size={14} /> : <Pause size={14} />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
