import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { Seo } from "@/components/Seo";
import { Button } from "@/components/ui/button";
import { useGetEvent, getGetEventQueryKey } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { format, parseISO } from "date-fns";
import { ArrowLeft, Calendar, MapPin, Ticket, User, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function EventDetail() {
  const params = useParams();
  const id = Number(params.id);

  const { data: event, isLoading, error } = useGetEvent(id, { 
    query: { enabled: !!id, queryKey: getGetEventQueryKey(id) } 
  });

  if (isLoading) {
    return (
      <PageLayout>
        <Container className="py-24">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-muted rounded w-24"></div>
            <div className="aspect-[21/9] bg-muted rounded-3xl w-full"></div>
            <div className="h-12 bg-muted rounded w-1/2"></div>
            <div className="h-4 bg-muted rounded w-full"></div>
          </div>
        </Container>
      </PageLayout>
    );
  }

  if (error || !event) {
    return (
      <PageLayout>
        <Container className="py-32 text-center">
          <h2 className="text-2xl font-bold mb-4">Event not found</h2>
          <Button asChild>
            <Link href="/events">Back to Events</Link>
          </Button>
        </Container>
      </PageLayout>
    );
  }

  const isPast = event.status === "past";

  return (
    <PageLayout>
      <Seo 
        path={`/events/${event.id}`}
        title={`${event.title} | The Crumb Basket Foundation`}
        description={event.description.substring(0, 150) + "..."}
        schema={{
          "@context": "https://schema.org",
          "@type": "Event",
          "name": event.title,
          "startDate": event.startsAt,
          "endDate": event.endsAt,
          "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
          "eventStatus": "https://schema.org/EventScheduled",
          "location": {
            "@type": "Place",
            "name": event.venue,
            "address": {
              "@type": "PostalAddress",
              "addressLocality": event.location
            }
          },
          "image": [event.imageUrl || "https://thecrumbbasket.org/opengraph.jpg"],
          "description": event.description
        }}
      />

      <section className="py-8 border-b">
        <Container>
          <Link href="/events" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to events
          </Link>
        </Container>
      </section>

      <section className="py-12 md:py-20 bg-background">
        <Container>
          <div className="max-w-4xl mx-auto">
            <div className="mb-8 flex gap-3">
              <Badge variant="secondary" className="bg-primary/5 text-primary border-primary/10 text-sm px-3 py-1">
                {event.category}
              </Badge>
              {isPast && (
                <Badge variant="outline" className="text-sm px-3 py-1">
                  Past Event
                </Badge>
              )}
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-primary mb-8 leading-tight">
              {event.title}
            </h1>

            <div className="aspect-[16/9] overflow-hidden rounded-[2rem] mb-12 shadow-lg bg-muted">
              <img 
                src={event.imageUrl || "/opengraph.jpg"} 
                alt={event.title} 
                className="w-full h-full object-cover"
              />
            </div>

            <div className="grid md:grid-cols-3 gap-12">
              <div className="md:col-span-2 prose prose-lg prose-headings:font-serif prose-headings:text-primary prose-a:text-secondary max-w-none text-muted-foreground">
                <p className="whitespace-pre-wrap">{event.description}</p>
              </div>

              <div className="space-y-8">
                <div className="bg-muted/30 rounded-2xl p-6 border space-y-6">
                  <div className="flex gap-4">
                    <Calendar className="h-6 w-6 text-secondary shrink-0" />
                    <div>
                      <h3 className="font-semibold text-primary mb-1">Date & Time</h3>
                      <p className="text-muted-foreground text-sm">
                        {format(parseISO(event.startsAt), "EEEE, MMMM d, yyyy")}
                        <br/>
                        {format(parseISO(event.startsAt), "h:mm a")} - {format(parseISO(event.endsAt), "h:mm a")}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <MapPin className="h-6 w-6 text-secondary shrink-0" />
                    <div>
                      <h3 className="font-semibold text-primary mb-1">Location</h3>
                      <p className="text-muted-foreground text-sm">
                        <span className="block font-medium">{event.venue}</span>
                        {event.location}
                      </p>
                    </div>
                  </div>

                  {event.artist && (
                    <div className="flex gap-4">
                      <User className="h-6 w-6 text-secondary shrink-0" />
                      <div>
                        <h3 className="font-semibold text-primary mb-1">Featuring</h3>
                        <p className="text-muted-foreground text-sm">{event.artist}</p>
                      </div>
                    </div>
                  )}
                  
                  {!isPast && event.ticketUrl && (
                    <div className="pt-4 border-t">
                      <Button asChild className="w-full rounded-full h-12 shadow-md hover:scale-[1.02] transition-transform">
                        <a href={event.ticketUrl} target="_blank" rel="noopener noreferrer">
                          <Ticket className="mr-2 h-5 w-5" />
                          Get Tickets
                        </a>
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </PageLayout>
  );
}
