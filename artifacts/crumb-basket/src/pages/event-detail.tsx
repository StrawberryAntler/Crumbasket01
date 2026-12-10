import { useState, useEffect } from "react";
import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useGetEvent,
  getGetEventQueryKey,
  useCreateTicketCheckout,
} from "@workspace/api-client-react";
import type { TicketType } from "@workspace/api-client-react";
import { Link, useParams } from "wouter";
import { formatInTimeZone } from "date-fns-tz";
import { ArrowLeft, MapPin, CalendarClock, User, Ticket, Minus, Plus, AlertCircle, CheckCircle2 } from "lucide-react";
import { Section } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { cn } from "@/lib/utils";

const fmtCT = (iso: string, fmt: string) => formatInTimeZone(new Date(iso), "America/Chicago", fmt);

function formatPrice(cents: number) {
  const dollars = cents / 100;
  return dollars % 1 === 0 ? `$${dollars}` : `$${dollars.toFixed(2)}`;
}

function renderDescriptionWithLinks(text: string) {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = text.split(urlRegex);
  return parts.map((part, i) =>
    /^https?:\/\//.test(part) ? (
      <a
        key={i}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary underline underline-offset-4 hover:opacity-80 transition-opacity break-all"
      >
        {part}
      </a>
    ) : (
      part
    ),
  );
}

function TicketSelector({ tickets }: { tickets: TicketType[] }) {
  const [selected, setSelected] = useState<TicketType>(tickets[0]!);
  const [quantity, setQuantity] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const { mutate, isPending } = useCreateTicketCheckout({
    mutation: {
      onSuccess(data) {
        if (data.checkoutUrl) {
          window.location.href = data.checkoutUrl;
        } else {
          setSuccessMsg(data.message ?? "Your order is being processed.");
        }
      },
      onError(err: unknown) {
        const msg =
          (err as { response?: { data?: { error?: string } } })?.response?.data
            ?.error ?? "Something went wrong. Please try again.";
        setErrorMsg(msg);
      },
    },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    mutate({ data: { ticketTypeId: selected.id, quantity, name, email } });
  }

  const maxQty =
    selected.maxQuantity != null ? Math.min(selected.maxQuantity, 10) : 10;

  return (
    <div className="border-t border-border pt-8 mt-8">
      <h2 className="text-[22px] font-bold text-primary mb-5 flex items-center gap-2">
        <Ticket className="w-5 h-5 text-secondary" />
        Get Tickets
      </h2>

      <div className="grid gap-3 mb-6">
        {tickets.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setSelected(t);
              setQuantity(1);
            }}
            className={cn(
              "w-full text-left rounded-[16px] border-2 px-5 py-4 transition-all",
              selected.id === t.id
                ? "border-primary bg-primary/5"
                : "border-border bg-white hover:border-primary/40",
            )}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={cn(
                    "w-4 h-4 rounded-full border-2 shrink-0 transition-all",
                    selected.id === t.id
                      ? "border-primary bg-primary"
                      : "border-muted-foreground/40",
                  )}
                />
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-primary">{t.name}</div>
                  {t.description && (
                    <div className="text-[13px] text-muted-foreground mt-0.5">
                      {t.description}
                    </div>
                  )}
                  {t.maxQuantity != null && (
                    <div className="text-[12px] text-secondary font-semibold mt-0.5">
                      Limited — {t.maxQuantity} available
                    </div>
                  )}
                </div>
              </div>
              <div className="text-[20px] font-extrabold text-primary shrink-0">
                {formatPrice(t.priceCents)}
              </div>
            </div>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label className="text-[13px] font-semibold text-primary mb-2 block">
            Quantity
          </Label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-9 h-9 rounded-full border border-border flex items-center justify-center hover:bg-black/5 transition-colors"
            >
              <Minus className="w-4 h-4 text-primary" />
            </button>
            <span className="text-[18px] font-bold text-primary w-8 text-center">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              className="w-9 h-9 rounded-full border border-border flex items-center justify-center hover:bg-black/5 transition-colors"
            >
              <Plus className="w-4 h-4 text-primary" />
            </button>
            <span className="text-[14px] text-muted-foreground">
              = {formatPrice(selected.priceCents * quantity)} total
            </span>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label
              htmlFor="ticket-name"
              className="text-[13px] font-semibold text-primary mb-1.5 block"
            >
              Full Name
            </Label>
            <Input
              id="ticket-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              required
              className="rounded-[10px] h-[44px]"
            />
          </div>
          <div>
            <Label
              htmlFor="ticket-email"
              className="text-[13px] font-semibold text-primary mb-1.5 block"
            >
              Email Address
            </Label>
            <Input
              id="ticket-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="rounded-[10px] h-[44px]"
            />
          </div>
        </div>

        {errorMsg && (
          <div className="flex gap-2.5 items-start bg-red-50 border border-red-200 rounded-[12px] px-4 py-3 text-[14px] text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="bg-green-50 border border-green-200 rounded-[12px] px-4 py-3 text-[14px] text-green-700">
            {successMsg}
          </div>
        )}

        <Button
          type="submit"
          disabled={isPending}
          className="w-full rounded-[14px] h-[52px] text-[16px] font-semibold bg-primary text-primary-foreground hover:opacity-90 shadow-none"
        >
          {isPending
            ? "Redirecting to checkout…"
            : `Buy ${quantity > 1 ? `${quantity} ` : ""}Ticket${quantity !== 1 ? "s" : ""}`}
        </Button>
      </form>
    </div>
  );
}

