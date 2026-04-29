import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { SectionHeading } from "@/components/SectionHeading";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useCreateSubscription } from "@workspace/api-client-react";
import { HeartHandshake, CheckCircle2, ArrowRight, Loader2, AlertCircle } from "lucide-react";
import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
    defaultValues: {
      name: "",
      email: "",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    setStripeError(false);
    createSubscription.mutate(
      { data: values },
      {
        onSuccess: (data) => {
          if (data.checkoutUrl) {
            window.location.href = data.checkoutUrl;
          }
        },
        onError: (error) => {
          if (error?.status === 503) {
            setStripeError(true);
          }
        },
      }
    );
  };

  return (
    <PageLayout>
      <Seo 
        path="/partner"
        title="Become a Partner | The Crumb Basket Foundation"
        description="Partner with us for just $8 a month. Less than a drive-thru lunch can fund extraordinary Gospel ministry."
      />

      <section className="pt-24 pb-20 bg-background overflow-hidden relative">
        {/* Background blobs */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-secondary/5 rounded-l-full blur-3xl -z-10 translate-x-1/3"></div>
        <div className="absolute bottom-0 left-0 w-1/3 h-1/2 bg-primary/5 rounded-r-full blur-3xl -z-10 -translate-x-1/2"></div>
        
        <Container>
          <div className="max-w-3xl mx-auto text-center">
            <SectionHeading 
              eyebrow="Partnership"
              title="Less than a drive-thru lunch."
              subtitle="For $8 a month, you can join a community committed to gathering the pieces so nothing is lost. 100% of the gathered funds go directly to Gospel-centered projects."
              centered
              className="mb-16"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-16 max-w-5xl mx-auto items-start">
            {/* The Form */}
            <div className="bg-card rounded-3xl p-8 md:p-10 shadow-xl border relative">
              <div className="absolute -top-6 -right-6 w-24 h-24 bg-secondary/20 rounded-full blur-xl -z-10"></div>
              
              <div className="mb-8">
                <h3 className="text-2xl font-serif font-bold text-primary mb-2">Join the Basket</h3>
                <p className="text-muted-foreground text-sm">Set up your secure $8/mo recurring gift.</p>
              </div>

              {stripeError ? (
                <div className="bg-muted/50 rounded-2xl p-8 text-center border border-dashed border-muted-foreground/30">
                  <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
                    <HeartHandshake className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold text-primary mb-3">We're getting ready!</h3>
                  <p className="text-muted-foreground mb-6">
                    Our secure giving platform is currently being set up. We are so grateful for your willingness to partner with us.
                  </p>
                  <p className="text-sm text-muted-foreground/80 mb-6">
                    Please check back soon, or send us a message so we can let you know when it's ready.
                  </p>
                  <Button variant="outline" className="rounded-full" asChild>
                    <Link href="/contact">Contact Us</Link>
                  </Button>
                </div>
              ) : (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <Label className="text-primary font-medium">Full Name</Label>
                          <FormControl>
                            <Input placeholder="Jane Doe" className="h-12 bg-background border-muted-foreground/20" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <Label className="text-primary font-medium">Email Address</Label>
                          <FormControl>
                            <Input placeholder="jane@example.com" type="email" className="h-12 bg-background border-muted-foreground/20" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {createSubscription.isError && !stripeError && (
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription>
                          Something went wrong starting your subscription. Please try again.
                        </AlertDescription>
                      </Alert>
                    )}

                    <div className="pt-4">
                      <Button 
                        type="submit" 
                        className="w-full h-14 rounded-full text-lg shadow-md hover:shadow-lg transition-all relative overflow-hidden group"
                        disabled={createSubscription.isPending}
                      >
                        <span className="relative z-10 flex items-center">
                          {createSubscription.isPending ? (
                            <>
                              <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing...
                            </>
                          ) : (
                            <>
                              Give $8 Monthly <HeartHandshake className="ml-2 h-5 w-5 group-hover:scale-110 transition-transform" />
                            </>
                          )}
                        </span>
                        <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary-foreground/10 to-primary/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                      </Button>
                      <p className="text-center text-xs text-muted-foreground mt-4 flex items-center justify-center gap-1">
                        Secure payment processing via Stripe. You can cancel anytime.
                      </p>
                    </div>
                  </form>
                </Form>
              )}
            </div>

            {/* The Value Prop */}
            <div className="flex flex-col gap-8 md:pt-10">
              <h3 className="text-2xl font-serif font-bold text-primary">What your $8 does</h3>
              
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6 text-secondary" />
                  </div>
                  <div>
                    <h4 className="font-bold text-primary mb-1">Direct Ministry Support</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      Your gift is pooled with others to fund substantial grants for church planting, community outreach, and Gospel initiatives.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6 text-secondary" />
                  </div>
                  <div>
                    <h4 className="font-bold text-primary mb-1">Event Funding</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      We host worship nights and community gatherings designed to connect believers and cast vision for the kingdom.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6 text-secondary" />
                  </div>
                  <div>
                    <h4 className="font-bold text-primary mb-1">Sustainable Growth</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">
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
