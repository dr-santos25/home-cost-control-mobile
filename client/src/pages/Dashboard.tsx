import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Plus, AlertCircle, ShoppingCart, Package, TrendingUp } from "lucide-react";
import { useLocation } from "wouter";

const COLORS = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"];

export default function Dashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  // Fetch data
  const { data: products = [] } = trpc.products.list.useQuery();
  const { data: familyMembers = [] } = trpc.family.list.useQuery();
  const { data: analysis = [] } = trpc.analysis.productAnalysis.useQuery();
  const { data: brandComparisons = [] } = trpc.analysis.brandComparison.useQuery();
  const { data: shoppingList = [] } = trpc.analysis.shoppingList.useQuery();
  const { data: stock = [] } = trpc.analysis.stockStatus.useQuery();
  const { data: notifications = [] } = trpc.notifications.list.useQuery();

  // Calculate summary stats
  const totalSpent = products.reduce((sum, p) => {
    const price = typeof p.price === "string" ? parseFloat(p.price) : p.price;
    return sum + price;
  }, 0);

  const avgCostPerDay = analysis.reduce((sum, a) => sum + a.costPerDay, 0) / (analysis.length || 1);
  const unreadNotifications = notifications.filter((n) => !n.read).length;
  const productsInUse = stock.filter((s) => s.status === "in_use").length;

  // Prepare chart data
  const categoryData = products.reduce((acc, p) => {
    const existing = acc.find((item) => item.category === p.category);
    const price = typeof p.price === "string" ? parseFloat(p.price) : p.price;
    if (existing) {
      existing.value += price;
    } else {
      acc.push({ category: p.category, value: price });
    }
    return acc;
  }, [] as Array<{ category: string; value: number }>);

  const topProducts = analysis
    .sort((a, b) => b.costPerDay - a.costPerDay)
    .slice(0, 5)
    .map((a) => ({
      name: `${a.product.productType} (${a.product.brand})`,
      costPerDay: parseFloat(a.costPerDay.toFixed(2)),
    }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Bem-vindo, {user?.name || "Usuário"}!</h1>
          <p className="text-muted-foreground mt-1">Controle inteligente de gastos domésticos</p>
        </div>
        <Button onClick={() => setLocation("/products")} className="gap-2">
          <Plus className="h-4 w-4" />
          Novo Produto
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Gasto Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              R$ {totalSpent.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">{products.length} produtos registrados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Custo Médio/Dia</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              R$ {avgCostPerDay.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Entre todos os produtos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Em Uso</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{productsInUse}</div>
            <p className="text-xs text-muted-foreground mt-1">Produtos ativos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Alertas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{unreadNotifications}</div>
            <p className="text-xs text-muted-foreground mt-1">Notificações não lidas</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="shopping">Compras</TabsTrigger>
          <TabsTrigger value="brands">Marcas</TabsTrigger>
          <TabsTrigger value="stock">Estoque</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Category Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Distribuição por Categoria</CardTitle>
              </CardHeader>
              <CardContent>
                {categoryData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ category, value }) => `${category}: R$ ${value.toFixed(0)}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {categoryData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: any) => `R$ ${Number(value).toFixed(2)}`} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-300 flex items-center justify-center text-muted-foreground">
                    Nenhum dado disponível
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Top Products by Cost */}
            <Card>
              <CardHeader>
                <CardTitle>Produtos com Maior Custo/Dia</CardTitle>
              </CardHeader>
              <CardContent>
                {topProducts.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={topProducts}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                      <YAxis />
                      <Tooltip formatter={(value: any) => `R$ ${Number(value).toFixed(2)}`} />
                      <Bar dataKey="costPerDay" fill="#3b82f6" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-300 flex items-center justify-center text-muted-foreground">
                    Nenhum dado disponível
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Alerts */}
          {unreadNotifications > 0 && (
            <Card className="border-orange-200 bg-orange-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-900">
                  <AlertCircle className="h-5 w-5" />
                  Alertas Importantes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {notifications
                    .filter((n) => !n.read)
                    .slice(0, 5)
                    .map((notif) => (
                      <div key={notif.id} className="text-sm text-orange-800">
                        • {notif.message}
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Shopping List Tab */}
        <TabsContent value="shopping">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Lista Inteligente de Compras
              </CardTitle>
              <CardDescription>Produtos que precisam ser recomprados em breve</CardDescription>
            </CardHeader>
            <CardContent>
              {shoppingList.length > 0 ? (
                <div className="space-y-3">
                  {shoppingList.map((item, idx) => (
                    <div key={idx} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold">{item.productType}</h4>
                          <p className="text-sm text-muted-foreground">
                            Marca recomendada: <span className="font-medium">{item.recommendedBrand}</span>
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">R$ {item.avgPrice.toFixed(2)}</p>
                          <p className="text-sm text-muted-foreground">
                            {item.daysUntilNeeded > 0
                              ? `Em ${Math.ceil(item.daysUntilNeeded)} dias`
                              : "Comprar agora!"}
                          </p>
                        </div>
                      </div>
                      <div className="mt-2 text-sm text-muted-foreground">
                        Quantidade sugerida: {item.recommendedQuantity} {item.unit}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Nenhum produto próximo de acabar
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Brands Tab */}
        <TabsContent value="brands">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Comparação de Marcas
              </CardTitle>
              <CardDescription>Análise de custo-benefício por marca</CardDescription>
            </CardHeader>
            <CardContent>
              {brandComparisons.length > 0 ? (
                <div className="space-y-4">
                  {brandComparisons.map((comp) => (
                    <div key={comp.productType} className="border rounded-lg p-4">
                      <h4 className="font-semibold mb-3">{comp.productType}</h4>
                      <div className="space-y-2">
                        {comp.brands.map((brand) => (
                          <div key={brand.brand} className="flex justify-between items-center text-sm">
                            <div>
                              <p className="font-medium">{brand.brand}</p>
                              <p className="text-xs text-muted-foreground">
                                Duração média: {brand.avgDuration.toFixed(0)} dias | Custo/dia: R$ {brand.costPerDay.toFixed(2)}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold">R$ {brand.avgPrice.toFixed(2)}</p>
                              {brand === comp.brands[0] && (
                                <p className="text-xs text-green-600 font-medium">Melhor custo-benefício</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Nenhuma comparação disponível
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Stock Tab */}
        <TabsContent value="stock">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Controle de Estoque
              </CardTitle>
              <CardDescription>Status dos produtos em casa</CardDescription>
            </CardHeader>
            <CardContent>
              {stock.length > 0 ? (
                <div className="space-y-3">
                  {stock.map((item, idx) => (
                    <div key={idx} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold">{item.productType}</h4>
                          <p className="text-sm text-muted-foreground">{item.brand}</p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            item.status === "in_use"
                              ? "bg-blue-100 text-blue-800"
                              : item.status === "in_stock"
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                          }`}
                        >
                          {item.status === "in_use"
                            ? "Em Uso"
                            : item.status === "in_stock"
                              ? "Em Estoque"
                              : "Finalizado"}
                        </span>
                      </div>
                      {item.remainingPercentage !== undefined && (
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Restante</span>
                            <span>{Math.round(item.remainingPercentage)}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{ width: `${Math.min(100, item.remainingPercentage)}%` }}
                            ></div>
                          </div>
                          {item.predictedEndDate && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Previsão de término: {new Date(item.predictedEndDate).toLocaleDateString("pt-BR")}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Nenhum produto registrado
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