export default function EventDetail() {
  const params = useParams();
  const id = Number(params.id);

  const { data: event, isLoading, error } = useGetEvent(id, {
    query: { enabled: !!id, queryKey: getGetEventQueryKey(id) },
  });

  useEffect(() => {
    if (event?.ticketUrl && event.ticketUrl.startsWith("http")) {
      window.location.replace(event.ticketUrl);
    }
  }, [event?.ticketUrl]);

  const [ticketStatus, setTicketStatus] = useState<string | null>(null);
  const [isPortraitImage, setIsPortraitImage] = useState(false);

  useEffect(() => {
    setIsPortraitImage(false);
  }, [event?.imageUrl]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get("ticket");
    if (status) {
      setTicketStatus(status);
      params.delete("ticket");
      const query = params.toString();
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
      );
    }
  }, []);

  if (isLoading) {
    return (
      <PageLayout>
        <Container className="max-w-[700px] py-20">
          <div className="animate-pulse space-y-6">
            <div className="aspect-[2/1] bg-black/5 rounded-[24px] w-full" />
            <div className="h-10 bg-black/5 rounded w-2/3" />
            <div className="h-4 bg-black/5 rounded w-full" />
            <div className="h-4 bg-black/5 rounded w-full" />
          </div>
        </Container>
      </PageLayout>
    );
  }

  if (error || !event) {
    return (
      <PageLayout>
        <Container className="max-w-[700px] py-32 text-center">
          <h2 className="text-[24px] font-bold mb-2">Event not found</h2>
          <p className="text-muted-foreground">
            The event you are looking for does not exist.
          </p>
        </Container>
      </PageLayout>
    );
  }

  const isPast = event.status === "past";

  return (
    <PageLayout>
      <Seo
        path={`/events/${event.id}`}
        title={`${event.title} | The Crumb Basket`}
        description={event.description.substring(0, 150) + "..."}
      />

      <Section className="py-12 md:py-20 px-6">
        <Container className="max-w-[700px]">
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted-foreground hover:text-primary transition-colors mb-6 group"
          >
            <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
            Back to events
          </Link>

          <Reveal>
            <div className="bg-white rounded-[24px] border border-border shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
              <div className={isPortraitImage ? "aspect-[16/10] overflow-hidden bg-black/10 relative" : "aspect-[2/1] overflow-hidden bg-black/5 relative"}>
                {isPortraitImage && (
                  <img
                    src={event.imageUrl || "/opengraph.jpg"}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-55"
                  />
                )}
                <img
                  src={event.imageUrl || "/opengraph.jpg"}
                  alt={event.title}
                  onLoad={(e) => {
                    const img = e.currentTarget;
                    setIsPortraitImage(img.naturalHeight > img.naturalWidth);
                  }}
                  className={
                    isPortraitImage
                      ? "relative z-10 w-full h-full object-contain"
                      : "w-full h-full object-cover object-[center_20%]"
                  }
                />
                {!isPortraitImage && (
                  <>
                    <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-black/30 to-transparent pointer-events-none" />
                    <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-black/30 to-transparent pointer-events-none" />
                  </>
                )}
              </div>

              <div className="p-8 md:p-10">
                <div className="mb-6">
                  <div className="text-[13px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    {fmtCT(event.startsAt, "EEEE, MMMM d, yyyy")}
                  </div>
                  <h1 className="text-[32px] md:text-[40px] font-extrabold tracking-tight text-primary leading-tight">
                    {event.title}
                  </h1>
                </div>

                {ticketStatus === "success" && (
                  <div className="mb-6 flex gap-3 items-start bg-green-50 border border-green-200 rounded-[14px] px-5 py-4 text-[15px] text-green-700">
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">You're in! Your tickets are confirmed.</div>
                      <div className="text-[14px] mt-0.5">
                        Check your email for your receipt and ticket details.
                      </div>
                    </div>
                  </div>
                )}
                {ticketStatus === "cancelled" && (
                  <div className="mb-6 flex gap-3 items-start bg-amber-50 border border-amber-200 rounded-[14px] px-5 py-4 text-[15px] text-amber-800">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">Checkout cancelled</div>
                      <div className="text-[14px] mt-0.5">
                        No worries — you haven't been charged. You can try again below whenever you're ready.
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-6 border-y border-border py-6 mb-8">
                  <div className="flex-1 flex gap-3">
                    <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center shrink-0">
                      <CalendarClock className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="text-[15px] font-bold text-primary">
                        {fmtCT(event.startsAt, "h:mm a")}
                      </div>
                      <div className="text-[13px] text-muted-foreground">
                        {fmtCT(event.startsAt, "MMMM d, yyyy")}
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 flex gap-3">
                    <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="text-[15px] font-bold text-primary line-clamp-1">
                        {event.venue}
                      </div>
                      <div className="text-[13px] text-muted-foreground line-clamp-1">
                        {event.location}
                      </div>
                    </div>
                  </div>
                </div>

                {event.artist && (
                  <div className="flex gap-3 mb-8 bg-black/5 p-4 rounded-[16px]">
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0 shadow-sm">
                      <User className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="text-[13px] text-muted-foreground">Featuring</div>
                      <div className="text-[15px] font-bold text-primary">
                        {event.artist}
                      </div>
                    </div>
                  </div>
                )}

                <div className="prose prose-p:text-[17px] prose-p:leading-relaxed prose-p:text-muted-foreground max-w-none mb-8">
                  <p className="whitespace-pre-wrap">{renderDescriptionWithLinks(event.description)}</p>
                </div>

                {isPast ? (
                  <div className="w-full rounded-[14px] h-[52px] flex items-center justify-center text-[16px] font-semibold bg-black/5 text-muted-foreground">
                    This event has passed
                  </div>
                ) : event.ticketUrl ? (
                  <Button
                    asChild
                    className="w-full rounded-[14px] h-[52px] text-[16px] font-semibold bg-primary text-primary-foreground hover:opacity-90 shadow-none"
                  >
                    <a
                      href={event.ticketUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Get Tickets
                    </a>
                  </Button>
                ) : event.ticketTypes && event.ticketTypes.length > 0 ? (
                  <TicketSelector tickets={event.ticketTypes} />
                ) : null}

              </div>
            </div>
          </Reveal>
        </Container>
      </Section>
    </PageLayout>
  );
}
