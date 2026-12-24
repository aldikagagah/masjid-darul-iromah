"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { useTheme } from "@/components/theme/ThemeProvider";

const navLinks = [
  { name: "Beranda", href: "#top" },
  { name: "Jadwal", href: "#prayer-times" },
  { name: "Kajian", href: "#events" },
  { name: "Kas", href: "#kas" },
  { name: "Tentang", href: "#about" },
  { name: "Artikel", href: "#articles" },
  { name: "Galeri", href: "#gallery" },
];

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [isScrolled, setIsScrolled] = useState(pathname !== "/");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(pathname !== "/" || window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  const handleSmoothScroll = (e: React.MouseEvent<HTMLElement>, href: string) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);

    if (href === "#top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const targetId = href.replace(/.*\#/, "");
    const elem = document.getElementById(targetId);

    if (elem) {
      elem.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-500 ease-in-out border-b border-transparent",
        {
          "border-gray-100 bg-white/95 py-3 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-[#0b1512]/95": isScrolled,
          "bg-transparent py-5": !isScrolled,
        }
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link href="#top" onClick={(e) => handleSmoothScroll(e, "#top")} className="flex items-center gap-3 group">
            <div className={cn(
              "flex h-10 w-10 items-center justify-center rounded-full font-serif text-xl font-bold shadow-md transition-all duration-300 group-hover:scale-105",
              isScrolled ? "bg-primary-800 text-white" : "bg-white text-primary-900"
            )}>
              DI
            </div>
            <div>
              <p className={cn(
                "font-serif text-lg font-bold leading-tight transition-colors duration-300",
                isScrolled ? "text-primary-900 dark:text-white" : "text-white drop-shadow-md"
              )}>
                Masjid Darul Iqomah
              </p>
              <p className={cn(
                "text-xs font-medium tracking-wide transition-colors duration-300",
                isScrolled ? "text-secondary-900 dark:text-primary-100" : "text-primary-100 drop-shadow"
              )}>
                Cipari, Cilacap
              </p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="ml-4 hidden items-center gap-5 border-l border-white/20 pl-8 lg:flex">
            <ul className="flex items-center gap-6">
              {navLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    onClick={(e) => handleSmoothScroll(e, link.href)}
                    className={cn(
                      "text-sm font-semibold transition-all duration-300 relative after:absolute after:-bottom-1.5 after:left-0 after:h-0.5 after:w-0 after:transition-all hover:after:w-full",
                      isScrolled
                        ? "text-gray-700 hover:text-primary-800 after:bg-primary-600 dark:text-gray-200 dark:hover:text-accent-400"
                        : "text-white/90 hover:text-white after:bg-accent-400 drop-shadow-sm"
                    )}
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={toggleTheme}
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-full border transition-colors",
                isScrolled
                  ? "border-gray-200 text-gray-700 hover:bg-gray-100 dark:border-white/15 dark:text-white dark:hover:bg-white/10"
                  : "border-white/20 text-white hover:bg-white/10"
              )}
              aria-label={theme === "dark" ? "Gunakan mode terang" : "Gunakan mode gelap"}
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <Button
                size="sm"
                variant={isScrolled ? "primary" : "secondary"}
                className={cn(
                  "hidden lg:inline-flex shadow-lg hover:-translate-y-0.5 transition-transform",
                  !isScrolled && "bg-white text-primary-900 hover:bg-gray-50 hover:text-primary-800 border-none"
                )}
                onClick={(e) => handleSmoothScroll(e, "#kas")}
            >
              Info Kas Masjid
            </Button>
          </nav>

          {/* Mobile Menu Toggle */}
          <button
            className={cn(
              "p-2 transition-colors lg:hidden",
              isScrolled ? "text-gray-700 hover:text-primary-800" : "text-white"
            )}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <div
        id="mobile-navigation"
        className={cn(
          "absolute top-full left-0 w-full origin-top border-b border-gray-100 bg-white/95 shadow-2xl backdrop-blur-xl transition-all duration-300 ease-in-out dark:border-white/10 dark:bg-[#0b1512]/95 lg:hidden",
          {
            "opacity-100 scale-y-100 translate-y-0": isMobileMenuOpen,
            "opacity-0 scale-y-0 -translate-y-4 pointer-events-none": !isMobileMenuOpen,
          }
        )}
      >
        <div className="px-4 pt-2 pb-6 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={(e) => handleSmoothScroll(e, link.href)}
              className="block px-4 py-3 rounded-lg text-base font-medium text-gray-800 hover:bg-primary-50 hover:text-primary-800 transition-colors dark:text-gray-100 dark:hover:bg-white/10 dark:hover:text-accent-400"
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-4 px-4">
            <Button className="w-full shadow-md" onClick={(e) => handleSmoothScroll(e, "#kas")}>Info Kas Masjid</Button>
          </div>
          <div className="px-4 pt-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-200 py-3 text-sm font-semibold text-gray-700 dark:border-white/15 dark:text-white"
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
              {theme === "dark" ? "Mode terang" : "Mode gelap"}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
