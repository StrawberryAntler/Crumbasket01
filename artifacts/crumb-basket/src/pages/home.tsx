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
import { Typewriter } from "@/components/Typewriter";
import { Calendar, Globe, HeartHandshake, Users } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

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

          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4">
            {upcomingEvents.length > 0 ? (
              upcomingEvents.map((event, i) => (
                <Reveal key={event.id} delay={i * 0.06}>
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
      <Section className="py-24 bg-white/40">
        <Container className="max-w-[1000px]">
          <Reveal>
            <h2 className="text-[32px] font-extrabold tracking-tight text-primary text-center mb-16">
              How $8 makes an impact
            </h2>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-12 text-center">
            {[
              {
                num: "1",
                title: "Gather",
                copy: "Partners commit to a recurring gift of just $8 per month. A small crumb individually, but powerful together.",
                bg: "bg-[#FFE8E8]",
                color: "text-[#F472B6]",
              },
              {
                num: "2",
                title: "Pool",
                copy: "We combine these gifts into our central fund, treating every dollar with reverence and careful stewardship.",
                bg: "bg-[#E8EEF2]",
                color: "text-[#294152]",
              },
              {
                num: "3",
                title: "Give",
                copy: "The pooled funds are deployed as substantial grants to Gospel-centered ministries and projects.",
                bg: "bg-[#E8F0FF]",
                color: "text-[#60A5FA]",
              },
            ].map((step, i) => (
              <Reveal key={step.num} delay={i * 0.1}>
                <div className="flex flex-col items-center group">
                  <div
                    className={`w-12 h-12 rounded-[14px] ${step.bg} flex items-center justify-center text-xl font-bold ${step.color} mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
                  >
                    {step.num}
                  </div>
                  <h3 className="text-[19px] font-bold text-primary mb-2">{step.title}</h3>
                  <p className="text-[15px] text-muted-foreground">{step.copy}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* Scripture quote */}
      <Section className="py-24 text-center px-6">
        <div className="max-w-2xl mx-auto">
          <p className="text-[24px] font-medium tracking-tight text-primary leading-snug mb-4 min-h-[2.6em]">
            <Typewriter
              text={'"Gather the pieces that are left over. Let nothing be wasted."'}
              speed={42}
              startDelay={200}
            />
          </p>
          <Reveal delay={0.2}>
            <p className="text-muted-foreground text-[15px] font-medium">— John 6:12</p>
          </Reveal>
        </div>
      </Section>
    </PageLayout>
  );
}
