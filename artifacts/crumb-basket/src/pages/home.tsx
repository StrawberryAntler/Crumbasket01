import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useGetImpactStats, useListEvents } from "@workspace/api-client-react";
import { EventCard } from "@/components/EventCard";
import { Sparkles, Calendar, Globe, HeartHandshake, Users } from "lucide-react";

import gatherImg from "@/assets/generated/gather-hero.png";
import logoLight from "@assets/Main_PNG_1777498328915.png";

export default function Home() {
  const { data: stats } = useGetImpactStats();
  const { data: events } = useListEvents();

  const upcomingEvents = events?.filter(e => e.status === "upcoming").slice(0, 4) || [];

  return (
    <PageLayout>
      <Seo 
        path="/"
        title="The Crumb Basket Foundation — Gather the crumbs. Feed the work."
        description="A Christian non-profit gathering small monthly donations ($8/month) to support Gospel ministry projects. Let nothing be wasted."
      />

      {/* Hero Section */}
      <section className="pt-20 pb-24 lg:pt-32 lg:pb-32 px-6">
        <Container className="max-w-[1100px]">
          <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24">
            <div className="flex-1 flex flex-col items-start gap-6 max-w-xl">
              <div className="flex items-center gap-2 mb-2">
                <img src={logoLight} alt="Crumb Basket" className="h-6 w-auto" />
                <span className="text-sm font-bold text-primary tracking-tight">The Crumb Basket</span>
              </div>
              
              <h1 className="text-[56px] sm:text-[64px] lg:text-[72px] font-black tracking-[-0.03em] leading-[1.05] text-primary">
                Gather the crumbs.<br />
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#F472B6] via-[#C084FC] to-[#A855F7]">
                  Feed the work.
                </span>
              </h1>
              
              <p className="text-[17px] text-muted-foreground leading-relaxed">
                We believe small gifts, faithfully gathered, can fund extraordinary Gospel ministry. Join us in pooling the pieces so nothing is lost.
              </p>
              
              <div className="pt-2">
                <Button asChild className="rounded-[14px] px-6 h-[44px] text-[15px] font-semibold bg-primary text-primary-foreground hover:opacity-90 transition-opacity shadow-none">
                  <Link href="/partner">Become a Partner</Link>
                </Button>
              </div>
            </div>

            <div className="flex-1 relative flex justify-center lg:justify-end w-full">
              <div className="relative w-full max-w-[500px] aspect-square rounded-full overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.08)] border-[8px] border-white/40">
                <img 
                  src={gatherImg} 
                  alt="Gathering" 
                  className="object-cover w-full h-full"
                />
              </div>
              
              {/* Decorative floating elements */}
              <div className="absolute top-10 right-0 lg:-right-6 w-16 h-16 bg-white rounded-2xl shadow-[0_4px_16px_rgba(0,0,0,0.06)] border border-border flex items-center justify-center -rotate-6">
                <Sparkles className="w-6 h-6 text-[#C084FC]" />
              </div>
              <div className="absolute bottom-16 left-0 lg:-left-10 bg-white rounded-2xl p-4 shadow-[0_4px_16px_rgba(0,0,0,0.06)] border border-border rotate-3 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F5E8FF] flex items-center justify-center text-[#A855F7] font-bold">
                  $8
                </div>
                <div>
                  <div className="text-xs font-bold text-primary">Monthly Gift</div>
                  <div className="text-[10px] text-muted-foreground">Eternal Impact</div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Impact Stats - Clean inline strip */}
      <section className="py-12 border-y border-border/50 bg-white/30 backdrop-blur-sm">
        <Container className="max-w-[1000px]">
          <div className="flex flex-wrap justify-center gap-12 sm:gap-24">
            <div className="flex flex-col items-center gap-1">
              <span className="text-3xl font-bold tracking-tight text-primary">{stats?.partners || "..."}</span>
              <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5"><Users className="w-3.5 h-3.5"/> Partners</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-3xl font-bold tracking-tight text-primary">${(stats?.crumbsGathered || 0).toLocaleString()}</span>
              <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5"><HeartHandshake className="w-3.5 h-3.5"/> Gathered</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-3xl font-bold tracking-tight text-primary">{stats?.ministriesSupported || "..."}</span>
              <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5"><Globe className="w-3.5 h-3.5"/> Ministries</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-3xl font-bold tracking-tight text-primary">{stats?.eventsHosted || "..."}</span>
              <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5"/> Events</span>
            </div>
          </div>
        </Container>
      </section>

      {/* Featured Events */}
      <section className="py-24">
        <Container className="max-w-[800px]">
          <div className="flex items-end justify-between mb-8">
            <h2 className="text-[32px] font-extrabold tracking-tight text-primary">Featured Events</h2>
            <Link href="/events" className="text-[15px] font-medium text-muted-foreground hover:text-primary transition-colors">
              View all →
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-4">
            {upcomingEvents.length > 0 ? (
              upcomingEvents.map(event => (
                <EventCard key={event.id} event={event} />
              ))
            ) : (
              <div className="col-span-full py-12 text-center text-muted-foreground">
                No upcoming events currently scheduled.
              </div>
            )}
          </div>
        </Container>
      </section>

      {/* How it works */}
      <section className="py-24 bg-white/40">
        <Container className="max-w-[1000px]">
          <h2 className="text-[32px] font-extrabold tracking-tight text-primary text-center mb-16">How $8 makes an impact</h2>

          <div className="grid md:grid-cols-3 gap-12 text-center">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-[14px] bg-[#FFE8E8] flex items-center justify-center text-xl font-bold text-[#F472B6] mb-4">1</div>
              <h3 className="text-[19px] font-bold text-primary mb-2">Gather</h3>
              <p className="text-[15px] text-muted-foreground">Partners commit to a recurring gift of just $8 per month. A small crumb individually, but powerful together.</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-[14px] bg-[#F5E8FF] flex items-center justify-center text-xl font-bold text-[#C084FC] mb-4">2</div>
              <h3 className="text-[19px] font-bold text-primary mb-2">Pool</h3>
              <p className="text-[15px] text-muted-foreground">We combine these gifts into our central fund, treating every dollar with reverence and careful stewardship.</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-[14px] bg-[#E8F0FF] flex items-center justify-center text-xl font-bold text-[#60A5FA] mb-4">3</div>
              <h3 className="text-[19px] font-bold text-primary mb-2">Give</h3>
              <p className="text-[15px] text-muted-foreground">The pooled funds are deployed as substantial grants to Gospel-centered ministries and projects.</p>
            </div>
          </div>
        </Container>
      </section>

      {/* Scripture quote */}
      <section className="py-24 text-center px-6">
        <div className="max-w-2xl mx-auto">
          <p className="text-[24px] font-medium tracking-tight text-primary leading-snug mb-4">
            "Gather the pieces that are left over. Let nothing be wasted."
          </p>
          <p className="text-muted-foreground text-[15px] font-medium">— John 6:12</p>
        </div>
      </section>
    </PageLayout>
  );
}
