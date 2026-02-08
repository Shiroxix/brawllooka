import { trpc } from "@/lib/trpc";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Zap, Clock, Calendar } from "lucide-react";

function formatTimeRemaining(endTime: string): string {
  const end = new Date(endTime);
  const now = new Date();
  const diffMs = end.getTime() - now.getTime();
  if (diffMs <= 0) return "Encerrado";
  const hours = Math.floor(diffMs / 3_600_000);
  const mins = Math.floor((diffMs % 3_600_000) / 60_000);
  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h`;
  }
  return `${hours}h ${mins}m`;
}

function EventCard({ event, upcoming = false }: { event: any; upcoming?: boolean }) {
  const mode = event.mode || {};
  const map = event.map || {};
  const modeColor = mode.color || "#9ab1fd";

  return (
    <div className="brawl-card p-4 flex gap-4">
      <div
        className="h-14 w-14 rounded-xl flex items-center justify-center shrink-0"
        style={{ backgroundColor: modeColor + "30" }}
      >
        {mode.imageUrl ? (
          <img
            src={mode.imageUrl}
            alt={mode.name}
            className="h-10 w-10 object-contain"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
              (e.target as HTMLImageElement).parentElement!.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${modeColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`;
            }}
          />
        ) : (
          <Zap className="h-6 w-6" style={{ color: modeColor }} />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-bold text-sm" style={{ color: modeColor }}>
            {mode.name || "Modo"}
          </h3>
          {upcoming && (
            <Badge variant="secondary" className="text-[10px]">Em breve</Badge>
          )}
        </div>
        <p className="text-sm text-foreground font-semibold truncate">{map.name || "Mapa"}</p>
        <div className="flex items-center gap-1 mt-1">
          <Clock className="h-3 w-3 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">
            {upcoming
              ? `Começa em ${formatTimeRemaining(event.startTime)}`
              : `Termina em ${formatTimeRemaining(event.endTime)}`}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Events() {
  const eventsQuery = trpc.brawl.events.useQuery(undefined, { staleTime: 600_000 });

  if (eventsQuery.isLoading) {
    return (
      <div className="container py-8">
        <Skeleton className="h-8 w-48 mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    );
  }

  const active = eventsQuery.data?.active || [];
  const upcoming = eventsQuery.data?.upcoming || [];

  return (
    <div className="container py-6">
      <h1 className="font-display text-2xl md:text-3xl tracking-wide brawl-text-gradient mb-6">
        EVENTOS
      </h1>

      {/* Active Events */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Zap className="h-5 w-5 text-brawl-green" />
          <h2 className="font-display text-lg tracking-wide">ATIVOS AGORA</h2>
          <Badge variant="secondary" className="text-xs">{active.length}</Badge>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {active.map((event: any, i: number) => (
            <EventCard key={i} event={event} />
          ))}
        </div>
      </div>

      {/* Upcoming Events */}
      {upcoming.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="h-5 w-5 text-brawl-blue" />
            <h2 className="font-display text-lg tracking-wide">PRÓXIMOS</h2>
            <Badge variant="secondary" className="text-xs">{upcoming.length}</Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {upcoming.map((event: any, i: number) => (
              <EventCard key={i} event={event} upcoming />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
