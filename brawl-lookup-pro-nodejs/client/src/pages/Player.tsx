import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Trophy,
  Swords,
  Star,
  Heart,
  HeartOff,
  ArrowLeft,
  Shield,
  Zap,
  Crown,
  Target,
  TrendingUp,
  BarChart3,
  LayoutGrid,
} from "lucide-react";
import { toast } from "sonner";
import { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

function formatNumber(n: number): string {
  return n?.toLocaleString("pt-BR") ?? "0";
}

export default function Player() {
  const { tag } = useParams<{ tag: string }>();
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();
  const [viewMode, setViewMode] = useState<"grid" | "stats">("grid");

  const playerQuery = trpc.brawl.player.useQuery(
    { tag: tag || "" },
    { enabled: Boolean(tag), retry: 1 }
  );

  const favCheck = trpc.favorites.check.useQuery(
    { type: "player", tag: tag || "" },
    { enabled: Boolean(tag) && isAuthenticated }
  );

  const addFav = trpc.favorites.add.useMutation({
    onSuccess: () => {
      favCheck.refetch();
      toast.success("Adicionado aos favoritos!");
    },
  });

  const removeFav = trpc.favorites.remove.useMutation({
    onSuccess: () => {
      favCheck.refetch();
      toast.success("Removido dos favoritos");
    },
  });

  const player = playerQuery.data;
  const isFav = favCheck.data?.isFavorite;

  const toggleFavorite = () => {
    if (!isAuthenticated) {
      toast.error("Faça login para salvar favoritos");
      return;
    }
    if (isFav) {
      removeFav.mutate({ type: "player", tag: tag || "" });
    } else {
      addFav.mutate({
        type: "player",
        tag: tag || "",
        name: player?.name,
        trophies: player?.trophies,
        icon: player?.icon?.id ? `https://cdn.brawlify.com/profile-icons/regular/${player.icon.id}.png` : undefined,
      });
    }
  };

  const chartData = useMemo(() => {
    if (!player?.brawlers) return [];
    return [...player.brawlers]
      .sort((a: any, b: any) => b.trophies - a.trophies)
      .slice(0, 10)
      .map((b: any) => ({
        name: b.name,
        trophies: b.trophies,
        color: b.trophies > 750 ? "#ffcc00" : b.trophies > 500 ? "#00ff00" : "#00ccff"
      }));
  }, [player]);

  if (playerQuery.isLoading) {
    return (
      <div className="container py-8">
        <Skeleton className="h-8 w-48 mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-64 col-span-1" />
          <Skeleton className="h-64 col-span-2" />
        </div>
      </div>
    );
  }

  if (playerQuery.isError || !player) {
    return (
      <div className="container py-16 text-center">
        <div className="brawl-card p-8 max-w-md mx-auto">
          <Target className="h-16 w-16 text-destructive mx-auto mb-4" />
          <h2 className="font-display text-2xl mb-2 uppercase">Jogador não encontrado</h2>
          <p className="text-muted-foreground mb-6">
            A tag <span className="font-mono text-primary">#{tag}</span> não foi encontrada. Verifique se está correta.
          </p>
          <Button onClick={() => navigate("/")} variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" /> Voltar
          </Button>
        </div>
      </div>
    );
  }

  const iconUrl = player.icon?.id
    ? `https://cdn.brawlify.com/profile-icons/regular/${player.icon.id}.png`
    : null;

  const brawlers = player.brawlers || [];
  const sortedBrawlers = [...brawlers].sort((a: any, b: any) => b.trophies - a.trophies);

  return (
    <div className="container py-6">
      {/* Back button */}
      <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-2" /> Voltar
      </Button>

      {/* Player Header */}
      <div className="brawl-card p-6 mb-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Trophy className="h-32 w-32" />
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 relative z-10">
          <div className="relative">
            {iconUrl && (
              <img src={iconUrl} alt="icon" className="h-24 w-24 rounded-2xl border-4 border-primary/20 shadow-xl" />
            )}
            <div className="absolute -bottom-2 -right-2 bg-brawl-yellow text-black font-bold text-xs px-2 py-0.5 rounded-full border-2 border-background">
              LVL {player.expLevel}
            </div>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-display text-3xl md:text-4xl tracking-wide brawl-text-gradient">
                {player.name}
              </h1>
              <Badge variant="secondary" className="font-mono text-xs px-3">
                #{tag}
              </Badge>
            </div>
            <div className="flex items-center gap-4 mt-2 flex-wrap">
              {player.club?.name && (
                <div 
                  className="flex items-center gap-1.5 text-sm text-brawl-blue font-bold cursor-pointer hover:underline"
                  onClick={() => {
                    const clubTag = player.club?.tag?.replace("#", "");
                    if (clubTag) navigate(`/club/${clubTag}`);
                  }}
                >
                  <Shield className="h-4 w-4" />
                  {player.club.name}
                </div>
              )}
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <TrendingUp className="h-4 w-4" />
                Meta: {Math.round((player.trophies / 50000) * 100)}% do Top
              </div>
            </div>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/player/${tag}/battles`)}
              className="flex-1 sm:flex-none font-bold"
            >
              <Swords className="h-4 w-4 mr-2" /> Batalhas
            </Button>
            <Button
              variant={isFav ? "destructive" : "outline"}
              size="sm"
              onClick={toggleFavorite}
              disabled={addFav.isPending || removeFav.isPending}
              className="sm:w-10"
            >
              {isFav ? <HeartOff className="h-4 w-4" /> : <Heart className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Trophy} label="Troféus Atuais" value={formatNumber(player.trophies)} color="text-brawl-yellow" />
        <StatCard icon={Crown} label="Recorde de Troféus" value={formatNumber(player.highestTrophies)} color="text-brawl-orange" />
        <StatCard icon={Swords} label="Vitórias 3v3" value={formatNumber(player["3vs3Victories"])} color="text-brawl-blue" />
        <StatCard icon={Star} label="Vitórias Solo" value={formatNumber(player.soloVictories)} color="text-brawl-green" />
      </div>

      {/* Brawlers Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl tracking-wide uppercase">
            Brawlers ({brawlers.length})
          </h2>
          <div className="flex bg-secondary/50 p-1 rounded-lg">
            <Button 
              variant={viewMode === "grid" ? "secondary" : "ghost"} 
              size="sm" 
              onClick={() => setViewMode("grid")}
              className="h-8 px-3"
            >
              <LayoutGrid className="h-4 w-4 mr-2" /> Grade
            </Button>
            <Button 
              variant={viewMode === "stats" ? "secondary" : "ghost"} 
              size="sm" 
              onClick={() => setViewMode("stats")}
              className="h-8 px-3"
            >
              <BarChart3 className="h-4 w-4 mr-2" /> Gráficos
            </Button>
          </div>
        </div>

        {viewMode === "grid" ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
            {sortedBrawlers.map((b: any) => (
              <div key={b.id} className="brawl-card p-3 text-center group hover:border-primary/50 transition-all">
                <div className="relative mb-2">
                  <img
                    src={`https://cdn.brawlify.com/brawlers/borderless/${b.id}.png`}
                    alt={b.name}
                    className="h-16 w-16 mx-auto object-contain group-hover:scale-110 transition-transform"
                    loading="lazy"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                  <div className="absolute -top-1 -right-1 bg-black/60 text-[8px] font-bold px-1 rounded">
                    PWR {b.power}
                  </div>
                </div>
                <p className="text-xs font-bold truncate mb-1">{b.name}</p>
                <div className="flex items-center justify-center gap-1 bg-black/20 rounded py-0.5">
                  <Trophy className="h-3 w-3 text-brawl-yellow" />
                  <span className="text-xs font-bold">{b.trophies}</span>
                </div>
                <div className="mt-1 text-[9px] text-muted-foreground font-semibold">
                  RANK {b.rank}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="brawl-card p-6 h-[400px] w-full">
            <h3 className="text-center font-bold mb-6 text-muted-foreground uppercase tracking-widest">Top 10 Brawlers por Troféus</h3>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 40, right: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#333" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  tick={{ fill: '#888', fontSize: 12, fontWeight: 'bold' }}
                  width={100}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333', borderRadius: '8px' }}
                />
                <Bar dataKey="trophies" radius={[0, 4, 4, 0]} barSize={20}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: any;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <Card className="brawl-card border-none bg-secondary/20">
      <CardContent className="p-5 text-center">
        <div className={`h-10 w-10 rounded-full mx-auto mb-3 flex items-center justify-center bg-background/50 ${color}`}>
          <Icon className="h-6 w-6" />
        </div>
        <p className="text-2xl font-display tracking-wider">{value}</p>
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">{label}</p>
      </CardContent>
    </Card>
  );
}
