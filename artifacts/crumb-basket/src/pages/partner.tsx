import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { Seo } from "@/components/Seo";
import { Section } from "@/components/Section";
import { Reveal } from "@/components/Reveal";

export default function Partner() {
  return (
    <PageLayout>
      <Seo
        path="/partner"
        title="Give $8/Month | The Crumb Basket Foundation"
        description="Become a monthly partner for just $8. Your gift joins others to fund Gospel-centered ministry projects. Small crumbs. Real impact. Cancel anytime."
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

              <div className="flex justify-center">
                <stripe-buy-button
                  buy-button-id="buy_btn_1TWkcZJqUG6SvSphulOgfLaf"
                  publishable-key="pk_live_51TVtQjJqUG6SvSphe27D9zeWrNdB8sQZAjs9KJQ5ZfzsMdxSmS2VMhQcdkA3oTu9iC6wGpiH7xHWh1DAf6h3ftxP00WxSZKmSq"
                />
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>
    </PageLayout>
  );
}
