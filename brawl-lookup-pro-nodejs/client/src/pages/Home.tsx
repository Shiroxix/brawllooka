import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Swords, Trophy, Users, Zap, ArrowRight, Hash, Info } from "lucide-react";
import { toast } from "sonner";

function normalizeTag(raw: string): string {
  return raw.trim().toUpperCase().replace(/^#/, "").replace(/O/g, "0");
}

export default function Home() {
  const [, navigate] = useLocation();
  const [searchTag, setSearchTag] = useState("");
  const [searchType, setSearchType] = useState<"player" | "club">("player");

  const eventsQuery = trpc.brawl.events.useQuery(undefined, { staleTime: 600_000 });

  const handleSearch = () => {
    const tag = normalizeTag(searchTag);
    if (!tag || tag.length < 3) {
      toast.error("Digite uma tag válida (mínimo 3 caracteres)");
      return;
    }
    if (searchType === "player") {
      navigate(`/player/${tag}`);
    } else {
      navigate(`/club/${tag}`);
    }
  };

  const activeEvents = eventsQuery.data?.active || [];

  return (
    <div className="brawl-gradient min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="container py-12 md:py-20">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="font-display text-4xl md:text-6xl tracking-wide brawl-text-gradient mb-4">
            BRAWL LOOKUP
          </h1>
          <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
            Consulte perfis de jogadores, clubes, rankings e acompanhe seus favoritos no Brawl Stars.
          </p>

          {/* Search Box */}
          <div className="brawl-card p-6 max-w-xl mx-auto">
            <div className="flex gap-2 mb-4">
              <Button
                variant={searchType === "player" ? "default" : "outline"}
                size="sm"
                onClick={() => setSearchType("player")}
                className="flex-1 font-bold"
              >
                <Swords className="h-4 w-4 mr-2" />
                Jogador
              </Button>
              <Button
                variant={searchType === "club" ? "default" : "outline"}
                size="sm"
                onClick={() => setSearchType("club")}
                className="flex-1 font-bold"
              >
                <Users className="h-4 w-4 mr-2" />
                Clube
              </Button>
            </div>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={searchType === "player" ? "Ex: P90RJJY0Y" : "Ex: 2LQRR9J"}
                  value={searchTag}
                  onChange={(e) => setSearchTag(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="pl-9 bg-background/50 border-border/50 h-12 text-base font-semibold"
                />
              </div>
              <Button onClick={handleSearch} size="lg" className="px-6 font-bold">
                <Search className="h-5 w-5" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              Digite a tag sem o # — exemplo: P90RJJY0Y
            </p>
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="container pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
          <Card
            className="brawl-card cursor-pointer group"
            onClick={() => navigate("/rankings")}
          >
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-brawl-yellow/15 flex items-center justify-center shrink-0">
                <Trophy className="h-6 w-6 text-brawl-yellow" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-sm">Rankings</h3>
                <p className="text-xs text-muted-foreground">Top jogadores e clubes</p>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </CardContent>
          </Card>
          <Card
            className="brawl-card cursor-pointer group"
            onClick={() => navigate("/events")}
          >
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-brawl-purple/15 flex items-center justify-center shrink-0">
                <Zap className="h-6 w-6 text-brawl-purple-light" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-sm">Eventos</h3>
                <p className="text-xs text-muted-foreground">Rotação de mapas</p>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </CardContent>
          </Card>
          <Card
            className="brawl-card cursor-pointer group"
            onClick={() => {
              setSearchType("player");
              document.querySelector("input")?.focus();
            }}
          >
            <CardContent className="p-5 flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-brawl-blue/15 flex items-center justify-center shrink-0">
                <Search className="h-6 w-6 text-brawl-blue" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-sm">Buscar</h3>
                <p className="text-xs text-muted-foreground">Jogadores e clubes</p>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Active Events Preview */}
      {activeEvents.length > 0 && (
        <section className="container pb-12">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl tracking-wide text-foreground">
                EVENTOS ATIVOS
              </h2>
              <Button variant="ghost" size="sm" onClick={() => navigate("/events")} className="text-primary">
                Ver todos <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {activeEvents.slice(0, 8).map((event: any, i: number) => (
                <div key={i} className="brawl-card p-3 text-center">
                  <div
                    className="h-10 w-10 rounded-lg mx-auto mb-2 flex items-center justify-center"
                    style={{ backgroundColor: event.mode?.color || "#9ab1fd" }}
                  >
                    <Zap className="h-5 w-5 text-white" />
                  </div>
                  <p className="text-xs font-bold truncate">{event.mode?.name || "Evento"}</p>
                  <p className="text-[10px] text-muted-foreground truncate">
                    {event.map?.name || "Mapa"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
