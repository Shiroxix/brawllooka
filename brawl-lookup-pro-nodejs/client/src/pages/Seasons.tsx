import { trpc } from "@/lib/trpc";

export default function Seasons() {
  const { data: seasons, isLoading, isError } = trpc.brawl.seasons.useQuery();

  if (isLoading) {
    return <div className="container py-8 text-center">Carregando temporadas...</div>;
  }

  if (isError || !seasons || seasons.length === 0) {
    return <div className="container py-8 text-center">Não foi possível carregar os dados das temporadas ou nenhuma temporada encontrada.</div>;
  }

  return (
    <div className="container py-8">
      <h1 className="text-4xl font-bold mb-8">Temporadas do Game</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Renderizar dados das temporadas aqui, se houver */}
        {seasons.map((season: any) => (
          <div key={season.id} className="p-4 border rounded-lg">
            <h2 className="text-xl font-semibold">{season.name}</h2>
            <p>Início: {season.startDate}</p>
            <p>Fim: {season.endDate}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
