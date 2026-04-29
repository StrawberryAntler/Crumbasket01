import { Link, useLocation } from "wouter";
import logoLight from "@assets/Main_PNG_1777498328915.png";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { Sparkles } from "lucide-react";

export function SiteHeader() {
  const [location] = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full bg-transparent px-6 py-3 h-[52px] flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <img src={logoLight} alt="The Crumb Basket Foundation" className="h-6 w-auto object-contain" />
          <span className="font-semibold text-sm tracking-tight text-primary">Crumb Basket</span>
          <Sparkles className="w-3 h-3 text-muted-foreground/50 ml-1" />
        </Link>
      </div>

      <div className="flex items-center gap-4">
        <nav className="hidden sm:flex items-center gap-4">
          <Link
            href="/events"
            className={cn(
              "text-sm font-medium transition-colors hover:text-primary",
              location.startsWith("/events") ? "text-primary" : "text-muted-foreground"
            )}
          >
            Discover
          </Link>
          <Link
            href="/contact"
            className={cn(
              "text-sm font-medium transition-colors hover:text-primary",
              location === "/contact" ? "text-primary" : "text-muted-foreground"
            )}
          >
            Contact
          </Link>
        </nav>
        <Button asChild className="rounded-[14px] px-4 py-1 h-8 text-xs font-semibold bg-primary text-primary-foreground hover:opacity-90 hover:bg-primary shadow-none">
          <Link href="/partner">Give $8/mo</Link>
        </Button>
      </div>
    </header>
  );
}
