import { Link } from "wouter";
import { Container } from "./Container";
import logoDark from "@assets/Outlook-easrp0ok_1777498328916.png";

export function SiteFooter() {
  return (
    <footer className="bg-primary text-primary-foreground py-16 mt-auto">
      <Container>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-2 flex flex-col gap-6">
            <Link href="/" className="inline-block transition-opacity hover:opacity-80">
              <img src={logoDark} alt="The Crumb Basket Foundation" className="h-14 w-auto" />
            </Link>
            <p className="text-primary-foreground/80 max-w-sm leading-relaxed">
              Gathering small gifts to support Gospel ministry projects. Founded on the belief that nothing should be lost, but gathered for the work.
            </p>
            <blockquote className="font-serif italic text-secondary text-lg border-l-2 border-secondary/30 pl-4 py-1">
              "Gather the pieces that are left over. Let nothing be wasted." <br/>
              <span className="text-sm text-primary-foreground/60 not-italic mt-2 inline-block">— John 6:12</span>
            </blockquote>
          </div>

          <div className="flex flex-col gap-4">
            <h3 className="font-bold text-lg">Links</h3>
            <nav className="flex flex-col gap-3">
              <Link href="/" className="text-primary-foreground/80 hover:text-secondary transition-colors w-fit">Home</Link>
              <Link href="/events" className="text-primary-foreground/80 hover:text-secondary transition-colors w-fit">Events</Link>
              <Link href="/partner" className="text-primary-foreground/80 hover:text-secondary transition-colors w-fit">Become a Partner</Link>
              <Link href="/contact" className="text-primary-foreground/80 hover:text-secondary transition-colors w-fit">Contact</Link>
            </nav>
          </div>

          <div className="flex flex-col gap-4">
            <h3 className="font-bold text-lg">Contact</h3>
            <p className="text-primary-foreground/80">
              Reach out to us with any questions about partnering or events.
            </p>
            <a href="mailto:hello@thecrumbbasket.org" className="text-secondary hover:text-secondary/80 font-medium transition-colors w-fit">
              hello@thecrumbbasket.org
            </a>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-primary-foreground/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-primary-foreground/60">
          <p>© {new Date().getFullYear()} The Crumb Basket Foundation. All rights reserved.</p>
          <p>A registered 501(c)(3) non-profit organization.</p>
        </div>
      </Container>
    </footer>
  );
}
