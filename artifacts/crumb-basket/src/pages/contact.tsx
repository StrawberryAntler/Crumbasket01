import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { Seo } from "@/components/Seo";
import { Section } from "@/components/Section";
import { Reveal } from "@/components/Reveal";

export default function Contact() {
  return (
    <PageLayout>
      <Seo
        path="/contact"
        title="Contact Us | The Crumb Basket Foundation"
        description="Get in touch with The Crumb Basket Foundation. Whether you have a general question, want to learn about partnering, or represent a ministry seeking grant support — we'd love to hear from you."
      />

      <Section className="pt-20 pb-24 px-6">
        <Container className="max-w-[640px]">
          <div className="text-center mb-10">
            <Reveal>
              <h1 className="text-[40px] md:text-[56px] font-black tracking-[-0.03em] text-primary leading-tight mb-4">
                Get in touch.
              </h1>
            </Reveal>
            <Reveal delay={0.07}>
              <p className="text-[17px] text-muted-foreground max-w-xl mx-auto">
                Whether you're a partner with questions, a ministry seeking support, or someone interested in volunteering — we'd love to hear from you.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.12}>
            <div className="overflow-hidden" style={{ height: 500 }}>
              <iframe
                src="https://tomorrowatetoday.com/form/contact-us-npbwd0/embed"
                width="100%"
                height={680}
                frameBorder={0}
                title="Contact form"
                className="w-full"
                style={{ marginTop: -200 }}
              />
            </div>
          </Reveal>
        </Container>
      </Section>
    </PageLayout>
  );
}
