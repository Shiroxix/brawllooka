import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, Users, Swords, Crown, Medal, Search } from "lucide-react";

const COUNTRIES = [
  { value: "global", label: "Global" },
  { value: "br", label: "Brasil" },
  { value: "us", label: "EUA" },
  { value: "de", label: "Alemanha" },
  { value: "fr", label: "França" },
  { value: "es", label: "Espanha" },
  { value: "jp", label: "Japão" },
  { value: "kr", label: "Coreia do Sul" },
  { value: "cn", label: "China" },
  { value: "mx", label: "México" },
  { value: "ar", label: "Argentina" },
  { value: "gb", label: "Reino Unido" },
  { value: "ru", label: "Rússia" },
  { value: "tr", label: "Turquia" },
];

function formatNumber(n: number): string {
  return n?.toLocaleString("pt-BR") ?? "0";
}

export default function Rankings() {
  const [, navigate] = useLocation();
  const [tab, setTab] = useState("players");
  const [country, setCountry] = useState("global");
  const [selectedBrawler, setSelectedBrawler] = useState<string>("16000000"); // Shelly default

  const playersQuery = trpc.brawl.rankings.useQuery(
    { type: "players", country },
    { enabled: tab === "players", staleTime: 300_000 }
  );

  const clubsQuery = trpc.brawl.rankings.useQuery(
    { type: "clubs", country },
    { enabled: tab === "clubs", staleTime: 300_000 }
  );

  const brawlerRankQuery = trpc.brawl.brawlerRankings.useQuery(
    { brawlerId: selectedBrawler, country },
    { enabled: tab === "brawlers", staleTime: 300_000 }
  );

  const brawlersQuery = trpc.brawl.brawlers.useQuery(undefined, {
    staleTime: 3_600_000,
  });

  const brawlersList = useMemo(() => {
    const list = brawlersQuery.data?.list || [];
    return [...list].sort((a: any) => a.id === selectedBrawler ? -1 : 1);
  }, [brawlersQuery.data, selectedBrawler]);

  return (
    <div className="container py-6">
      <h1 className="font-display text-2xl md:text-3xl tracking-wide brawl-text-gradient mb-6">
        RANKINGS
      </h1>

      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        <Tabs value={tab} onValueChange={setTab} className="flex-1">
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="players" className="flex items-center gap-2">
              <Trophy className="h-4 w-4" /> Jogadores
            </TabsTrigger>
            <TabsTrigger value="clubs" className="flex items-center gap-2">
              <Users className="h-4 w-4" /> Clubes
            </TabsTrigger>
            <TabsTrigger value="brawlers" className="flex items-center gap-2">
              <Swords className="h-4 w-4" /> Brawlers
            </TabsTrigger>
          </TabsList>
        </Tabs>
        
        <div className="flex gap-2">
          {tab === "brawlers" && (
            <Select value={selectedBrawler} onValueChange={setSelectedBrawler}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Brawler" />
              </SelectTrigger>
              <SelectContent>
                {brawlersList.map((b: any) => (
                  <SelectItem key={b.id} value={b.id.toString()}>
                    {b.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          
          <Select value={country} onValueChange={setCountry}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="País" />
            </SelectTrigger>
            <SelectContent>
              {COUNTRIES.map((c) => (
                <SelectItem key={c.value} value={c.value}>
                  {c.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Players Rankings */}
      {tab === "players" && (
        <RankList 
          data={playersQuery.data?.items} 
          isLoading={playersQuery.isLoading} 
          onItemClick={(tag) => navigate(`/player/${tag.replace("#", "")}`)}
          type="player"
        />
      )}

      {/* Clubs Rankings */}
      {tab === "clubs" && (
        <RankList 
          data={clubsQuery.data?.items} 
          isLoading={clubsQuery.isLoading} 
          onItemClick={(tag) => navigate(`/club/${tag.replace("#", "")}`)}
          type="club"
        />
      )}

      {/* Brawler Rankings */}
      {tab === "brawlers" && (
        <RankList 
          data={brawlerRankQuery.data?.items} 
          isLoading={brawlerRankQuery.isLoading} 
          onItemClick={(tag) => navigate(`/player/${tag.replace("#", "")}`)}
          type="player"
        />
      )}
    </div>
  );
}

function RankList({ data, isLoading, onItemClick, type }: { data: any[], isLoading: boolean, onItemClick: (tag: string) => void, type: "player" | "club" }) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 10 }).map((_, i) => (
          <Skeleton key={i} className="h-14" />
        ))}
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        Nenhum dado encontrado.
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {data.map((item: any, i: number) => (
        <div
          key={item.tag}
          className="brawl-card p-3 flex items-center gap-3 cursor-pointer hover:border-primary/30"
          onClick={() => onItemClick(item.tag)}
        >
          <span className={`w-8 text-right font-bold text-sm ${
            i === 0 ? "text-brawl-yellow" : i === 1 ? "text-gray-400" : i === 2 ? "text-brawl-orange" : "text-muted-foreground"
          }`}>
            {i < 3 ? <Medal className="h-5 w-5 inline" /> : `#${i + 1}`}
          </span>
          
          {type === "player" && item.icon?.id && (
            <img
              src={`https://cdn.brawlify.com/profile-icons/regular/${item.icon.id}.png`}
              alt=""
              className="h-8 w-8 rounded-lg"
              onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
            />
          )}
          
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm truncate">{item.name}</p>
            {type === "player" && item.club?.name && (
              <p className="text-[10px] text-muted-foreground truncate">{item.club.name}</p>
            )}
            {type === "club" && (
              <p className="text-[10px] text-muted-foreground">
                {item.memberCount || "?"} membros
              </p>
            )}
          </div>
          
          <div className="flex items-center gap-1 shrink-0">
            <Trophy className="h-4 w-4 text-brawl-yellow" />
            <span className="font-bold text-sm">{formatNumber(item.trophies)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
