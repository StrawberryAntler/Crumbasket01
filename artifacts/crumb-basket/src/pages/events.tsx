import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { Seo } from "@/components/Seo";
import { EventCard } from "@/components/EventCard";
import { useListEvents } from "@workspace/api-client-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Music, Coffee, Users, Globe, BookOpen } from "lucide-react";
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
        title="Discover Events | The Crumb Basket Foundation"
        description="Explore upcoming gatherings to worship, give, and serve together."
      />

      <Section className="pt-20 pb-12 px-6">
        <Container className="max-w-[800px]">
          <h1 className="text-[32px] sm:text-[40px] font-extrabold tracking-tight text-primary mb-3">Discover Events</h1>
          <p className="text-[17px] text-muted-foreground max-w-2xl mb-12">
            Explore upcoming gatherings to worship, give, and serve together.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4 mb-6">
            <h2 className="text-[20px] font-bold text-primary tracking-tight">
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

          <Reveal>
            <h2 className="text-[20px] font-bold text-primary tracking-tight mb-6">Browse by Category</h2>
          </Reveal>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[
              { name: "Worship", count: "12", icon: <Music className="w-5 h-5 text-[#F472B6]" />, bg: "bg-[#FFE8E8]" },
              { name: "Community", count: "8", icon: <Users className="w-5 h-5 text-[#294152]" />, bg: "bg-[#E8EEF2]" },
              { name: "Vision", count: "5", icon: <Globe className="w-5 h-5 text-[#60A5FA]" />, bg: "bg-[#E8F0FF]" },
              { name: "Meals", count: "14", icon: <Coffee className="w-5 h-5 text-[#FBBF24]" />, bg: "bg-[#FEF3C7]" },
              { name: "Study", count: "6", icon: <BookOpen className="w-5 h-5 text-[#34D399]" />, bg: "bg-[#D1FAE5]" },
            ].map((c, i) => (
              <Reveal key={c.name} delay={i * 0.06}>
                <CategoryCard name={c.name} count={c.count} icon={c.icon} bg={c.bg} />
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>
    </PageLayout>
  );
}

function CategoryCard({ name, count, icon, bg }: { name: string, count: string, icon: React.ReactNode, bg: string }) {
  return (
    <div className="bg-white rounded-[16px] p-4 flex items-center gap-4 border border-border shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-shadow cursor-pointer">
      <div className={cn("w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0", bg)}>
        {icon}
      </div>
      <div>
        <div className="text-[15px] font-bold text-primary leading-tight">{name}</div>
        <div className="text-[13px] text-muted-foreground mt-0.5">{count} Events</div>
      </div>
    </div>
  );
}
