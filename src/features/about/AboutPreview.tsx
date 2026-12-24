"use client";

import Image from "next/image";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { IMosqueProfile } from "@/types";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

interface AboutPreviewProps {
  profile: IMosqueProfile;
}

const services = [
  "Pusat ibadah & dakwah",
  "Pembinaan TPA & tahfidz",
  "Layanan sosial kemasyarakatan",
];

export function AboutPreview({ profile }: AboutPreviewProps) {
  return (
    <section id="about" className="scroll-mt-20 bg-[#fbfbf9] py-20 dark:bg-[#0d1815] md:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="mb-10 md:mb-14">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent-600">
              Profil Masjid
            </p>
            <h2 className="mt-3 max-w-3xl font-serif text-4xl font-bold leading-tight text-primary-900 md:text-5xl">
              Membangun peradaban dari rumah ibadah
            </h2>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(360px,.92fr)] lg:items-start">
          <ScrollReveal direction="right" className="relative">
            <div className="relative aspect-4/3 overflow-hidden rounded-4xl bg-primary-900 shadow-[0_24px_70px_rgba(6,78,59,.16)]">
              <Image
                src="/images/dummy-mosque-bg.png"
                alt="Masjid Darul Iqomah"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
                priority={false}
              />
              <div className="absolute inset-0 bg-linear-to-t from-primary-950/55 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 rounded-2xl border border-white/20 bg-primary-950/70 px-4 py-3 text-white backdrop-blur-md">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent-400">
                  Berdiri sejak
                </p>
                <p className="mt-1 font-serif text-2xl font-bold">1990</p>
              </div>
            </div>
            <p className="mt-3 text-xs text-gray-500">
              Foto saat ini menggunakan gambar placeholder; ganti dengan foto tampak depan masjid asli.
            </p>
          </ScrollReveal>

          <ScrollReveal direction="left" delay={0.12} className="lg:pt-2">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary-800">
              Masjid Darul Iqomah
            </p>
            <p className="mt-5 text-lg leading-8 text-gray-600">
              {profile.shortHistory}
            </p>

            <div className="mt-8 border-y border-gray-200 py-7">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent-600">
                Visi kami
              </p>
              <p className="mt-3 max-w-xl font-serif text-2xl leading-snug text-primary-900">
                {profile.vision}
              </p>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {services.map((service) => (
                <div key={service} className="flex items-center gap-3 text-sm font-semibold text-gray-700">
                  <CheckCircle2 size={18} className="shrink-0 text-accent-500" />
                  {service}
                </div>
              ))}
            </div>

            <button
              type="button"
              className="group mt-8 inline-flex items-center gap-2 border-b border-primary-900 pb-1 text-sm font-bold text-primary-900"
            >
              Baca sejarah lengkap
              <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </button>
          </ScrollReveal>
        </div>

        <ScrollReveal delay={0.18} className="mt-14 md:mt-20">
          <div className="overflow-hidden rounded-4xl border border-primary-900/10 bg-white px-6 py-8 sm:px-10 md:px-14 md:py-10">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent-600">
              Landasan Kehadiran Masjid
            </p>
            <p className="mt-4 max-w-4xl font-serif text-2xl leading-snug text-primary-900 md:text-3xl">
              Masjid hadir sebagai ruang ibadah, pendidikan, dan solidaritas yang mempertemukan jamaah lintas generasi.
            </p>
            <div className="mt-8 grid gap-5 border-t border-gray-200 pt-6 sm:grid-cols-3">
              {["Ibadah", "Pendidikan", "Kemasyarakatan"].map((pillar, index) => (
                <div key={pillar} className="flex items-center gap-3">
                  <span className="font-serif text-2xl text-accent-500">0{index + 1}</span>
                  <p className="font-semibold text-gray-800">{pillar}</p>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
