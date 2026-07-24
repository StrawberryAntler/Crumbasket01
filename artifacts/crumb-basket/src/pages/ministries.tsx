import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { Seo } from "@/components/Seo";
import { Section } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

const MINISTRIES = [
  {
    name: "Discover Jesus Initiative",
    contact: { type: "url", value: "https://www.discoverjesus.org", label: "discoverjesus.org" },
  },
  {
    name: "Jeepin' For Jesus",
    contact: { type: "url", value: "https://www.jeepinforjesus.com", label: "jeepinforjesus.com" },
  },
  {
    name: "Shipman Disaster Relief",
    contact: { type: "phone", value: "tel:8128816330", label: "812-881-6330" },
  },
];

export default function Ministries() {
  return (
    <PageLayout>
      <Seo
        path="/ministries"
        title="Ministries We Support | The Crumb Basket Foundation"
        description="Discover the Gospel-centered ministries funded by The Crumb Basket Foundation. Your $8/month gift is pooled with others to provide real, lasting support for Christian ministry work."
      />

      <Section className="pt-20 pb-24 px-6">
        <Container className="max-w-[800px]">
          <div className="text-center mb-16">
            <Reveal>
              <p className="text-[13px] font-bold uppercase tracking-widest text-muted-foreground mb-4">Where the Crumbs Go</p>
              <h1 className="text-[40px] md:text-[56px] font-black tracking-[-0.03em] text-primary leading-tight mb-4">
                Ministries We Support
              </h1>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="text-[17px] text-muted-foreground max-w-xl mx-auto">
                Every dollar gathered is deployed into Gospel-centered work. Here are the ministries your $8/month helps fund.
              </p>
            </Reveal>
          </div>

          <div className="flex flex-col gap-4 mb-16">
            {MINISTRIES.map((ministry, i) => (
              <Reveal key={ministry.name} delay={0.1 + i * 0.07}>
                <div className="bg-white/70 rounded-[20px] border border-border shadow-[0_1px_2px_rgba(0,0,0,0.04)] px-7 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <h3 className="text-[17px] font-bold text-primary">{ministry.name}</h3>
                  <a
                    href={ministry.contact.value}
                    target={ministry.contact.type === "url" ? "_blank" : undefined}
                    rel={ministry.contact.type === "url" ? "noopener noreferrer" : undefined}
                    className="text-[14px] font-medium text-muted-foreground hover:text-primary transition-colors shrink-0"
                  >
                    {ministry.contact.label}
                  </a>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.3}>
            <div className="bg-white/60 rounded-[24px] border border-border p-8">
              <h2 className="text-[22px] font-extrabold text-primary mb-3">Are you a ministry?</h2>
              <p className="text-[15px] text-muted-foreground leading-relaxed mb-6">
                If you lead a Gospel-centered ministry and are seeking grant support, we'd love to hear from you. Use our contact form and select "Ministry Support Request" as your subject.
              </p>
              <Button asChild className="rounded-[14px] px-6 h-[44px] text-[15px] font-semibold bg-primary text-primary-foreground hover:opacity-90 hover:bg-primary shadow-none">
                <Link href="/contact">Request Support</Link>
              </Button>
            </div>
          </Reveal>
        </Container>
      </Section>
    </PageLayout>
  );
}
