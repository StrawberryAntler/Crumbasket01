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
        description="Partner with us for just $8 a month."
      />

      <section className="pt-20 pb-24 px-6">
        <Container className="max-w-[1000px]">
          <div className="text-center mb-16">
            <h1 className="text-[40px] md:text-[56px] font-black tracking-[-0.03em] text-primary leading-tight mb-4">
              Partner with us.
            </h1>
            <p className="text-[17px] text-muted-foreground max-w-xl mx-auto">
              Join a community committed to gathering the pieces so nothing is lost. 100% of the gathered funds go directly to Gospel-centered projects.
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-12 items-start justify-center">
            
            {/* Form Card */}
            <div className="w-full max-w-[440px] bg-white rounded-[24px] border border-border shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-8">
              {stripeError ? (
                <div className="text-center py-6">
                  <div className="w-12 h-12 bg-[#F5E8FF] text-[#C084FC] rounded-full flex items-center justify-center mx-auto mb-4">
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
            </div>

            {/* Benefits */}
            <div className="w-full max-w-[360px] pt-4">
              <h3 className="text-[20px] font-bold text-primary mb-6">What your $8 does</h3>
              
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-[15px] font-bold text-primary mb-1">Direct Ministry Support</h4>
                    <p className="text-[14px] text-muted-foreground leading-relaxed">
                      Your gift is pooled with others to fund substantial grants for church planting, community outreach, and Gospel initiatives.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-[15px] font-bold text-primary mb-1">Event Funding</h4>
                    <p className="text-[14px] text-muted-foreground leading-relaxed">
                      We host worship nights and community gatherings designed to connect believers and cast vision for the kingdom.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-[15px] font-bold text-primary mb-1">Sustainable Growth</h4>
                    <p className="text-[14px] text-muted-foreground leading-relaxed">
                      Recurring giving allows us to plan consistently and say "yes" to strategic opportunities when they arise.
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </Container>
      </section>
    </PageLayout>
  );
}
