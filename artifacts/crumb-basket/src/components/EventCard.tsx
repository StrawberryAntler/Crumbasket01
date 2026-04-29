import { Event } from "@workspace/api-client-react";
import { format, parseISO } from "date-fns";
import { Link } from "wouter";

interface EventCardProps {
  event: Event;
}

export function EventCard({ event }: EventCardProps) {
  return (
    <Link href={`/events/${event.id}`}>
      <div className="flex items-center gap-4 p-2 rounded-2xl hover:bg-white/50 transition-colors cursor-pointer group">
        <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-white border shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <img
            src={event.imageUrl || "/opengraph.jpg"}
            alt={event.title}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-xs font-semibold text-muted-foreground mb-0.5">
            {format(parseISO(event.startsAt), "EEEE, h:mm a")}
          </span>
          <h3 className="font-bold text-[15px] text-primary truncate leading-snug">
            {event.title}
          </h3>
          <span className="text-sm text-muted-foreground truncate mt-0.5">
            {event.venue || event.location}
          </span>
        </div>
      </div>
    </Link>
  );
}
