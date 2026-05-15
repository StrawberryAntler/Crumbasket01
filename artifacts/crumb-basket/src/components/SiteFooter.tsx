import { Link } from "wouter";
import { Mail } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-auto px-6 py-8">
      <div className="max-w-6xl mx-auto border-t border-border pt-8 flex flex-col md:flex-row items-center justify-between gap-6">

        <div className="flex items-center gap-3 shrink-0">
          <Link href="/" className="hover:opacity-80 transition-opacity">
            <span className="text-xs text-muted-foreground font-medium">The Crumb Basket Foundation</span>
          </Link>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-6">
          <Link href="/about" className="text-sm text-muted-foreground hover:text-primary transition-colors">About</Link>
          <Link href="/board" className="text-sm text-muted-foreground hover:text-primary transition-colors">Board</Link>
          <Link href="/ministries" className="text-sm text-muted-foreground hover:text-primary transition-colors">Ministries</Link>
          <Link href="/events" className="text-sm text-muted-foreground hover:text-primary transition-colors">Events</Link>
          <Link href="/partner" className="text-sm text-muted-foreground hover:text-primary transition-colors">Partner</Link>
          <Link href="/contact" className="text-sm text-muted-foreground hover:text-primary transition-colors">Contact</Link>
          <Link href="/contact" className="text-sm font-semibold text-primary hover:opacity-75 transition-opacity">Join our FREE Newsletter</Link>
        </nav>


      </div>
      <div className="max-w-6xl mx-auto pt-4 text-center">
        <p className="text-[11px] text-muted-foreground">
          Site by{" "}
          <a
            href="https://tomorrowatetoday.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors"
          >
            Tomorrow ate Today
          </a>
        </p>
      </div>
    </footer>
  );
}
