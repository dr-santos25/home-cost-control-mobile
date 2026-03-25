import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import {
  BarChart3,
  ShoppingCart,
  TrendingUp,
  Users,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

export default function Home() {
  const loginUrl = getLoginUrl();

  const features = [
    {
      icon: BarChart3,
      title: "Análise de Consumo",
      description: "Visualize quanto cada produto custa por dia e quanto dura",
    },
    {
      icon: ShoppingCart,
      title: "Lista Inteligente",
      description: "Recomendações automáticas de compra baseadas no consumo",
    },
    {
      icon: TrendingUp,
      title: "Comparação de Marcas",
      description: "Identifique as marcas com melhor custo-benefício",
    },
    {
      icon: Users,
      title: "Controle Familiar",
      description: "Gerencie membros da família e suas rendas",
    },
    {
      icon: AlertCircle,
      title: "Notificações",
      description: "Alertas sobre produtos acabando e variações de preço",
    },
    {
      icon: CheckCircle2,
      title: "Controle de Estoque",
      description: "Acompanhe o status de cada produto em sua casa",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Navigation */}
      <nav className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
              <BarChart3 className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-lg">Home Cost Control</span>
          </div>
          <a href={loginUrl}>
            <Button>Entrar</Button>
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
              Controle Inteligente de Gastos Domésticos
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Registre seus produtos, analise o consumo e receba recomendações inteligentes de compra
              para economizar com sua família.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <a href={loginUrl}>
              <Button size="lg" className="gap-2">
                Começar Agora
              </Button>
            </a>
            <Button size="lg" variant="outline">
              Saiba Mais
            </Button>
          </div>

          <div className="pt-8 text-sm text-muted-foreground">
            ✨ Sem necessidade de cartão de crédito • Totalmente gratuito
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Funcionalidades Principais</h2>
            <p className="text-lg text-muted-foreground">
              Tudo que você precisa para gerenciar os gastos domésticos de forma inteligente
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <Card key={idx} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                      <Icon className="h-6 w-6 text-blue-600" />
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-16">Como Funciona</h2>

          <div className="space-y-8">
            <div className="flex gap-6 items-start">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-blue-600 text-white font-bold">
                  1
                </div>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Registre seus Produtos</h3>
                <p className="text-muted-foreground">
                  Adicione os produtos que compra com informações como marca, preço, quantidade e datas
                  de compra e uso.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-blue-600 text-white font-bold">
                  2
                </div>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Analise o Consumo</h3>
                <p className="text-muted-foreground">
                  Visualize quanto cada produto custa por dia, quanto dura e quanto custa por pessoa
                  da sua família.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-blue-600 text-white font-bold">
                  3
                </div>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Receba Recomendações</h3>
                <p className="text-muted-foreground">
                  O sistema sugere automaticamente qual marca comprar, quando comprar e em que quantidade
                  para economizar.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-12 w-12 rounded-md bg-blue-600 text-white font-bold">
                  4
                </div>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Economize com Sua Família</h3>
                <p className="text-muted-foreground">
                  Tome decisões de compra mais inteligentes e economize com base em dados reais do seu
                  consumo.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-4xl font-bold">Pronto para Economizar?</h2>
          <p className="text-lg opacity-90">
            Comece a controlar seus gastos domésticos agora mesmo. É rápido, fácil e totalmente gratuito.
          </p>
          <a href={loginUrl}>
            <Button size="lg" variant="secondary" className="gap-2">
              Entrar Agora
            </Button>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white py-8 px-4">
        <div className="max-w-6xl mx-auto text-center text-sm text-muted-foreground">
          <p>© 2026 Home Cost Control. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
