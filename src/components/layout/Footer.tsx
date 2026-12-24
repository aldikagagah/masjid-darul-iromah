import Link from "next/link";
import { Mail, MapPin, Phone, Instagram, ExternalLink } from "lucide-react";
import { PatternOverlay } from "@/components/ui/PatternOverlay";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-primary-900 text-primary-50 pt-16 pb-8 overflow-hidden">
      <PatternOverlay className="opacity-5" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-12">

          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-primary-900 font-serif font-bold text-2xl">
                MDI
              </div>
              <div>
                <h3 className="font-serif font-bold text-xl text-white">
                  Masjid Darul Iqomah
                </h3>
                <p className="text-primary-100/80 text-sm">Cipari, Cilacap</p>
              </div>
            </div>
            <p className="text-primary-100/80 text-sm leading-relaxed max-w-xs">
              Menjadi pusat ibadah dan pembinaan umat Islam yang rahmatan lil 'alamin di kawasan Cipari dan sekitarnya.
            </p>
            <div className="flex gap-4 pt-2">
              <a href="#" className="h-10 w-10 rounded-full bg-primary-800 flex items-center justify-center text-white hover:bg-accent-500 transition-colors">
                <Instagram size={20} />
              </a>
              <a href="#" className="h-10 w-10 rounded-full bg-primary-800 flex items-center justify-center text-white hover:bg-accent-500 transition-colors">
                <Phone size={20} />
              </a>
              <a href="#" className="h-10 w-10 rounded-full bg-primary-800 flex items-center justify-center text-white hover:bg-accent-500 transition-colors">
                <Mail size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="font-serif font-semibold text-lg text-white mb-4">Akses Cepat</h4>
            <ul className="space-y-3">
              {['Beranda', 'Jadwal Sholat', 'Kajian & Agenda', 'Tentang Masjid', 'Artikel Islami'].map((item) => (
                <li key={item}>
                  <Link href="#" className="text-primary-100/80 hover:text-accent-400 text-sm transition-colors flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent-500" />
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Map */}
          <div className="space-y-4">
            <h4 className="font-serif font-semibold text-lg text-white mb-4">Lokasi Kami</h4>
            <ul className="space-y-3 mb-4">
              <li className="flex items-start gap-3 text-primary-100/80 text-sm">
                <MapPin size={20} className="shrink-0 text-accent-500 mt-0.5" />
                <span>Jl. Cisorah, RT 09 RW 01, Cipari, Kab. Cilacap, Jawa Tengah</span>
              </li>
              <li className="flex items-center gap-3 text-primary-100/80 text-sm">
                <Phone size={20} className="shrink-0 text-accent-500" />
                <span>+62 812-3456-7890</span>
              </li>
              <li className="flex items-center gap-3 text-primary-100/80 text-sm">
                <Mail size={20} className="shrink-0 text-accent-500" />
                <span>info@daruliqomahcipari.or.id</span>
              </li>
            </ul>

            {/* Google Maps Embed */}
            <div className="w-full h-32 rounded-xl overflow-hidden border border-primary-700/50 relative group mt-4">
              <iframe
                src="https://maps.google.com/maps?q=Masjid%20Darul%20Iqomah%20Cipari&t=&z=15&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
              <a
                href="https://maps.app.goo.gl/Yi468JheM5wPtHpS6"
                target="_blank"
                rel="noopener noreferrer"
                className="absolute inset-0 bg-primary-900/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-sm"
              >
                <span className="flex items-center gap-2 bg-accent-500 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
                  Buka di Maps <ExternalLink size={16} />
                </span>
              </a>
            </div>
          </div>

          {/* Donation Action */}
          <div className="space-y-4">
            <h4 className="font-serif font-semibold text-lg text-white mb-4">Dukung Dakwah</h4>
            <p className="text-primary-100/80 text-sm leading-relaxed">
              Salurkan infaq dan sedekah terbaik Anda untuk mendukung program kerja dan operasional Masjid Darul Iqomah.
            </p>
            <div className="p-4 rounded-lg bg-primary-800 border border-primary-700 mt-2">
              <p className="text-xs text-primary-100 mb-1">Rekening BSI (Bank Syariah Indonesia)</p>
              <p className="font-mono font-semibold text-white tracking-wider text-lg">7182 9384 10</p>
              <p className="text-xs text-primary-100 mt-1">a.n. DKM Masjid Darul Iqomah</p>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-primary-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-primary-100/60 text-xs text-center md:text-left">
            &copy; {currentYear} DKM Masjid Darul Iqomah Cipari. All rights reserved.
          </p>
          <div className="flex gap-4 text-xs text-primary-100/60">
            <a href="#" className="hover:text-white transition-colors">Kebijakan Privasi</a>
            <a href="#" className="hover:text-white transition-colors">Syarat & Ketentuan</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
