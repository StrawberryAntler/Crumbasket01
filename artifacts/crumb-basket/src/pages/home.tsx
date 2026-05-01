import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useGetImpactStats, useListEvents } from "@workspace/api-client-react";
import { EventCard } from "@/components/EventCard";
import { Reveal } from "@/components/Reveal";
import { Section } from "@/components/Section";
import { CountUp } from "@/components/CountUp";
import { Calendar, Globe, HeartHandshake, Users, Layers, Gift } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform, useInView } from "framer-motion";
import { useRef } from "react";

import gatherImg from "@/assets/generated/gather-hero.png";

export default function Home() {
  const { data: stats } = useGetImpactStats();
  const { data: events } = useListEvents();
  const reduce = useReducedMotion();

  const upcomingEvents = events?.filter(e => e.status === "upcoming").slice(0, 4) || [];

  const float = reduce
    ? {}
    : {
        animate: { y: [0, -8, 0] },
        transition: { duration: 5, repeat: Infinity, ease: "easeInOut" as const },
      };
  const floatSlow = reduce
    ? {}
    : {
        animate: { y: [0, 6, 0] },
        transition: { duration: 6, repeat: Infinity, ease: "easeInOut" as const, delay: 0.5 },
      };

  return (
    <PageLayout>
      <Seo
        path="/"
        title="The Crumb Basket Foundation — Gather the crumbs. Feed the work."
        description="A Christian non-profit gathering small monthly donations ($8/month) to support Gospel ministry projects. Let nothing be wasted."
      />

      {/* Hero Section */}
      <section className="pt-16 pb-24 lg:pt-24 lg:pb-32 px-6">
        <Container className="max-w-[1100px]">
          <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="flex-1 flex flex-col items-start gap-6 max-w-xl"
            >
              <h1 className="text-[56px] sm:text-[64px] lg:text-[72px] font-black tracking-[-0.03em] leading-[1.05] text-primary">
                Gather the crumbs.<br />
                <span className="text-[#294152]">
                  Feed the work.
                </span>
              </h1>

              <p className="text-[17px] text-muted-foreground leading-relaxed">
                We believe small gifts, faithfully gathered, can fund extraordinary Gospel ministry. Join us in pooling the pieces so nothing is lost.
              </p>

              <div className="pt-2 flex items-center gap-3">
                <Button
                  asChild
                  className="rounded-[14px] px-6 h-[44px] text-[15px] font-semibold bg-primary text-primary-foreground hover:opacity-90 hover:bg-primary shadow-none transition-all duration-200 active:scale-[0.97]"
                >
                  <Link href="/partner">Become a Partner</Link>
                </Button>
                <Link
                  href="/events"
                  className="text-[15px] font-medium text-muted-foreground hover:text-primary px-3 h-[44px] flex items-center transition-colors"
                >
                  Explore Events →
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
              className="flex-1 relative flex justify-center lg:justify-end w-full"
            >
              <motion.div
                {...(reduce ? {} : { animate: { y: [0, -6, 0] }, transition: { duration: 7, repeat: Infinity, ease: "easeInOut" } })}
                className="relative w-full max-w-[500px] aspect-square rounded-full overflow-hidden shadow-[0_8px_40px_rgba(168,85,247,0.18)] border-[8px] border-white/50"
              >
                <img
                  src={gatherImg}
                  alt="Hands gathering bread together"
                  className="object-cover w-full h-full"
                />
              </motion.div>

              {/* Floating partners card — mirrors the $8 monthly gift card */}
              <motion.div
                {...float}
                className="absolute top-10 right-0 lg:-right-6 bg-white rounded-2xl p-3 pr-4 shadow-[0_8px_24px_rgba(41,65,82,0.12)] border border-black/[0.04] -rotate-6 flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#E8F0FF] to-[#FFE8E8] flex items-center justify-center text-[#294152]">
                  <HeartHandshake className="w-5 h-5" strokeWidth={2.2} />
                </div>
                <div>
                  <div className="text-xs font-bold text-primary leading-tight">Pooled Together</div>
                  <div className="text-[10px] text-muted-foreground leading-tight">Growing Daily</div>
                </div>
              </motion.div>

              {/* Floating monthly gift card */}
              <motion.div
                {...floatSlow}
                className="absolute bottom-12 left-0 lg:-left-10 bg-white rounded-2xl p-3 pr-4 shadow-[0_8px_24px_rgba(244,114,182,0.12)] border border-black/[0.04] rotate-3 flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FFE8E8] to-[#E8EEF2] flex items-center justify-center text-[#294152] font-bold text-sm">
                  $8
                </div>
                <div>
                  <div className="text-xs font-bold text-primary leading-tight">Monthly Gift</div>
                  <div className="text-[10px] text-muted-foreground leading-tight">Eternal Impact</div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </Container>
      </section>

      {/* Impact Stats — hidden */}
      {false && (
        <Reveal>
          <section className="py-12 border-y border-black/[0.05] bg-white/40 backdrop-blur-sm">
            <Container className="max-w-[1000px]">
              <div className="flex flex-wrap justify-center gap-12 sm:gap-24">
                <div className="flex flex-col items-center gap-1">
                  <span className="text-3xl font-bold tracking-tight text-primary">
                    <CountUp to={stats?.partners ?? 0} />
                  </span>
                  <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" /> Partners
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <span className="text-3xl font-bold tracking-tight text-primary">
                    <CountUp to={stats?.crumbsGathered ?? 0} prefix="$" />
                  </span>
                  <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                    <HeartHandshake className="w-3.5 h-3.5" /> Gathered
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <span className="text-3xl font-bold tracking-tight text-primary">
                    <CountUp to={stats?.ministriesSupported ?? 0} />
                  </span>
                  <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5" /> Ministries
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <span className="text-3xl font-bold tracking-tight text-primary">
                    <CountUp to={stats?.eventsHosted ?? 0} />
                  </span>
                  <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" /> Events
                  </span>
                </div>
              </div>
            </Container>
          </section>
        </Reveal>
      )}

      {/* Featured Events */}
      <Section className="py-24">
        <Container className="max-w-[800px]">
          <Reveal>
            <div className="flex items-end justify-between mb-8">
              <h2 className="text-[32px] font-extrabold tracking-tight text-primary">Featured Events</h2>
              <Link
                href="/events"
                className="text-[15px] font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                View all →
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 min-w-0">
            {upcomingEvents.length > 0 ? (
              upcomingEvents.map((event, i) => (
                <Reveal key={event.id} delay={i * 0.06} className="min-w-0">
                  <EventCard event={event} />
                </Reveal>
              ))
            ) : (
              <div className="col-span-full py-12 text-center text-muted-foreground">
                No upcoming events currently scheduled.
              </div>
            )}
          </div>
        </Container>
      </Section>

      {/* How it works */}
      <ImpactSection />

      {/* Scripture quote */}
      <ScriptureQuote />
    </PageLayout>
  );
}

