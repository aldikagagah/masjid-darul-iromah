"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, QrCode, X } from "lucide-react";

export function DonationActionCard() {
  const [showQris, setShowQris] = useState(false);
  const [copied, setCopied] = useState(false);
  const bankAccount = "7098 1234 5678";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(bankAccount.replace(/\s/g, ""));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <div className="h-full rounded-[1.75rem] border border-primary-800/10 bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-[#15241f] sm:p-7">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent-600">Infaq & Sedekah</p>
        <h3 className="mt-2 font-serif text-2xl font-bold text-primary-900 dark:text-[#edf4ef]">Salurkan Kebaikan</h3>
        <p className="mt-2 text-sm leading-relaxed text-gray-500 dark:text-[#b8c7bf]">
          Dukung operasional dan pembangunan Masjid Darul Iqomah.
        </p>

        <div className="mt-6 rounded-2xl bg-[#f7f8f5] p-4 dark:bg-[#22352f]">
          <p className="text-xs text-gray-500 dark:text-[#a9b8b0]">Bank Syariah Indonesia (BSI)</p>
          <div className="mt-2 flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-lg font-bold tracking-wide text-gray-900 dark:text-[#edf4ef]">{bankAccount}</p>
              <p className="mt-1 text-xs text-gray-500 dark:text-[#a9b8b0]">a.n. Masjid Darul Iqomah</p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-primary-800 transition-colors hover:bg-primary-50 dark:border-white/10 dark:bg-[#15241f] dark:text-[#edf4ef] dark:hover:bg-white/10"
              aria-label="Salin nomor rekening"
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowQris(true)}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-primary-800 px-4 py-3.5 text-sm font-bold text-white transition-colors hover:bg-primary-900"
        >
          <QrCode size={19} />
          Tampilkan QRIS
        </button>
      </div>

      {showQris && createPortal(
        <div className="fixed inset-0 z-99999 flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-primary-950/80 backdrop-blur-sm"
            onClick={() => setShowQris(false)}
            aria-label="Tutup QRIS"
          />
          <div role="dialog" aria-modal="true" aria-labelledby="qris-title" className="relative w-full max-w-sm rounded-[1.75rem] bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setShowQris(false)}
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-700"
              aria-label="Tutup"
            >
              <X size={18} />
            </button>
            <div className="pr-10">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent-600">Pembayaran</p>
              <h3 id="qris-title" className="mt-1 font-serif text-2xl font-bold text-primary-900">QRIS Masjid</h3>
            </div>
            <div className="mx-auto mt-6 aspect-square w-64 overflow-hidden rounded-2xl border border-gray-200 bg-white">
              <img
                src="/images/qris_masjid.jpg"
                alt="QRIS Masjid Darul Iqomah"
                className="h-full w-full object-contain"
              />
            </div>
            <p className="mt-5 text-center text-sm leading-relaxed text-gray-500">
              Pindai QR melalui aplikasi pembayaran. Pastikan nama penerima Masjid Darul Iqomah.
            </p>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
