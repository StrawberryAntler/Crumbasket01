import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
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
import { Loader2 } from "lucide-react";
import { Section } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { useState } from "react";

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
    defaultValues: { name: "", email: "", subject: "", message: "" },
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
        title="Contact Us | The Crumb Basket Foundation"
        description="Get in touch with The Crumb Basket Foundation. Whether you have a general question, want to learn about partnering, or represent a ministry seeking grant support — we'd love to hear from you."
      />

      <Section className="pt-20 pb-24 px-6">
        <Container className="max-w-[1000px]">
          <div className="text-center mb-14">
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

          <div className="flex flex-col md:flex-row gap-12 items-start justify-center">

            {/* Form Card */}
            <Reveal delay={0.12} className="w-full max-w-[520px] bg-white rounded-[24px] border border-border shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-8">
              {success ? (
                <div className="text-center py-10">
                  <h3 className="text-[24px] font-bold text-primary mb-3">Message Sent</h3>
                  <p className="text-[15px] text-muted-foreground mb-8">
                    Thank you for reaching out. We've received your message and will get back to you shortly.
                  </p>
                  <Button onClick={() => setSuccess(false)} className="rounded-[14px] px-6 h-[44px] text-[15px] font-semibold bg-black/5 text-primary hover:bg-black/10 shadow-none">
                    Send another
                  </Button>
                </div>
              ) : (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <Label className="text-[13px] font-bold text-primary">Name</Label>
                            <FormControl>
                              <Input className="h-[44px] bg-white border-border rounded-[12px] px-4 focus-visible:ring-1 focus-visible:ring-primary shadow-none text-[15px]" {...field} />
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
                            <Label className="text-[13px] font-bold text-primary">Email</Label>
                            <FormControl>
                              <Input type="email" className="h-[44px] bg-white border-border rounded-[12px] px-4 focus-visible:ring-1 focus-visible:ring-primary shadow-none text-[15px]" {...field} />
                            </FormControl>
                            <FormMessage className="text-xs" />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="subject"
                      render={({ field }) => (
                        <FormItem>
                          <Label className="text-[13px] font-bold text-primary">Subject</Label>
                          <FormControl>
                            <Input
                              placeholder="e.g. General Inquiry, Ministry Support Request, Volunteering…"
                              className="h-[44px] bg-white border-border rounded-[12px] px-4 focus-visible:ring-1 focus-visible:ring-primary shadow-none text-[15px]"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="message"
                      render={({ field }) => (
                        <FormItem>
                          <Label className="text-[13px] font-bold text-primary">Message</Label>
                          <FormControl>
                            <Textarea
                              placeholder="Tell us a bit about yourself and how we can help…"
                              className="min-h-[140px] resize-none bg-white border-border rounded-[12px] p-4 focus-visible:ring-1 focus-visible:ring-primary shadow-none text-[15px]"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />

                    {submitContact.isError && (
                      <div className="text-red-500 text-sm font-medium">Failed to send message. Please try again.</div>
                    )}

                    <div className="pt-2">
                      <Button
                        type="submit"
                        className="w-full h-[48px] rounded-[14px] text-[16px] font-semibold bg-primary text-primary-foreground hover:opacity-90 hover:bg-primary shadow-none transition-all duration-200 active:scale-[0.98]"
                        disabled={submitContact.isPending}
                      >
                        {submitContact.isPending ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
                        Send Message
                      </Button>
                    </div>
                  </form>
                </Form>
              )}
            </Reveal>

          </div>
        </Container>
      </Section>
    </PageLayout>
  );
}
