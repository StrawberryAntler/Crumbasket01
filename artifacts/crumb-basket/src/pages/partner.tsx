import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useCreateSubscription } from "@workspace/api-client-react";
import { Loader2, Sparkles, Check } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { Section } from "@/components/Section";
import { Reveal } from "@/components/Reveal";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
});

export default function Partner() {
  const createSubscription = useCreateSubscription();
  const [stripeError, setStripeError] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "" },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    setStripeError(false);
    createSubscription.mutate(
      { data: values },
      {
        onSuccess: (data) => {
          if (data.checkoutUrl) window.location.href = data.checkoutUrl;
        },
        onError: (error) => {
          if (error?.status === 503) setStripeError(true);
        },
      }
    );
  };

  return (
    <PageLayout>
      <Seo
        path="/partner"
        title="Become a Partner | The Crumb Basket Foundation"
        description="Partner with us for just $8 a month. Every crumb matters."
      />

      <Section className="pt-16 pb-24 px-6">
        <Container className="max-w-[1000px]">

          {/* QR landing — who we are */}
          <Reveal>
            <div className="text-center mb-14">
              {/* Logo mark */}
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-[20px] bg-[#294152] mb-5">
                <span className="text-white text-[28px] font-black leading-none tracking-tight">CB</span>
              </div>
              <h1 className="text-[13px] font-bold uppercase tracking-widest text-muted-foreground mb-2">
                The Crumb Basket Foundation
              </h1>
              <p className="text-[36px] md:text-[48px] font-black tracking-[-0.03em] text-primary leading-tight mb-5">
                Partner with us.
              </p>
              <p className="text-[17px] text-muted-foreground max-w-lg mx-auto leading-relaxed">
                We gather small monthly gifts — just $8 — and pool them into meaningful grants for Gospel-centered ministries. Small crumbs. Real impact.
              </p>
            </div>
          </Reveal>

          {/* What we do — 3 pillars */}
          <Reveal delay={0.08}>
            <div className="grid sm:grid-cols-3 gap-4 mb-14">
              {[
                { label: "Who We Are", body: "A Christian non-profit founded on John 6:12 — gathering the crumbs so nothing is wasted." },
                { label: "What We Do", body: "We pool $8/month gifts from partners and deploy them as grants to Gospel-centered work." },
                { label: "Why $8?", body: "A crumb by itself is small. Gathered together, it becomes a loaf. Your $8 multiplies." },
              ].map((item) => (
                <div key={item.label} className="bg-white/60 rounded-[20px] border border-border p-5">
                  <p className="text-[12px] font-bold uppercase tracking-widest text-muted-foreground mb-2">{item.label}</p>
                  <p className="text-[14px] text-primary leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <div className="flex flex-col md:flex-row gap-12 items-start justify-center">

            {/* Form Card */}
            <Reveal className="w-full max-w-[440px] bg-white rounded-[24px] border border-border shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-8">
              {stripeError ? (
                <div className="text-center py-6">
                  <div className="w-12 h-12 bg-[#E8EEF2] text-[#294152] rounded-full flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <h3 className="text-[20px] font-bold text-primary mb-2">We're getting ready!</h3>
                  <p className="text-[15px] text-muted-foreground mb-6">
                    Our secure giving platform is currently being set up. Please check back soon.
                  </p>
                  <Button asChild className="rounded-[14px] px-6 h-[44px] text-[15px] font-semibold bg-black/5 text-primary hover:bg-black/10 shadow-none w-full">
                    <Link href="/contact">Contact Us</Link>
                  </Button>
                </div>
              ) : (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                    <div className="text-center mb-6">
                      <div className="text-[13px] font-bold text-muted-foreground uppercase tracking-wider mb-1">Monthly Gift</div>
                      <div className="text-[48px] font-black text-primary leading-none">$8</div>
                      <div className="text-[13px] text-muted-foreground mt-1">per month · cancel anytime</div>
                    </div>

                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <Label className="text-[13px] font-bold text-primary">Full Name</Label>
                          <FormControl>
                            <Input placeholder="Jane Doe" className="h-[44px] bg-white border-border rounded-[12px] px-4 focus-visible:ring-1 focus-visible:ring-primary shadow-none text-[15px]" {...field} />
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <Label className="text-[13px] font-bold text-primary">Email Address</Label>
                          <FormControl>
                            <Input placeholder="jane@example.com" type="email" className="h-[44px] bg-white border-border rounded-[12px] px-4 focus-visible:ring-1 focus-visible:ring-primary shadow-none text-[15px]" {...field} />
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />

                    {createSubscription.isError && !stripeError && (
                      <div className="text-red-500 text-sm font-medium text-center">
                        Something went wrong. Please try again.
                      </div>
                    )}

                    <div className="pt-2">
                      <Button
                        type="submit"
                        className="w-full h-[48px] rounded-[14px] text-[16px] font-semibold bg-primary text-primary-foreground hover:opacity-90 hover:bg-primary shadow-none transition-all duration-200 active:scale-[0.98]"
                        disabled={createSubscription.isPending}
                      >
                        {createSubscription.isPending ? (
                          <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing...</>
                        ) : (
                          "Continue to Payment"
                        )}
                      </Button>
                      <p className="text-center text-[12px] text-muted-foreground mt-4 font-medium">
                        Secure payment via Stripe. Cancel anytime.
                      </p>
                    </div>
                  </form>
                </Form>
              )}
            </Reveal>

            {/* Benefits */}
            <div className="w-full max-w-[360px] pt-4">
              <Reveal>
                <h3 className="text-[20px] font-bold text-primary mb-6">What your $8 does</h3>
              </Reveal>

              <div className="space-y-6">
                {[
                  {
                    title: "Direct Ministry Support",
                    body: "Your gift is pooled with others to fund substantial grants for church planting, community outreach, and Gospel initiatives.",
                  },
                  {
                    title: "Event Funding",
                    body: "We host worship nights and community gatherings designed to connect believers and cast vision for the kingdom.",
                  },
                  {
                    title: "Sustainable Growth",
                    body: 'Recurring giving allows us to plan consistently and say "yes" to strategic opportunities when they arise.',
                  },
                ].map((b, i) => (
                  <Reveal key={b.title} delay={0.1 + i * 0.08}>
                    <div className="flex gap-4">
                      <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3.5 h-3.5 text-primary" />
                      </div>
                      <div>
                        <h4 className="text-[15px] font-bold text-primary mb-1">{b.title}</h4>
                        <p className="text-[14px] text-muted-foreground leading-relaxed">{b.body}</p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>

              <Reveal delay={0.4}>
                <div className="mt-8 pt-8 border-t border-border">
                  <p className="text-[13px] text-muted-foreground leading-relaxed">
                    Questions before giving?{" "}
                    <Link href="/contact" className="font-semibold text-primary hover:opacity-80 transition-opacity">
                      Contact us
                    </Link>{" "}
                    or learn more{" "}
                    <Link href="/about" className="font-semibold text-primary hover:opacity-80 transition-opacity">
                      about the foundation
                    </Link>.
                  </p>
                </div>
              </Reveal>
            </div>

          </div>
        </Container>
      </Section>
    </PageLayout>
  );
}
