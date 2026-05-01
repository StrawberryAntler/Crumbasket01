import { Link } from "wouter";
import { Instagram, Twitter, Mail } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-auto px-6 py-8">
      <div className="max-w-6xl mx-auto border-t border-border pt-8 flex flex-col md:flex-row items-center justify-between gap-6">
        
        <div className="flex items-center gap-3 shrink-0">
          <Link href="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity">
            <img src="/logo.png" alt="Crumb Basket Foundation" className="w-8 h-8 rounded-lg" />
            <span className="text-xs text-muted-foreground font-medium">The Crumb Basket</span>
          </Link>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-6">
          <Link href="/events" className="text-sm text-muted-foreground hover:text-primary transition-colors">Discover</Link>
          <Link href="/partner" className="text-sm text-muted-foreground hover:text-primary transition-colors">Partner</Link>
          <Link href="/contact" className="text-sm text-muted-foreground hover:text-primary transition-colors">Contact</Link>
        </nav>

        <div className="flex items-center gap-4 shrink-0">
          <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
            <Instagram className="w-4 h-4" />
          </a>
          <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
            <Twitter className="w-4 h-4" />
          </a>
          <a href="mailto:hello@thecrumbbasket.org" className="text-muted-foreground hover:text-primary transition-colors">
            <Mail className="w-4 h-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
