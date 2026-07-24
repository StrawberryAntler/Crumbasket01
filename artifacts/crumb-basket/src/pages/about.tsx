import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { Seo } from "@/components/Seo";
import { Section } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function About() {
  return (
    <PageLayout>
      <Seo
        path="/about"
        title="About Us | The Crumb Basket Foundation"
        description="The Crumb Basket Foundation is a Christian non-profit rooted in John 6:12. We gather small monthly gifts of $8 and pool them into meaningful grants for Gospel-centered ministries across the country."
      />

      <Section className="pt-20 pb-24 px-6">
        <Container className="max-w-[800px]">
          <Reveal>
            <p className="text-[13px] font-bold uppercase tracking-widest text-muted-foreground mb-4">Our Story</p>
            <h1 className="text-[40px] md:text-[56px] font-black tracking-[-0.03em] text-primary leading-tight mb-6">
              Nothing wasted.<br />Everything purposed.
            </h1>
          </Reveal>

          <Reveal delay={0.08}>
            <p className="text-[17px] text-muted-foreground leading-relaxed mb-8">
              The Crumb Basket Foundation was born from a single verse: <em>"Gather the pieces that are left over. Let nothing be wasted."</em> — John 6:12
            </p>
          </Reveal>

          <div className="space-y-8 mb-16">
            {[
              {
                heading: "The Vision",
                body: "We believe that small, faithful gifts — gathered together — can fund extraordinary Gospel work. Most people assume they need to give big to make a difference. We believe in the power of the crumb: $8 a month, faithfully committed, multiplied across a community of partners.",
              },
              {
                heading: "The Mission",
                body: "The Crumb Basket Foundation pools recurring monthly gifts into a central fund, then deploys that fund as meaningful grants to Gospel-centered ministries, church plants, and community outreach initiatives. We treat every dollar with reverence, because every crumb matters.",
              },
              {
                heading: "Why $8?",
                body: "Eight dollars is roughly the price of a coffee and a muffin. It's the kind of amount that disappears without notice — unless it's gathered with intention. When hundreds of partners give $8 a month, it becomes thousands of dollars of sustained ministry support. The crumb becomes a loaf.",
              },
              {
                heading: "Who We Are",
                body: "We are a small, lean team of believers committed to faithful stewardship and Gospel impact. We are a 501(c)(3) non-profit organization. Every administrative decision we make is filtered through one question: does this serve the ministry, or does it serve us?",
              },
            ].map((section, i) => (
              <Reveal key={section.heading} delay={0.1 + i * 0.07}>
                <div className="border-l-2 border-[#294152]/20 pl-6">
                  <h2 className="text-[19px] font-extrabold text-primary mb-2">{section.heading}</h2>
                  <p className="text-[15px] text-muted-foreground leading-relaxed">{section.body}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.3}>
            <div className="bg-white/60 rounded-[24px] border border-border p-8 text-center">
              <p className="text-[18px] font-medium text-primary mb-6">
                "Gather the pieces that are left over. Let nothing be wasted."
              </p>
              <p className="text-[13px] font-bold text-muted-foreground uppercase tracking-widest mb-8">John 6:12</p>
              <Button asChild className="rounded-[14px] px-6 h-[44px] text-[15px] font-semibold bg-primary text-primary-foreground hover:opacity-90 hover:bg-primary shadow-none">
                <a href="https://donate.stripe.com/28EcN63ohbDL6gB6xQ24001" target="_blank" rel="noopener noreferrer">Become a Partner — $8/mo</a>
              </Button>
            </div>
          </Reveal>
        </Container>
      </Section>
    </PageLayout>
  );
}
