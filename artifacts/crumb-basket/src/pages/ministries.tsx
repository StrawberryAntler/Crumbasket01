import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { Seo } from "@/components/Seo";
import { Section } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

const CATEGORIES = [
  {
    label: "Church Planting",
    description: "Funding new Gospel-centered congregations in underserved communities.",
    color: "bg-[#FFE8E8]",
    text: "text-[#F472B6]",
  },
  {
    label: "Community Outreach",
    description: "Supporting ministries that serve their neighborhoods through practical and spiritual care.",
    color: "bg-[#E8EEF2]",
    text: "text-[#294152]",
  },
  {
    label: "Evangelism",
    description: "Resourcing initiatives that carry the Gospel message to unreached people.",
    color: "bg-[#E8F0FF]",
    text: "text-[#60A5FA]",
  },
  {
    label: "Discipleship",
    description: "Funding programs that help believers grow in faith and equip the next generation.",
    color: "bg-[#FFF8E8]",
    text: "text-[#D8A24A]",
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
                Every dollar gathered is deployed into Gospel-centered work. Here are the kinds of ministries your $8/month helps fund.
              </p>
            </Reveal>
          </div>

          <div className="grid sm:grid-cols-2 gap-6 mb-16">
            {CATEGORIES.map((cat, i) => (
              <Reveal key={cat.label} delay={0.1 + i * 0.07}>
                <div className="bg-white/60 rounded-[24px] border border-border p-7">
                  <div className="inline-flex items-center rounded-full border border-border px-3 py-1 mb-4">
                    <span className="text-[12px] font-bold uppercase tracking-wider text-muted-foreground">{cat.label}</span>
                  </div>
                  <p className="text-[15px] text-muted-foreground leading-relaxed">{cat.description}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.3}>
            <div className="bg-white/60 rounded-[24px] border border-border p-8">
              <h2 className="text-[22px] font-bold text-primary mb-3">Are you a ministry?</h2>
              <p className="text-[15px] text-muted-foreground leading-relaxed mb-6">
                If you lead a Gospel-centered ministry and are seeking grant support, we'd love to hear from you. Use our contact form and select "Ministry Support Request" as your subject.
              </p>
              <Button asChild className="rounded-[14px] px-6 h-[44px] text-[15px] font-semibold bg-primary text-primary-foreground hover:opacity-90 hover:bg-primary shadow-none">
                <Link href="/contact">Request Support</Link>
              </Button>
            </div>
          </Reveal>

          <Reveal delay={0.35}>
            <p className="text-center text-[14px] text-muted-foreground mt-10">
              Specific grant recipients will be published here as partnerships are established.
            </p>
          </Reveal>
        </Container>
      </Section>
    </PageLayout>
  );
}