function ScriptureQuote() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });

  const quote = "Gather the pieces that are left over. Let nothing be wasted.";
  const words = quote.split(" ");

  return (
    <Section className="relative overflow-hidden py-40 px-6">
      {/* Background image */}
      <img
        src="/quote-bg.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center scale-105"
      />

      {/* Overlay: vertical gradient — transparent at edges, brand tint at centre */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(to bottom, rgba(26,45,61,0.10) 0%, rgba(26,45,61,0.62) 28%, rgba(26,45,61,0.62) 72%, rgba(26,45,61,0.10) 100%)",
        }}
      />
      {/* Top feather — blends into section above */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-52 pointer-events-none"
        style={{
          background:
            "linear-gradient(to bottom, #F7F8F9 0%, rgba(247,248,249,0.7) 40%, transparent 100%)",
        }}
      />
      {/* Bottom feather — blends into section below */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-52 pointer-events-none"
        style={{
          background:
            "linear-gradient(to top, #F7F8F9 0%, rgba(247,248,249,0.7) 40%, transparent 100%)",
        }}
      />

      {/* Content */}
      <div
        ref={ref}
        className="relative z-10 max-w-2xl mx-auto min-h-[260px] flex flex-col items-center justify-center text-center"
      >
        {/* Decorative oversized quote mark */}
        <motion.span
          aria-hidden="true"
          initial={reduce ? { opacity: 0.12 } : { opacity: 0, scale: 0.6, y: 12 }}
          animate={
            reduce
              ? { opacity: 0.12 }
              : inView
                ? { opacity: 0.16, scale: 1, y: 0 }
                : { opacity: 0, scale: 0.6, y: 12 }
          }
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none select-none absolute -top-6 left-1/2 -translate-x-1/2 text-[180px] leading-none font-serif text-white"
        >
          “
        </motion.span>

        {/* Word-by-word stagger reveal */}
        <p className="relative text-[26px] font-medium tracking-tight text-white leading-snug mb-6 drop-shadow-[0_2px_16px_rgba(0,0,0,0.5)]">
          {words.map((word, i) => (
            <motion.span
              key={i}
              initial={
                reduce
                  ? { opacity: 1 }
                  : { opacity: 0, y: 14, filter: "blur(6px)" }
              }
              animate={
                reduce
                  ? { opacity: 1 }
                  : inView
                    ? { opacity: 1, y: 0, filter: "blur(0px)" }
                    : { opacity: 0, y: 14, filter: "blur(6px)" }
              }
              transition={{
                duration: 0.7,
                delay: 0.25 + i * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="inline-block whitespace-pre"
            >
              {word}
              {i < words.length - 1 ? " " : ""}
            </motion.span>
          ))}
        </p>

        {/* Animated divider */}
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={
            reduce || inView
              ? { scaleX: 1, opacity: 1 }
              : { scaleX: 0, opacity: 0 }
          }
          transition={{
            duration: 0.9,
            delay: 0.25 + words.length * 0.06 + 0.1,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="h-px w-12 bg-white/40 origin-center mb-4"
        />

        {/* Attribution */}
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={
            reduce || inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }
          }
          transition={{
            duration: 0.6,
            delay: 0.25 + words.length * 0.06 + 0.3,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="text-white/60 text-[15px] font-medium tracking-widest uppercase"
        >
          John 6:12
        </motion.p>
      </div>
    </Section>
  );
}

const IMPACT_STEPS = [
  {
    num: "01",
    title: "Gather",
    copy: "Partners commit to a recurring gift of just $8 per month. A small crumb individually, but powerful together.",
    Icon: HeartHandshake,
    accentBg: "bg-[#FFE8E8]",
    accentText: "text-[#F472B6]",
    haloBg: "bg-[#F472B6]",
    glow: "shadow-[0_8px_32px_-8px_rgba(244,114,182,0.35)]",
  },
  {
    num: "02",
    title: "Pool",
    copy: "We combine these gifts into our central fund, treating every dollar with reverence and careful stewardship.",
    Icon: Layers,
    accentBg: "bg-[#E8EEF2]",
    accentText: "text-[#294152]",
    haloBg: "bg-[#294152]",
    glow: "shadow-[0_8px_32px_-8px_rgba(41,65,82,0.28)]",
  },
  {
    num: "03",
    title: "Give",
    copy: "The pooled funds are deployed as substantial grants to Gospel-centered ministries and projects.",
    Icon: Gift,
    accentBg: "bg-[#E8F0FF]",
    accentText: "text-[#60A5FA]",
    haloBg: "bg-[#60A5FA]",
    glow: "shadow-[0_8px_32px_-8px_rgba(96,165,250,0.35)]",
  },
];

function ImpactSection() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const lineInView = useInView(lineRef, { once: true, amount: 0.6 });

  return (
    <section ref={sectionRef} className="py-28 bg-white/40 relative">
      <Container className="max-w-[1000px] relative">
        <Reveal>
          <h2 className="text-[32px] font-extrabold tracking-tight text-primary text-center mb-4">
            How $8 makes an impact
          </h2>
        </Reveal>
        <Reveal delay={0.08}>
          <p className="text-[15px] text-muted-foreground text-center max-w-md mx-auto mb-20">
            From a single crumb to a shared loaf — three simple steps.
          </p>
        </Reveal>

        <div ref={lineRef} className="relative">
          {/* Animated connector line (md+ only) */}
          <div
            className="hidden md:block absolute top-[56px] left-[16.66%] right-[16.66%] h-px pointer-events-none"
            aria-hidden="true"
          >
            <svg
              className="absolute inset-0 w-full h-full overflow-visible"
              preserveAspectRatio="none"
              viewBox="0 0 100 1"
            >
              <motion.line
                x1="0"
                y1="0.5"
                x2="100"
                y2="0.5"
                stroke="#294152"
                strokeOpacity="0.18"
                strokeWidth="0.6"
                strokeDasharray="1.2 1.2"
                vectorEffect="non-scaling-stroke"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: reduce || lineInView ? 1 : 0 }}
                transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
              />
            </svg>

            {/* Traveling glow dot */}
            {!reduce && (
              <motion.div
                className="absolute top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#294152] shadow-[0_0_12px_rgba(41,65,82,0.6)]"
                initial={{ left: "0%", opacity: 0 }}
                animate={
                  lineInView
                    ? { left: ["0%", "100%"], opacity: [0, 1, 1, 0] }
                    : { left: "0%", opacity: 0 }
                }
                transition={{
                  duration: 2.4,
                  ease: "easeInOut",
                  delay: 1,
                  repeat: Infinity,
                  repeatDelay: 1.4,
                  times: [0, 0.1, 0.9, 1],
                }}
              />
            )}
          </div>

          <div className="grid md:grid-cols-3 gap-12 md:gap-8 text-center relative">
            {IMPACT_STEPS.map((step, i) => (
              <ImpactStep key={step.num} step={step} index={i} reduce={!!reduce} />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

function ImpactStep({
  step,
  index,
  reduce,
}: {
  step: (typeof IMPACT_STEPS)[number];
  index: number;
  reduce: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 95%", "end 5%"],
  });
  const opacity = useTransform(scrollYProgress, [0, 0.22, 0.78, 1], [0, 1, 1, 0]);
  const y = useTransform(scrollYProgress, [0, 0.22, 0.78, 1], [40, 0, 0, -24]);
  const scale = useTransform(scrollYProgress, [0, 0.22, 0.78, 1], [0.94, 1, 1, 0.97]);
  const { Icon } = step;

  const cardContent = (
    <>
      {/* Icon badge */}
      <motion.div
        initial={reduce ? { opacity: 1, scale: 1 } : { scale: 0.5, opacity: 0, rotate: -10 }}
        whileInView={{ scale: 1, opacity: 1, rotate: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ type: "spring", stiffness: 240, damping: 20, delay: 0.12 + index * 0.1 }}
        className="relative mb-6 isolate"
      >
        {/* Pulsing halo */}
        {!reduce && (
          <motion.div
            className={`absolute inset-[-6px] -z-10 rounded-2xl ${step.haloBg}/20`}
            animate={{ scale: [1, 1.35, 1], opacity: [0.6, 0, 0.6] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut", delay: index * 0.7 }}
            aria-hidden="true"
          />
        )}
        <div
          className={`w-14 h-14 rounded-2xl ${step.accentBg} ${step.glow} flex items-center justify-center`}
        >
          <Icon className={`w-6 h-6 ${step.accentText}`} strokeWidth={1.8} />
        </div>
      </motion.div>

      {/* Step label */}
      <span className="text-[11px] font-semibold tracking-[0.12em] uppercase text-muted-foreground/60 mb-2">
        Step {step.num}
      </span>

      <h3 className="text-[20px] font-bold tracking-tight text-primary mb-3 leading-snug">
        {step.title}
      </h3>
      <p className="text-[14px] text-muted-foreground leading-relaxed">
        {step.copy}
      </p>
    </>
  );

  if (reduce) {
    return (
      <div className="flex flex-col items-center text-center p-7 bg-white/60 border border-black/[0.08] rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
        {cardContent}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      style={{ opacity, y, scale }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center text-center p-7 bg-white/60 border border-black/[0.08] rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_32px_rgba(0,0,0,0.08)] hover:border-black/[0.12] transition-[box-shadow,border-color] duration-300 group"
    >
      {cardContent}
    </motion.div>
  );
}
