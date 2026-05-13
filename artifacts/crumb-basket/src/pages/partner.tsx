import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/Section";
import { Reveal } from "@/components/Reveal";

const DONATE_URL = "https://donate.stripe.com/28EcN63ohbDL6gB6xQ24001";

export default function Partner() {
  return (
    <PageLayout>
      <Seo
        path="/partner"
        title="Donate | The Crumb Basket Foundation"
        description="Partner with us for just $8 a month. Every crumb matters."
      />

      <Section className="pt-16 pb-24 px-6">
        <Container className="max-w-[480px]">
          <Reveal>
            <div className="text-center mb-10">
              <h1 className="text-[13px] font-bold uppercase tracking-widest text-muted-foreground mb-3">
                The Crumb Basket Foundation
              </h1>
              <p className="text-[38px] md:text-[48px] font-black tracking-[-0.03em] text-primary leading-tight mb-4">
                Partner with us.
              </p>
              <p className="text-[17px] text-muted-foreground max-w-md mx-auto leading-relaxed">
                We gather small monthly gifts — just $8 — and pool them into meaningful grants for Gospel-centered ministries. Small crumbs. Real impact.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="bg-white rounded-[24px] border border-border shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-8 text-center">
              <div className="text-[13px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Monthly Gift</div>
              <div className="text-[56px] font-black text-primary leading-none mb-1">$8</div>
              <div className="text-[13px] text-muted-foreground mb-8">per month · cancel anytime</div>

              <Button
                asChild
                className="w-full h-[52px] rounded-[14px] text-[17px] font-semibold bg-primary text-primary-foreground hover:opacity-90 hover:bg-primary shadow-none transition-all duration-200 active:scale-[0.98]"
              >
                <a href={DONATE_URL} target="_blank" rel="noopener noreferrer">
                  Donate
                </a>
              </Button>

              <p className="text-center text-[12px] text-muted-foreground mt-4 font-medium">
                Secure payment via Stripe. Cancel anytime.
              </p>
            </div>
          </Reveal>
        </Container>
      </Section>
    </PageLayout>
  );
}
