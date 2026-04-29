import { Event } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter, CardHeader } from "./ui/card";
import { Badge } from "./ui/badge";
import { MapPin, Calendar } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Link } from "wouter";

interface EventCardProps {
  event: Event;
}

export function EventCard({ event }: EventCardProps) {
  const isPast = event.status === "past";

  return (
    <Link href={`/events/${event.id}`}>
      <Card className="overflow-hidden h-full flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-secondary/50 group cursor-pointer border-border/60 bg-card/50 backdrop-blur-sm">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <img
            src={event.imageUrl || "/opengraph.jpg"}
            alt={event.title}
            className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute top-4 right-4 flex gap-2">
            <Badge variant="secondary" className="bg-background/90 text-primary hover:bg-background/90 backdrop-blur-md shadow-sm font-medium">
              {event.category}
            </Badge>
            {isPast && (
              <Badge variant="outline" className="bg-background/90 text-muted-foreground backdrop-blur-md shadow-sm">
                Past
              </Badge>
            )}
          </div>
        </div>
        
        <CardHeader className="p-6 pb-4">
          <h3 className="font-serif text-2xl font-bold leading-tight text-primary group-hover:text-secondary transition-colors line-clamp-2">
            {event.title}
          </h3>
          <p className="text-muted-foreground font-medium mt-2">{event.artist}</p>
        </CardHeader>
        
        <CardContent className="p-6 pt-0 flex-1">
          <div className="flex flex-col gap-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0 text-secondary" />
              <span>{format(parseISO(event.startsAt), "MMM d, yyyy • h:mm a")}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-secondary" />
              <span className="line-clamp-1">{event.venue}, {event.location}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
