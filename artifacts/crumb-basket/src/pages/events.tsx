import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { SectionHeading } from "@/components/SectionHeading";
import { Seo } from "@/components/Seo";
import { EventCard } from "@/components/EventCard";
import { useListEvents } from "@workspace/api-client-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function Events() {
  const { data: events, isLoading } = useListEvents();
  const [filter, setFilter] = useState<"upcoming" | "past">("upcoming");

  const filteredEvents = events?.filter(e => e.status === filter) || [];

  return (
    <PageLayout>
      <Seo 
        path="/events"
        title="Events | The Crumb Basket Foundation"
        description="Join us for upcoming worship nights, community meals, and vision gatherings."
      />

      <section className="pt-24 pb-12 bg-background">
        <Container>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b pb-8">
            <SectionHeading 
              title="Events"
              subtitle="Gather with us for worship, community, and connection."
            />
            
            <div className="flex bg-muted p-1 rounded-full w-fit">
              <button
                onClick={() => setFilter("upcoming")}
                className={cn(
                  "px-6 py-2 rounded-full text-sm font-medium transition-all",
                  filter === "upcoming" 
                    ? "bg-background shadow-sm text-primary" 
                    : "text-muted-foreground hover:text-primary"
                )}
              >
                Upcoming
              </button>
              <button
                onClick={() => setFilter("past")}
                className={cn(
                  "px-6 py-2 rounded-full text-sm font-medium transition-all",
                  filter === "past" 
                    ? "bg-background shadow-sm text-primary" 
                    : "text-muted-foreground hover:text-primary"
                )}
              >
                Past
              </button>
            </div>
          </div>
        </Container>
      </section>

      <section className="py-12 bg-background pb-32">
        <Container>
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map(i => (
                <div key={i} className="rounded-xl border bg-card/50 overflow-hidden">
                  <div className="aspect-[4/3] bg-muted animate-pulse"></div>
                  <div className="p-6 space-y-4">
                    <div className="h-6 bg-muted animate-pulse rounded w-3/4"></div>
                    <div className="h-4 bg-muted animate-pulse rounded w-1/2"></div>
                    <div className="h-4 bg-muted animate-pulse rounded w-2/3 mt-4"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredEvents.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredEvents.map(event => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <div className="text-center py-24 bg-muted/20 rounded-3xl border border-dashed">
              <h3 className="text-xl font-serif text-primary mb-2">No events found</h3>
              <p className="text-muted-foreground">There are no {filter} events to display.</p>
            </div>
          )}
        </Container>
      </section>
    </PageLayout>
  );
}
