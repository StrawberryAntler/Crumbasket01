import { Link, useLocation } from "wouter";
import logoLight from "@assets/Main_PNG_1777498328915.png";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

export function SiteHeader() {
  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full px-6 py-3 h-[56px] flex items-center justify-between transition-all duration-300",
        scrolled
          ? "bg-white/70 backdrop-blur-xl border-b border-black/[0.04]"
          : "bg-transparent border-b border-transparent"
      )}
    >
      <div className="flex items-center gap-2">
        <Link href="/" className="flex items-center gap-2 group transition-opacity">
          <img
            src={logoLight}
            alt="The Crumb Basket Foundation"
            className="h-6 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
          />
          <span className="font-semibold text-sm tracking-tight text-primary">Crumb Basket</span>
          <Sparkles
            className="w-3 h-3 text-[#C084FC] ml-0.5 animate-[pulse_2.5s_ease-in-out_infinite]"
            aria-hidden="true"
          />
        </Link>
      </div>

      <div className="flex items-center gap-1 sm:gap-3">
        <nav className="hidden sm:flex items-center gap-1">
          <Link
            href="/events"
            className={cn(
              "text-[13px] font-medium transition-all duration-200 px-3 py-1.5 rounded-lg hover:bg-black/[0.04]",
              location.startsWith("/events") ? "text-primary" : "text-muted-foreground hover:text-primary"
            )}
          >
            Discover
          </Link>
          <Link
            href="/contact"
            className={cn(
              "text-[13px] font-medium transition-all duration-200 px-3 py-1.5 rounded-lg hover:bg-black/[0.04]",
              location === "/contact" ? "text-primary" : "text-muted-foreground hover:text-primary"
            )}
          >
            Contact
          </Link>
        </nav>
        <Button
          asChild
          className="rounded-[12px] px-4 py-1 h-8 text-xs font-semibold bg-primary text-primary-foreground hover:opacity-90 hover:bg-primary shadow-none transition-all duration-200 active:scale-[0.97]"
        >
          <Link href="/partner">Give $8/mo</Link>
        </Button>
      </div>
    </header>
  );
}
