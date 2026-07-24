import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { Seo } from "@/components/Seo";
import { EventCard } from "@/components/EventCard";
import { useListEvents } from "@workspace/api-client-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Section } from "@/components/Section";
import { Reveal } from "@/components/Reveal";

export default function Events() {
  const { data: events, isLoading } = useListEvents();
  const [filter, setFilter] = useState<"upcoming" | "past">("upcoming");

  const filteredEvents = events?.filter(e => e.status === filter) || [];

  return (
    <PageLayout>
      <Seo 
        path="/events"
        title="Events | The Crumb Basket Foundation"
        description="Find upcoming worship nights, fundraising gatherings, and community events hosted by The Crumb Basket Foundation. Join us as we gather the crumbs together."
      />

      <Section className="pt-20 pb-12 px-6">
        <Container className="max-w-[800px]">
          <h1 className="text-[32px] sm:text-[40px] font-black tracking-tight text-primary mb-3">Discover Events</h1>
          <p className="text-[17px] text-muted-foreground max-w-2xl mb-12">
            Explore upcoming gatherings to worship, give, and serve together.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4 mb-6">
            <h2 className="text-[20px] font-extrabold text-primary tracking-tight">
              {filter === "upcoming" ? "Upcoming Events" : "Past Events"}
              <span className="block text-[13px] font-normal text-muted-foreground mt-0.5">All locations • Any category</span>
            </h2>

            <div className="flex bg-black/5 p-1 rounded-[12px]">
              <button
                onClick={() => setFilter("upcoming")}
                className={cn(
                  "px-4 py-1.5 rounded-[8px] text-[13px] font-semibold transition-all",
                  filter === "upcoming" 
                    ? "bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] text-primary" 
                    : "text-muted-foreground hover:text-primary"
                )}
              >
                Upcoming
              </button>
              <button
                onClick={() => setFilter("past")}
                className={cn(
                  "px-4 py-1.5 rounded-[8px] text-[13px] font-semibold transition-all",
                  filter === "past" 
                    ? "bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] text-primary" 
                    : "text-muted-foreground hover:text-primary"
                )}
              >
                Past
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 min-w-0">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="flex gap-4 p-2">
                  <div className="w-20 h-20 rounded-xl bg-black/5 animate-pulse shrink-0"></div>
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-3 w-24 bg-black/5 rounded animate-pulse"></div>
                    <div className="h-4 w-48 bg-black/5 rounded animate-pulse"></div>
                    <div className="h-3 w-32 bg-black/5 rounded animate-pulse"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredEvents.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 mb-16 min-w-0">
              {filteredEvents.map((event, i) => (
                <Reveal key={event.id} delay={i * 0.06} className="min-w-0">
                  <EventCard event={event} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white/40 rounded-[24px] border border-border mb-16">
              <p className="text-[15px] font-medium text-muted-foreground">No {filter} events found.</p>
            </div>
          )}

        </Container>
      </Section>
    </PageLayout>
  );
}
