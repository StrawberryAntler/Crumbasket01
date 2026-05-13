import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { useGetEvent, getGetEventQueryKey } from "@workspace/api-client-react";
import { Link, useParams } from "wouter";
import { format, parseISO } from "date-fns";
import { ArrowLeft, MapPin, CalendarClock, User } from "lucide-react";
import { Section } from "@/components/Section";

export default function EventDetail() {
  const params = useParams();
  const id = Number(params.id);

  const { data: event, isLoading, error } = useGetEvent(id, { 
    query: { enabled: !!id, queryKey: getGetEventQueryKey(id) } 
  });

  if (isLoading) {
    return (
      <PageLayout>
        <Container className="max-w-[700px] py-20">
          <div className="animate-pulse space-y-6">
            <div className="aspect-[2/1] bg-black/5 rounded-[24px] w-full"></div>
            <div className="h-10 bg-black/5 rounded w-2/3"></div>
            <div className="h-4 bg-black/5 rounded w-full"></div>
            <div className="h-4 bg-black/5 rounded w-full"></div>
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
          <p className="text-muted-foreground">The event you are looking for does not exist.</p>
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

          <div className="bg-white rounded-[24px] border border-border shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
            <div className="aspect-[2/1] overflow-hidden bg-black/5">
              <img 
                src={event.imageUrl || "/opengraph.jpg"} 
                alt={event.title} 
                className="w-full h-full object-cover"
              />
            </div>
            
            <div className="p-8 md:p-10">
              <div className="mb-6">
                <div className="text-[13px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  {format(parseISO(event.startsAt), "EEEE, MMM d")}
                </div>
                <h1 className="text-[32px] md:text-[40px] font-extrabold tracking-tight text-primary leading-tight">
                  {event.title}
                </h1>
              </div>

              <div className="flex flex-col sm:flex-row gap-6 border-y border-border py-6 mb-8">
                <div className="flex-1 flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center shrink-0">
                    <CalendarClock className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-[15px] font-bold text-primary">
                      {format(parseISO(event.startsAt), "h:mm a")} - {format(parseISO(event.endsAt), "h:mm a")}
                    </div>
                    <div className="text-[13px] text-muted-foreground">
                      {format(parseISO(event.startsAt), "MMMM d, yyyy")}
                    </div>
                  </div>
                </div>

                <div className="flex-1 flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-[15px] font-bold text-primary line-clamp-1">{event.venue}</div>
                    <div className="text-[13px] text-muted-foreground line-clamp-1">{event.location}</div>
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
                    <div className="text-[15px] font-bold text-primary">{event.artist}</div>
                  </div>
                </div>
              )}

              <div className="prose prose-p:text-[17px] prose-p:leading-relaxed prose-p:text-muted-foreground max-w-none mb-10">
                <p className="whitespace-pre-wrap">{event.description}</p>
              </div>

              {!isPast && event.ticketUrl && (
                <Button asChild className="w-full rounded-[14px] h-[52px] text-[16px] font-semibold bg-primary text-primary-foreground hover:opacity-90 shadow-none mb-3">
                  <a href={event.ticketUrl} target="_blank" rel="noopener noreferrer">
                    Register for Event
                  </a>
                </Button>
              )}
              {isPast && (
                <div className="w-full rounded-[14px] h-[52px] flex items-center justify-center text-[16px] font-semibold bg-black/5 text-muted-foreground mb-3">
                  This event has passed
                </div>
              )}
              <Button asChild className="w-full rounded-[14px] h-[52px] text-[16px] font-semibold bg-primary text-primary-foreground hover:opacity-90 shadow-none">
                <a href="https://donate.stripe.com/28EcN63ohbDL6gB6xQ24001" target="_blank" rel="noopener noreferrer">
                  Donate
                </a>
              </Button>
            </div>
          </div>

        </Container>
      </Section>
    </PageLayout>
  );
}
