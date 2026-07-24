import { useEffect, useState } from "react";
import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { Seo } from "@/components/Seo";
import { Section } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useCreateSubscription,
  useCreateDonation,
} from "@workspace/api-client-react";

const PRESET_AMOUNTS = [25, 50, 100, 250];

export default function Partner() {
  const [mode, setMode] = useState<"monthly" | "onetime">("monthly");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [amount, setAmount] = useState<number | null>(50);
  const [customAmount, setCustomAmount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<"success" | "cancelled" | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get("status");
    if (status === "success" || status === "cancelled") {
      setBanner(status);
      params.delete("status");
      const qs = params.toString();
      window.history.replaceState(
        {},
        "",
        `${window.location.pathname}${qs ? `?${qs}` : ""}`,
      );
    }
  }, []);

  const subscription = useCreateSubscription({
    mutation: {
      onSuccess: (data) => {
        if (data.checkoutUrl) window.location.href = data.checkoutUrl;
      },
      onError: (err: unknown) => {
        setError(extractError(err));
      },
    },
  });

  const donation = useCreateDonation({
    mutation: {
      onSuccess: (data) => {
        if (data.checkoutUrl) window.location.href = data.checkoutUrl;
      },
      onError: (err: unknown) => {
        setError(extractError(err));
      },
    },
  });

  const isPending = subscription.isPending || donation.isPending;

  const effectiveAmount =
    customAmount.trim() !== ""
      ? Number.parseFloat(customAmount)
      : (amount ?? 0);

  function extractError(err: unknown): string {
    if (
      err &&
      typeof err === "object" &&
      "response" in err &&
      err.response &&
      typeof err.response === "object" &&
      "data" in err.response &&
      err.response.data &&
      typeof err.response.data === "object" &&
      "error" in err.response.data &&
      typeof err.response.data.error === "string"
    ) {
      return err.response.data.error;
    }
    return "Something went wrong. Please try again.";
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim()) {
      setError("Please enter your name and email.");
      return;
    }

    if (mode === "monthly") {
      subscription.mutate({ data: { name: name.trim(), email: email.trim() } });
    } else {
      if (!Number.isFinite(effectiveAmount) || effectiveAmount < 1) {
        setError("Please enter a gift amount of at least $1.");
        return;
      }
      if (effectiveAmount > 10000) {
        setError(
          "For gifts over $10,000, please contact us directly — we'd love to talk.",
        );
        return;
      }
      donation.mutate({
        data: {
          name: name.trim(),
          email: email.trim(),
          amountCents: Math.round(effectiveAmount * 100),
        },
      });
    }
  }

  return (
    <PageLayout>
      <Seo
        path="/partner"
        title="Give | The Crumb Basket Foundation"
        description="Become a monthly partner for just $8, or make a one-time gift of any amount. Your giving joins others to fund Gospel-centered ministry projects."
      />

      <Section className="pt-16 pb-24 px-6">
        <Container className="max-w-[520px]">
          <Reveal>
            <div className="text-center mb-10">
              <h1 className="text-[13px] font-extrabold uppercase tracking-widest text-muted-foreground mb-3">
                The Crumb Basket Foundation
              </h1>
              <p className="text-[38px] md:text-[48px] font-black tracking-[-0.03em] text-primary leading-tight mb-4">
                Partner with us.
              </p>
              <p className="text-[17px] text-muted-foreground max-w-md mx-auto leading-relaxed">
                We gather small monthly gifts — just $8 — and pool them into
                meaningful grants for Gospel-centered ministries. Small crumbs.
                Real impact.
              </p>
            </div>
          </Reveal>

          {banner === "success" && (
            <div className="mb-6 rounded-[16px] border border-secondary/40 bg-secondary/10 px-5 py-4 text-center text-[15px] text-primary font-medium">
              Thank you for your gift! A receipt is on its way to your email.
            </div>
          )}
          {banner === "cancelled" && (
            <div className="mb-6 rounded-[16px] border border-border bg-muted/40 px-5 py-4 text-center text-[15px] text-muted-foreground">
              Your checkout was cancelled — no charge was made. You're welcome
              back anytime.
            </div>
          )}

          <Reveal delay={0.1}>
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-[24px] border border-border shadow-[0_1px_2px_rgba(0,0,0,0.04)] p-8"
            >
              <div className="grid grid-cols-2 gap-2 rounded-[14px] bg-muted p-1 mb-8">
                <button
                  type="button"
                  onClick={() => setMode("monthly")}
                  className={`rounded-[10px] py-2.5 text-[14px] font-semibold transition-colors ${
                    mode === "monthly"
                      ? "bg-white text-primary shadow-sm"
                      : "text-muted-foreground hover:text-primary"
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setMode("onetime")}
                  className={`rounded-[10px] py-2.5 text-[14px] font-semibold transition-colors ${
                    mode === "onetime"
                      ? "bg-white text-primary shadow-sm"
                      : "text-muted-foreground hover:text-primary"
                  }`}
                >
                  One-Time
                </button>
              </div>

              {mode === "monthly" ? (
                <div className="text-center mb-8">
                  <div className="text-[13px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                    Monthly Gift
                  </div>
                  <div className="text-[56px] font-black text-primary leading-none mb-1">
                    $8
                  </div>
                  <div className="text-[13px] text-muted-foreground">
                    per month · cancel anytime
                  </div>
                </div>
              ) : (
                <div className="mb-8">
                  <div className="text-[13px] font-bold text-muted-foreground uppercase tracking-wider mb-3 text-center">
                    One-Time Gift
                  </div>
                  <div className="grid grid-cols-4 gap-2 mb-3">
                    {PRESET_AMOUNTS.map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => {
                          setAmount(a);
                          setCustomAmount("");
                        }}
                        className={`rounded-[12px] border py-3 text-[15px] font-semibold transition-colors ${
                          amount === a && customAmount.trim() === ""
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-white text-primary hover:border-primary/50"
                        }`}
                      >
                        ${a}
                      </button>
                    ))}
                  </div>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-[15px]">
                      $
                    </span>
                    <Input
                      type="number"
                      min={1}
                      step="0.01"
                      inputMode="decimal"
                      placeholder="Other amount"
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                      className="pl-8 h-12 rounded-[12px]"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-3 mb-6">
                <div>
                  <label
                    htmlFor="partner-name"
                    className="block text-[13px] font-semibold text-primary mb-1.5"
                  >
                    Full Name
                  </label>
                  <Input
                    id="partner-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="h-12 rounded-[12px]"
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="partner-email"
                    className="block text-[13px] font-semibold text-primary mb-1.5"
                  >
                    Email Address
                  </label>
                  <Input
                    id="partner-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-12 rounded-[12px]"
                    required
                  />
                </div>
              </div>

              {error && (
                <p className="mb-4 text-center text-[14px] text-destructive">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={isPending}
                className="w-full rounded-[14px] h-[52px] text-[16px] font-semibold bg-primary text-primary-foreground hover:opacity-90 shadow-none"
              >
                {isPending
                  ? "Starting checkout…"
                  : mode === "monthly"
                    ? "Give $8 Monthly"
                    : `Give ${
                        Number.isFinite(effectiveAmount) && effectiveAmount > 0
                          ? `$${effectiveAmount % 1 === 0 ? effectiveAmount : effectiveAmount.toFixed(2)}`
                          : ""
                      } Once`.replace(/\s+/g, " ")}
              </Button>

              <p className="mt-4 text-center text-[12px] text-muted-foreground">
                Secure checkout powered by Stripe.
              </p>
            </form>
          </Reveal>
        </Container>
      </Section>
    </PageLayout>
  );
}
