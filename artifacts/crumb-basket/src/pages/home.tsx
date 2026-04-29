import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { SectionHeading } from "@/components/SectionHeading";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useGetImpactStats, useListEvents } from "@workspace/api-client-react";
import { EventCard } from "@/components/EventCard";
import { ArrowRight, HeartHandshake, Users, Globe, ChevronRight, Calendar } from "lucide-react";

import gatherImg from "@/assets/generated/gather-hero.png";
import logoLight from "@assets/Main_PNG_1777498328915.png";

export default function Home() {
  const { data: stats } = useGetImpactStats();
  const { data: events } = useListEvents();

  const upcomingEvents = events?.filter(e => e.status === "upcoming").slice(0, 3) || [];

  return (
    <PageLayout>
      <Seo 
        path="/"
        title="The Crumb Basket Foundation — Gather the crumbs. Feed the work."
        description="A Christian non-profit gathering small monthly donations ($8/month) to support Gospel ministry projects. Let nothing be wasted."
        schema={{
          "@context": "https://schema.org",
          "@type": "Organization",
          "name": "The Crumb Basket Foundation",
          "url": "https://thecrumbbasket.org",
          "logo": "https://thecrumbbasket.org/logo.png",
          "description": "Gathering small gifts to support Gospel ministry projects."
        }}
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-background pt-20 pb-32 lg:pt-32 lg:pb-40">
        <Container>
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            <div className="flex flex-col gap-8 max-w-2xl">
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-primary/5 border border-primary/10 w-fit">
                <img src={logoLight} alt="Logo" className="w-6 h-6 object-contain" />
                <span className="text-sm font-semibold tracking-wide text-primary">The Crumb Basket Foundation</span>
              </div>
              
              <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-primary leading-[1.1]">
                Gather the crumbs.<br/>
                <span className="text-secondary">Feed the work.</span>
              </h1>
              
              <p className="text-xl text-muted-foreground leading-relaxed max-w-xl">
                We believe small gifts, faithfully gathered, can fund extraordinary Gospel ministry. Join us in pooling the pieces so nothing is lost.
              </p>
              
              <div className="flex flex-wrap items-center gap-4 pt-4">
                <Button size="lg" className="rounded-full px-8 h-14 text-base shadow-md hover:shadow-lg hover:scale-[1.02] transition-all" asChild>
                  <Link href="/partner">
                    Become a Partner <HeartHandshake className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="ghost" className="rounded-full px-8 h-14 text-base hover:bg-muted" asChild>
                  <Link href="/events">
                    Explore Events <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              </div>

              <blockquote className="mt-8 border-l-2 border-secondary/30 pl-4 italic text-muted-foreground font-serif">
                "Gather the pieces that are left over. Let nothing be wasted." <br/>
                <span className="text-sm font-sans not-italic mt-1 inline-block text-muted-foreground/70">— John 6:12</span>
              </blockquote>
            </div>

            <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
              <div className="aspect-square md:aspect-[4/3] lg:aspect-square overflow-hidden rounded-[2rem] bg-muted relative shadow-2xl">
                <img 
                  src={gatherImg} 
                  alt="Hands gathering grain in a basket" 
                  className="object-cover w-full h-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/40 to-transparent"></div>
              </div>
              
              {/* Decorative elements */}
              <div className="absolute -top-6 -right-6 w-32 h-32 bg-secondary/10 rounded-full blur-2xl -z-10"></div>
              <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-primary/5 rounded-full blur-2xl -z-10"></div>
            </div>
          </div>
        </Container>
      </section>

      {/* Impact Stats */}
      <section className="py-20 bg-primary text-primary-foreground">
        <Container>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 divide-y sm:divide-y-0 sm:divide-x divide-primary-foreground/10">
            <div className="flex flex-col items-center text-center p-6 gap-3">
              <Users className="h-8 w-8 text-secondary mb-2" />
              <span className="text-4xl font-serif font-bold">{stats?.partners || "..."}</span>
              <span className="text-primary-foreground/80 font-medium">Faithful Partners</span>
            </div>
            <div className="flex flex-col items-center text-center p-6 gap-3">
              <HeartHandshake className="h-8 w-8 text-secondary mb-2" />
              <span className="text-4xl font-serif font-bold">${(stats?.crumbsGathered || 0).toLocaleString()}</span>
              <span className="text-primary-foreground/80 font-medium">Crumbs Gathered</span>
            </div>
            <div className="flex flex-col items-center text-center p-6 gap-3">
              <Globe className="h-8 w-8 text-secondary mb-2" />
              <span className="text-4xl font-serif font-bold">{stats?.ministriesSupported || "..."}</span>
              <span className="text-primary-foreground/80 font-medium">Ministries Supported</span>
            </div>
            <div className="flex flex-col items-center text-center p-6 gap-3">
              <Calendar className="h-8 w-8 text-secondary mb-2" />
              <span className="text-4xl font-serif font-bold">{stats?.eventsHosted || "..."}</span>
              <span className="text-primary-foreground/80 font-medium">Events Hosted</span>
            </div>
          </div>
        </Container>
      </section>

      {/* How it works */}
      <section className="py-24 md:py-32 bg-muted/30">
        <Container>
          <SectionHeading 
            eyebrow="The Model"
            title="How $8 makes an impact"
            subtitle="It starts with a simple commitment: the cost of a drive-thru lunch each month."
            centered
            className="mb-16"
          />

          <div className="grid md:grid-cols-3 gap-12 relative">
            {/* Connecting line on desktop */}
            <div className="hidden md:block absolute top-12 left-1/6 right-1/6 h-[2px] bg-border z-0"></div>

            <div className="flex flex-col items-center text-center relative z-10">
              <div className="w-24 h-24 rounded-full bg-background border-4 border-background shadow-lg flex items-center justify-center text-3xl font-serif font-bold text-primary mb-6">
                1
              </div>
              <h3 className="text-2xl font-bold mb-3 text-primary">Gather</h3>
              <p className="text-muted-foreground leading-relaxed">
                Partners commit to a recurring gift of just $8 per month. A small crumb individually, but powerful together.
              </p>
            </div>

            <div className="flex flex-col items-center text-center relative z-10">
              <div className="w-24 h-24 rounded-full bg-background border-4 border-background shadow-lg flex items-center justify-center text-3xl font-serif font-bold text-secondary mb-6">
                2
              </div>
              <h3 className="text-2xl font-bold mb-3 text-primary">Pool</h3>
              <p className="text-muted-foreground leading-relaxed">
                We combine these gifts into our central fund, treating every dollar with reverence and careful stewardship.
              </p>
            </div>

            <div className="flex flex-col items-center text-center relative z-10">
              <div className="w-24 h-24 rounded-full bg-background border-4 border-background shadow-lg flex items-center justify-center text-3xl font-serif font-bold text-primary mb-6">
                3
              </div>
              <h3 className="text-2xl font-bold mb-3 text-primary">Give</h3>
              <p className="text-muted-foreground leading-relaxed">
                The pooled funds are deployed as substantial grants to Gospel-centered ministries and projects.
              </p>
            </div>
          </div>

          <div className="mt-16 text-center">
            <Button variant="outline" size="lg" className="rounded-full shadow-sm hover:shadow-md transition-all" asChild>
              <Link href="/partner">See what $8 does</Link>
            </Button>
          </div>
        </Container>
      </section>

      {/* Featured Events */}
      <section className="py-24 md:py-32 bg-background">
        <Container>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <SectionHeading 
              eyebrow="Upcoming"
              title="Gather with us"
              subtitle="Join us for worship, community, and vision casting."
            />
            <Button variant="ghost" className="hidden md:flex hover:bg-muted" asChild>
              <Link href="/events">View all events <ChevronRight className="ml-1 h-4 w-4"/></Link>
            </Button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {upcomingEvents.length > 0 ? (
              upcomingEvents.map(event => (
                <EventCard key={event.id} event={event} />
              ))
            ) : (
              <div className="col-span-full py-12 text-center text-muted-foreground bg-muted/20 rounded-2xl border border-dashed">
                <p>No upcoming events currently scheduled. Check back soon!</p>
              </div>
            )}
          </div>
          
          <Button variant="ghost" className="mt-8 md:hidden w-full" asChild>
            <Link href="/events">View all events <ChevronRight className="ml-1 h-4 w-4"/></Link>
          </Button>
        </Container>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary/5 border-t border-primary/10">
        <Container>
          <div className="bg-primary rounded-[2.5rem] overflow-hidden relative shadow-xl">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-secondary via-transparent to-transparent"></div>
            <div className="px-6 py-16 md:py-24 md:px-16 lg:px-24 flex flex-col md:flex-row items-center justify-between gap-12 relative z-10">
              <div className="max-w-xl text-center md:text-left">
                <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-primary-foreground mb-6">
                  Ready to add your crumb to the basket?
                </h2>
                <p className="text-lg text-primary-foreground/80 leading-relaxed mb-8">
                  Partner with us for just $8 a month and help fund Gospel ministry that matters.
                </p>
              </div>
              <div className="shrink-0">
                <Button size="lg" className="rounded-full px-10 h-16 text-lg bg-secondary text-secondary-foreground hover:bg-secondary/90 shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all" asChild>
                  <Link href="/partner">
                    Become a Partner
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>

    </PageLayout>
  );
}

// Need Calendar icon for stats block
function CalendarIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" x2="16" y1="2" y2="6" />
      <line x1="8" x2="8" y1="2" y2="6" />
      <line x1="3" x2="21" y1="10" y2="10" />
    </svg>
  )
}
