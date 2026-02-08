import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Swords, Trophy, Crown, Skull, Star, Clock } from "lucide-react";

function timeAgo(dateStr: string): string {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${mins}m atrás`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h atrás`;
  const days = Math.floor(hours / 24);
  return `${days}d atrás`;
}

function resultColor(result: string | undefined): string {
  if (result === "victory") return "text-brawl-green";
  if (result === "defeat") return "text-brawl-red";
  return "text-brawl-yellow";
}

function resultIcon(result: string | undefined) {
  if (result === "victory") return Crown;
  if (result === "defeat") return Skull;
  return Star;
}

function resultLabel(result: string | undefined): string {
  if (result === "victory") return "Vitória";
  if (result === "defeat") return "Derrota";
  return "Empate";
}

export default function PlayerBattles() {
  const { tag } = useParams<{ tag: string }>();
  const [, navigate] = useLocation();

  const battlelogQuery = trpc.brawl.battlelog.useQuery(
    { tag: tag || "" },
    { enabled: Boolean(tag), retry: 1 }
  );

  if (battlelogQuery.isLoading) {
    return (
      <div className="container py-8">
        <Skeleton className="h-8 w-48 mb-6" />
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-20 mb-3" />
        ))}
      </div>
    );
  }

  const battles = battlelogQuery.data?.items || [];

  return (
    <div className="container py-6">
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="sm" onClick={() => navigate(`/player/${tag}`)}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Perfil
        </Button>
        <h1 className="font-display text-xl tracking-wide">
          BATALHAS <span className="text-primary font-mono text-base">#{tag}</span>
        </h1>
      </div>

      {battles.length === 0 ? (
        <div className="brawl-card p-8 text-center">
          <Swords className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">Nenhuma batalha encontrada.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {battles.map((battle: any, i: number) => {
            const event = battle.event || {};
            const b = battle.battle || {};
            const result = b.result;
            const ResultIcon = resultIcon(result);
            const trophyChange = b.trophyChange;

            // Find the player's brawler
            let playerBrawler: any = null;
            const teams = b.teams || [];
            const players = b.players || [];
            const allPlayers = [...players];
            teams.forEach((team: any[]) => team.forEach((p: any) => allPlayers.push(p)));
            playerBrawler = allPlayers.find(
              (p: any) => p.tag?.replace("#", "") === tag?.toUpperCase()
            )?.brawler;

            return (
              <div key={i} className="brawl-card p-4">
                <div className="flex items-center gap-3">
                  {/* Result icon */}
                  <div className={`shrink-0 ${resultColor(result)}`}>
                    <ResultIcon className="h-8 w-8" />
                  </div>

                  {/* Brawler icon */}
                  {playerBrawler && (
                    <img
                      src={`https://cdn.brawlify.com/brawlers/borderless/${playerBrawler.id}.png`}
                      alt={playerBrawler.name}
                      className="h-12 w-12 rounded-lg object-contain shrink-0"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
                  )}

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`font-bold text-sm ${resultColor(result)}`}>
                        {resultLabel(result)}
                      </span>
                      {event.mode && (
                        <Badge variant="secondary" className="text-[10px]">
                          {event.mode}
                        </Badge>
                      )}
                      {event.map && (
                        <span className="text-xs text-muted-foreground truncate">
                          {event.map}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      {trophyChange !== undefined && (
                        <span
                          className={`text-xs font-bold flex items-center gap-1 ${
                            trophyChange > 0 ? "text-brawl-green" : trophyChange < 0 ? "text-brawl-red" : "text-muted-foreground"
                          }`}
                        >
                          <Trophy className="h-3 w-3" />
                          {trophyChange > 0 ? "+" : ""}
                          {trophyChange}
                        </span>
                      )}
                      {playerBrawler && (
                        <span className="text-xs text-muted-foreground">
                          {playerBrawler.name} (Lv.{playerBrawler.power || "?"})
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Time */}
                  <div className="text-right shrink-0">
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {battle.battleTime ? timeAgo(battle.battleTime) : "?"}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
