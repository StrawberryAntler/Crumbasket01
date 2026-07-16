import { Event } from "@workspace/api-client-react";
import { formatInTimeZone } from "date-fns-tz";
import { Link } from "wouter";
import { useState } from "react";
import { cn } from "@/lib/utils";

const fmtCT = (iso: string, fmt: string) => formatInTimeZone(new Date(iso), "America/Chicago", fmt);

interface EventCardProps {
  event: Event;
}

export function EventCard({ event }: EventCardProps) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const fallback = "/event-images/worship.png";
  const src = imgError ? fallback : (event.imageUrl || fallback);

  if (event.ticketUrl) {
    return (
      <a href={event.ticketUrl} target="_blank" rel="noopener noreferrer" className="block w-full min-w-0">
        <div className="flex items-center gap-4 p-3 rounded-2xl border border-black/[0.08] bg-white/40 hover:bg-white/80 hover:border-black/[0.12] transition-all duration-300 cursor-pointer group hover:-translate-y-0.5 hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] w-full min-w-0">
          <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-gradient-to-br from-[#E8EEF2] to-[#FFE8E8] border border-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            {!imgLoaded && (
              <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#E8EEF2] to-[#FFE8E8]" />
            )}
            <img
              src={src}
              alt=""
              loading="lazy"
              onLoad={() => setImgLoaded(true)}
              onError={() => { setImgError(true); setImgLoaded(true); }}
              className={cn("w-full h-full object-cover transition-all duration-500 group-hover:scale-105", imgLoaded ? "opacity-100" : "opacity-0")}
            />
          </div>
          <div className="flex flex-col min-w-0 flex-1">
            <span className="text-xs font-semibold text-muted-foreground mb-0.5">
              {fmtCT(event.startsAt, "EEE, MMM d • h:mm a")}
            </span>
            <h3 className="font-bold text-[15px] text-primary truncate leading-snug group-hover:text-[#294152] transition-colors duration-200">
              {event.title}
            </h3>
            <span className="text-sm text-muted-foreground truncate mt-0.5">
              {event.venue || event.location}
            </span>
          </div>
        </div>
      </a>
    );
  }

  return (
    <Link href={`/events/${event.id}`} className="block w-full min-w-0">
      <div className="flex items-center gap-4 p-3 rounded-2xl border border-black/[0.08] bg-white/40 hover:bg-white/80 hover:border-black/[0.12] transition-all duration-300 cursor-pointer group hover:-translate-y-0.5 hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] w-full min-w-0">
        <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-gradient-to-br from-[#E8EEF2] to-[#FFE8E8] border border-black/[0.06] shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          {!imgLoaded && (
            <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#E8EEF2] to-[#FFE8E8]" />
          )}
          <img
            src={src}
            alt=""
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
            onError={() => {
              setImgError(true);
              setImgLoaded(true);
            }}
            className={cn(
              "w-full h-full object-cover transition-all duration-500 group-hover:scale-105",
              imgLoaded ? "opacity-100" : "opacity-0"
            )}
          />
        </div>
        <div className="flex flex-col min-w-0 flex-1">
          <span className="text-xs font-semibold text-muted-foreground mb-0.5">
            {fmtCT(event.startsAt, "EEE, MMM d • h:mm a")}
          </span>
          <h3 className="font-bold text-[15px] text-primary truncate leading-snug group-hover:text-[#294152] transition-colors duration-200">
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
