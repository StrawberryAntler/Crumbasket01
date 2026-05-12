import { Link, useLocation } from "wouter";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import logoMark from "@assets/crumbbasket_transparent_1778551691076.png";

const NAV_LINKS = [
  { label: "About", href: "/about" },
  { label: "Board", href: "/board" },
  { label: "Ministries", href: "/ministries" },
  { label: "Get Support", href: "/contact" },
  { label: "Events", href: "/events" },
];

export function SiteHeader() {
  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 w-full px-6 py-3 h-[56px] flex items-center justify-between transition-all duration-300",
          scrolled || menuOpen
            ? "bg-white/90 backdrop-blur-xl border-b border-black/[0.06]"
            : "bg-transparent border-b border-transparent"
        )}
      >
        <div className="flex items-center gap-2">
          <Link href="/" className="group transition-opacity">
            <div className="rounded-[20px] overflow-hidden px-3 py-2">
              <img src={logoMark} alt="Crumb Basket" className="h-11 w-auto block" style={{ filter: "brightness(0.82) saturate(1.25)" }} />
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? location === "/"
                  : location.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "text-[13px] font-medium transition-all duration-200 px-3 py-1.5 rounded-lg hover:bg-black/[0.04]",
                    active ? "text-primary" : "text-muted-foreground hover:text-primary"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <Button
            asChild
            className="rounded-[12px] px-4 py-1 h-8 text-xs font-semibold bg-primary text-primary-foreground hover:opacity-90 hover:bg-primary shadow-none transition-all duration-200 active:scale-[0.97]"
          >
            <Link href="/partner">Give $8/mo</Link>
          </Button>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="lg:hidden ml-1 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-black/[0.05] transition-colors text-primary"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>
      {/* Mobile menu drawer */}
      {menuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[56px] z-40 bg-white/95 backdrop-blur-xl border-b border-black/[0.06] shadow-lg">
          <nav className="flex flex-col px-6 py-4 gap-1">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? location === "/"
                  : location.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "text-[15px] font-medium px-3 py-2.5 rounded-xl transition-colors",
                    active
                      ? "text-primary bg-black/[0.04]"
                      : "text-muted-foreground hover:text-primary hover:bg-black/[0.03]"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </>
  );
}
