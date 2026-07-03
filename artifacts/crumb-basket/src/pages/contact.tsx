import { useState } from "react";
import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { Seo } from "@/components/Seo";
import { Section } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useSubmitContact } from "@workspace/api-client-react";
import { AlertCircle, CheckCircle2 } from "lucide-react";

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const { mutate, isPending } = useSubmitContact({
    mutation: {
      onSuccess: () => {
        setErrorMsg(null);
        setSuccessMsg(
          "Thank you — your message has been sent. We'll be in touch soon.",
        );
        setName("");
        setEmail("");
        setSubject("");
        setMessage("");
      },
      onError: (err) => {
        setSuccessMsg(null);
        setErrorMsg(
          (err as { message?: string })?.message ??
            "Something went wrong. Please try again.",
        );
      },
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    mutate({ data: { name, email, subject, message } });
  }

  return (
    <PageLayout>
      <Seo
        path="/contact"
        title="Contact Us | The Crumb Basket Foundation"
        description="Get in touch with The Crumb Basket Foundation. Whether you have a general question, want to learn about partnering, or represent a ministry seeking grant support — we'd love to hear from you."
      />

      <Section className="pt-20 pb-24 px-6">
        <Container className="max-w-[700px]">
          <div className="text-center mb-14">
            <Reveal>
              <h1 className="text-[40px] md:text-[56px] font-black tracking-[-0.03em] text-primary leading-tight mb-4">
                Get in touch.
              </h1>
            </Reveal>
            <Reveal delay={0.07}>
              <p className="text-[17px] text-muted-foreground max-w-xl mx-auto">
                Do you or a group you know need resources and support to do what God has called and is directing you to do? We want to hear from you.{" "}
                <a href="#contact-form" className="font-semibold text-primary underline underline-offset-2 hover:opacity-75 transition-opacity">
                  Click here
                </a>{" "}
                and tell us about your ministry.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.16}>
            <div
              id="contact-form"
              className="bg-white rounded-[24px] border border-border shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-8 md:p-10"
            >
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label
                      htmlFor="contact-name"
                      className="text-[13px] font-semibold text-primary mb-1.5 block"
                    >
                      Full Name
                    </Label>
                    <Input
                      id="contact-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      required
                      className="rounded-[10px] h-[44px]"
                    />
                  </div>
                  <div>
                    <Label
                      htmlFor="contact-email"
                      className="text-[13px] font-semibold text-primary mb-1.5 block"
                    >
                      Email Address
                    </Label>
                    <Input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className="rounded-[10px] h-[44px]"
                    />
                  </div>
                </div>

                <div>
                  <Label
                    htmlFor="contact-subject"
                    className="text-[13px] font-semibold text-primary mb-1.5 block"
                  >
                    Subject
                  </Label>
                  <Input
                    id="contact-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="What's this about?"
                    required
                    className="rounded-[10px] h-[44px]"
                  />
                </div>

                <div>
                  <Label
                    htmlFor="contact-message"
                    className="text-[13px] font-semibold text-primary mb-1.5 block"
                  >
                    Message
                  </Label>
                  <Textarea
                    id="contact-message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your ministry or question…"
                    required
                    rows={6}
                    className="rounded-[10px]"
                  />
                </div>

                {errorMsg && (
                  <div className="flex gap-2.5 items-start bg-red-50 border border-red-200 rounded-[12px] px-4 py-3 text-[14px] text-red-700">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    {errorMsg}
                  </div>
                )}
                {successMsg && (
                  <div className="flex gap-2.5 items-start bg-green-50 border border-green-200 rounded-[12px] px-4 py-3 text-[14px] text-green-700">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    {successMsg}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={isPending}
                  className="w-full rounded-[14px] h-[52px] text-[16px] font-semibold bg-primary text-primary-foreground hover:opacity-90 shadow-none"
                >
                  {isPending ? "Sending…" : "Send Message"}
                </Button>
              </form>
            </div>
          </Reveal>
        </Container>
      </Section>
    </PageLayout>
  );
}
