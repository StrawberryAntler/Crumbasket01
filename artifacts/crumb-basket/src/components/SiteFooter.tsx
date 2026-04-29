import { Link } from "wouter";
import { Instagram, Twitter, Mail } from "lucide-react";
import logoDark from "@assets/Outlook-easrp0ok_1777498328916.png";

export function SiteFooter() {
  return (
    <footer className="mt-auto px-6 py-8">
      <div className="max-w-6xl mx-auto border-t border-border pt-8 flex flex-col md:flex-row items-center justify-between gap-6">
        
        <div className="flex items-center gap-3 shrink-0">
          <Link href="/" className="hover:opacity-80 transition-opacity">
            <img src={logoDark} alt="The Crumb Basket" className="h-5 w-auto" />
          </Link>
          <span className="text-xs text-muted-foreground font-medium">The Crumb Basket</span>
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
