import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Swords, LogIn, User, Lock, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export default function Login() {
  const [, navigate] = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulação de login funcional simples
    // Em um ambiente real, isso chamaria uma rota de API
    setTimeout(() => {
      if (username && password) {
        // Salva um estado de login fictício no localStorage para persistência simples
        localStorage.setItem("brawl_user", JSON.stringify({ name: username, loggedIn: true }));
        toast.success(`Bem-vindo de volta, ${username}!`);
        navigate("/");
        // Força um reload para atualizar o estado global se necessário
        window.location.reload();
      } else {
        toast.error("Por favor, preencha todos os campos.");
      }
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="container min-h-[calc(100vh-8rem)] flex items-center justify-center py-12">
      <Card className="w-full max-w-md brawl-card border-primary/20 shadow-2xl">
        <CardHeader className="text-center space-y-1">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-primary flex items-center justify-center mb-4 shadow-lg shadow-primary/20">
            <Swords className="h-10 w-10 text-primary-foreground" />
          </div>
          <CardTitle className="font-display text-3xl tracking-wide brawl-text-gradient">
            BRAWL LOGIN
          </CardTitle>
          <CardDescription className="text-muted-foreground font-medium">
            Acesse sua conta para salvar seus brawlers favoritos
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Nome de usuário ou Tag"
                  className="pl-10 bg-secondary/30 border-border/50 focus:border-primary/50"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  type="password"
                  placeholder="Sua senha"
                  className="pl-10 bg-secondary/30 border-border/50 focus:border-primary/50"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
            <Button 
              type="submit" 
              className="w-full font-bold h-11 text-lg shadow-lg shadow-primary/10" 
              disabled={isLoading}
            >
              {isLoading ? (
                "ENTRANDO..."
              ) : (
                <>
                  ENTRAR <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
          </form>
          
          <div className="mt-8 pt-6 border-t border-border/50 text-center">
            <p className="text-xs text-muted-foreground mb-4 uppercase tracking-widest font-bold">Ou entre com</p>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="text-xs font-bold h-10 border-border/50 hover:bg-secondary/50">
                GOOGLE
              </Button>
              <Button variant="outline" className="text-xs font-bold h-10 border-border/50 hover:bg-secondary/50">
                DISCORD
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
