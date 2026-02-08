import { trpc } from "@/lib/trpc";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Zap, Clock, Trophy, TrendingUp, Map as MapIcon } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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

function MapStatsDialog({ mapId, mapName, mapImageUrl, onClose }: { mapId: number; mapName: string; mapImageUrl?: string; onClose: () => void }) {
  const mapStatsQuery = trpc.brawl.mapStats.useQuery({ mapId }, { enabled: !!mapId });
  const brawlersQuery = trpc.brawl.brawlers.useQuery(undefined, { staleTime: 3_600_000 });

  const getBrawlerInfo = (brawlerId: number) => {
    if (!brawlersQuery.data?.list) return null;
    return brawlersQuery.data.list.find((b: any) => b.id === brawlerId);
  };

  const topBrawlers = mapStatsQuery.data?.stats
    ?.filter((stat: any) => stat.useRate >= 0.5 && stat.count >= 1000)
    ?.sort((a: any, b: any) => b.winRate - a.winRate)
    ?.slice(0, 10) || [];

  return (
    <Dialog open={!!mapId} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0 gap-0 border-none bg-background/95 backdrop-blur-xl">
        <div className="relative h-48 w-full overflow-hidden">
          {mapImageUrl ? (
            <img src={mapImageUrl} alt={mapName} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-accent flex items-center justify-center">
              <MapIcon className="h-12 w-12 text-muted-foreground" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
          <div className="absolute bottom-4 left-6">
            <h2 className="font-display text-2xl tracking-wide text-white drop-shadow-lg">
              {mapName}
            </h2>
          </div>
        </div>

        <div className="p-6">
          {mapStatsQuery.isLoading || brawlersQuery.isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : topBrawlers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>Estatísticas não disponíveis para este mapa.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-4">
                <Trophy className="h-5 w-5 text-yellow-500" />
                <h3 className="font-display text-lg tracking-wide">MELHORES BRAWLERS</h3>
              </div>

              {topBrawlers.map((stat: any, index: number) => {
                const brawler = getBrawlerInfo(stat.brawler);
                if (!brawler) return null;

                return (
                  <div
                    key={stat.brawler}
                    className="brawl-card p-3 flex items-center gap-3 hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">
                      #{index + 1}
                    </div>
                    
                    <div className="h-12 w-12 rounded-lg overflow-hidden shrink-0">
                      <img
                        src={`https://cdn.brawlify.com/brawlers/borderless/${stat.brawler}.png`}
                        alt={brawler.name}
                        className="h-full w-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).src = brawler.imageUrl; }}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm truncate">{brawler.name}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{stat.count.toLocaleString()} batalhas</span>
                        <span>•</span>
                        <span>{stat.useRate.toFixed(1)}% uso</span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <div className="flex items-center gap-1">
                        <TrendingUp className="h-4 w-4 text-green-500" />
                        <span className="font-bold text-green-500">
                          {stat.winRate.toFixed(1)}%
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">Win Rate</span>
                    </div>
                  </div>
                );
              })}

              {mapStatsQuery.data?.dataUpdated && (
                <p className="text-xs text-muted-foreground text-center mt-4">
                  Atualizado em {new Date(mapStatsQuery.data.dataUpdated * 1000).toLocaleString('pt-BR')}
                </p>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function EventCard({ event }: { event: any }) {
  const [selectedMapId, setSelectedMapId] = useState<number | null>(null);
  const mode = event.mode || {};
  const map = event.map || {};
  const modeColor = mode.color || "#9ab1fd";

  return (
    <>
      <div
        className="brawl-card overflow-hidden cursor-pointer group hover:border-primary/50 transition-all"
        onClick={() => map.id && setSelectedMapId(map.id)}
      >
        <div className="relative h-32 w-full">
          {map.imageUrl ? (
            <img src={map.imageUrl} alt={map.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <div className="w-full h-full bg-accent flex items-center justify-center">
              <MapIcon className="h-8 w-8 text-muted-foreground" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute top-3 left-3">
            <div 
              className="h-10 w-10 rounded-lg flex items-center justify-center bg-black/40 backdrop-blur-md border border-white/10"
            >
              <img src={mode.imageUrl} alt="" className="h-7 w-7 object-contain" />
            </div>
          </div>
          <div className="absolute bottom-3 left-3 right-3">
            <h3 className="font-display text-lg text-white truncate drop-shadow-md">
              {map.name || "Mapa"}
            </h3>
            <div className="flex items-center justify-between mt-0.5">
              <p className="text-[10px] font-bold text-white/80 uppercase tracking-wider" style={{ color: modeColor }}>
                {mode.name || "Modo"}
              </p>
              <div className="flex items-center gap-1 text-white/70">
                <Clock className="h-3 w-3" />
                <span className="text-[10px] font-semibold">
                  {formatTimeRemaining(event.endTime)}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="p-3 flex items-center justify-between bg-secondary/30">
          <div className="flex items-center gap-1">
            <Trophy className="h-3 w-3 text-brawl-yellow" />
            <span className="text-[10px] font-bold">VER MELHORES BRAWLERS</span>
          </div>
          <Badge variant="outline" className="text-[9px] h-5">Stats</Badge>
        </div>
      </div>

      {selectedMapId && (
        <MapStatsDialog
          mapId={selectedMapId}
          mapName={map.name || "Mapa"}
          mapImageUrl={map.imageUrl}
          onClose={() => setSelectedMapId(null)}
        />
      )}
    </>
  );
}

export default function MapsEvents() {
  const eventsQuery = trpc.brawl.events.useQuery(undefined, { staleTime: 600_000 });

  if (eventsQuery.isLoading) {
    return (
      <div className="container py-8">
        <Skeleton className="h-8 w-48 mb-6" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      </div>
    );
  }

  const active = eventsQuery.data?.active || [];

  return (
    <div className="container py-6">
      <h1 className="font-display text-2xl md:text-3xl tracking-wide brawl-text-gradient mb-6">
        MAPAS/EVENTOS
      </h1>

      <div className="mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Zap className="h-5 w-5 text-brawl-green" />
          <h2 className="font-display text-lg tracking-wide uppercase">Eventos Ativos</h2>
          <Badge variant="secondary" className="text-xs">{active.length}</Badge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {active.map((event: any, i: number) => (
            <EventCard key={i} event={event} />
          ))}
        </div>
      </div>
    </div>
  );
}
