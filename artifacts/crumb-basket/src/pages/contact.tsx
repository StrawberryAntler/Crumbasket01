import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { SectionHeading } from "@/components/SectionHeading";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useSubmitContact } from "@workspace/api-client-react";
import { Mail, Send, Loader2, MessageSquareHeart } from "lucide-react";
import { useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  subject: z.string().min(2, "Subject is required"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

export default function Contact() {
  const submitContact = useSubmitContact();
  const [success, setSuccess] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    submitContact.mutate(
      { data: values },
      {
        onSuccess: () => {
          setSuccess(true);
          form.reset();
        },
      }
    );
  };

  return (
    <PageLayout>
      <Seo 
        path="/contact"
        title="Contact | The Crumb Basket Foundation"
        description="Get in touch with The Crumb Basket Foundation. We'd love to hear from you."
        schema={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          "name": "Contact The Crumb Basket Foundation",
          "description": "Contact form for inquiries and partnership opportunities.",
          "url": "https://thecrumbbasket.org/contact"
        }}
      />

      <section className="pt-24 pb-32 bg-background">
        <Container>
          <div className="grid md:grid-cols-5 gap-16">
            
            <div className="md:col-span-2 flex flex-col gap-8">
              <SectionHeading 
                eyebrow="Get in touch"
                title="Let's connect."
              />
              
              <div className="prose prose-lg text-muted-foreground">
                <p>
                  Whether you have questions about our mission, want to learn more about how your gifts are used, or are interested in volunteering, we'd love to hear from you.
                </p>
                <p className="mt-4 font-serif text-primary italic border-l-2 border-secondary/30 pl-4 py-1">
                  "Gather the pieces that are left over. Let nothing be wasted." <br/>
                  <span className="text-sm font-sans not-italic text-muted-foreground mt-1 block">— John 6:12</span>
                </p>
              </div>

              <div className="flex items-center gap-4 mt-4 bg-muted/30 p-4 rounded-2xl border">
                <div className="w-12 h-12 bg-background rounded-full flex items-center justify-center shrink-0 border shadow-sm">
                  <Mail className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-primary">Email us directly</p>
                  <a href="mailto:hello@thecrumbbasket.org" className="text-muted-foreground hover:text-secondary transition-colors">
                    hello@thecrumbbasket.org
                  </a>
                </div>
              </div>
            </div>

            <div className="md:col-span-3">
              <div className="bg-card rounded-3xl p-8 md:p-10 shadow-lg border">
                {success ? (
                  <div className="text-center py-12 flex flex-col items-center">
                    <div className="w-20 h-20 bg-secondary/10 rounded-full flex items-center justify-center mb-6">
                      <MessageSquareHeart className="w-10 h-10 text-secondary" />
                    </div>
                    <h3 className="text-3xl font-serif font-bold text-primary mb-4">Message Sent</h3>
                    <p className="text-muted-foreground text-lg mb-8 max-w-md">
                      Thank you for reaching out. We've received your message and will get back to you shortly.
                    </p>
                    <Button onClick={() => setSuccess(false)} variant="outline" className="rounded-full px-8">
                      Send another message
                    </Button>
                  </div>
                ) : (
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      <div className="grid sm:grid-cols-2 gap-6">
                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <Label className="text-primary font-medium">Name</Label>
                              <FormControl>
                                <Input placeholder="Jane Doe" className="bg-background border-muted-foreground/20 h-12" {...field} />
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
                              <Label className="text-primary font-medium">Email</Label>
                              <FormControl>
                                <Input placeholder="jane@example.com" type="email" className="bg-background border-muted-foreground/20 h-12" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="subject"
                        render={({ field }) => (
                          <FormItem>
                            <Label className="text-primary font-medium">Subject</Label>
                            <FormControl>
                              <Input placeholder="How can we help?" className="bg-background border-muted-foreground/20 h-12" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="message"
                        render={({ field }) => (
                          <FormItem>
                            <Label className="text-primary font-medium">Message</Label>
                            <FormControl>
                              <Textarea 
                                placeholder="Your message here..." 
                                className="min-h-[150px] resize-none bg-background border-muted-foreground/20 p-4" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {submitContact.isError && (
                        <Alert variant="destructive">
                          <AlertTitle>Error</AlertTitle>
                          <AlertDescription>
                            There was a problem sending your message. Please try again.
                          </AlertDescription>
                        </Alert>
                      )}

                      <Button 
                        type="submit" 
                        className="w-full h-14 rounded-full text-lg shadow-md hover:shadow-lg transition-all"
                        disabled={submitContact.isPending}
                      >
                        {submitContact.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Sending...
                          </>
                        ) : (
                          <>
                            Send Message <Send className="ml-2 h-5 w-5" />
                          </>
                        )}
                      </Button>
                    </form>
                  </Form>
                )}
              </div>
            </div>
          </div>
        </Container>
      </section>
    </PageLayout>
  );
}
