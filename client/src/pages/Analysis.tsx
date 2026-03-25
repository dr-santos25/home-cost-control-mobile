import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from "recharts";
import { TrendingUp } from "lucide-react";

export default function Analysis() {
  const { data: analysis = [] } = trpc.analysis.productAnalysis.useQuery();
  const { data: brandComparisons = [] } = trpc.analysis.brandComparison.useQuery();

  // Prepare data for cost trend chart
  const costTrendData = analysis
    .sort((a, b) => new Date(a.product.purchaseDate).getTime() - new Date(b.product.purchaseDate).getTime())
    .slice(-10)
    .map((a) => ({
      product: `${a.product.productType.substring(0, 10)}...`,
      costPerDay: parseFloat(a.costPerDay.toFixed(2)),
      costPerUnit: parseFloat(a.costPerUnit.toFixed(2)),
    }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Análises Detalhadas</h1>
        <p className="text-muted-foreground mt-1">Visualize análises profundas do seu consumo</p>
      </div>

      {/* Product Analysis Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Análise de Produtos
          </CardTitle>
          <CardDescription>Detalhes de consumo e custos de cada produto</CardDescription>
        </CardHeader>
        <CardContent>
          {analysis.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produto</TableHead>
                    <TableHead>Duração (dias)</TableHead>
                    <TableHead>Consumo/Dia</TableHead>
                    <TableHead>Custo/Dia</TableHead>
                    <TableHead>Custo/Unidade</TableHead>
                    <TableHead>Custo/Pessoa</TableHead>
                    <TableHead>Previsão Término</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {analysis.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">
                        {item.product.productType} ({item.product.brand})
                      </TableCell>
                      <TableCell>{item.durationDays} dias</TableCell>
                      <TableCell>
                        {item.dailyConsumption.toFixed(2)} {item.product.unit}
                      </TableCell>
                      <TableCell>R$ {item.costPerDay.toFixed(2)}</TableCell>
                      <TableCell>R$ {item.costPerUnit.toFixed(2)}</TableCell>
                      <TableCell>R$ {item.costPerPerson.toFixed(2)}</TableCell>
                      <TableCell>{new Date(item.predictedEndDate).toLocaleDateString("pt-BR")}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              Nenhuma análise disponível
            </div>
          )}
        </CardContent>
      </Card>

      {/* Cost Trend Chart */}
      {costTrendData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Tendência de Custos</CardTitle>
            <CardDescription>Comparação de custo por dia e por unidade dos últimos produtos</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={costTrendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="product" angle={-45} textAnchor="end" height={100} />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="costPerDay" fill="#3b82f6" name="Custo/Dia (R$)" />
                <Bar yAxisId="right" dataKey="costPerUnit" fill="#ef4444" name="Custo/Unidade (R$)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Brand Comparison Details */}
      {brandComparisons.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Comparação Detalhada de Marcas</CardTitle>
            <CardDescription>Análise de eficiência e custo-benefício por marca</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {brandComparisons.map((comp) => (
                <div key={comp.productType} className="border rounded-lg p-4">
                  <h4 className="font-semibold mb-4 text-lg">{comp.productType}</h4>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Marca</TableHead>
                          <TableHead>Preço Médio</TableHead>
                          <TableHead>Duração Média</TableHead>
                          <TableHead>Custo/Dia</TableHead>
                          <TableHead>Eficiência</TableHead>
                          <TableHead>Compras</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {comp.brands.map((brand, idx) => (
                          <TableRow key={idx} className={idx === 0 ? "bg-green-50" : ""}>
                            <TableCell className="font-medium">
                              {brand.brand}
                              {idx === 0 && <span className="ml-2 text-xs bg-green-200 text-green-800 px-2 py-1 rounded">Melhor</span>}
                            </TableCell>
                            <TableCell>R$ {brand.avgPrice.toFixed(2)}</TableCell>
                            <TableCell>{brand.avgDuration.toFixed(0)} dias</TableCell>
                            <TableCell>R$ {brand.costPerDay.toFixed(2)}</TableCell>
                            <TableCell>{brand.efficiency.toFixed(4)}</TableCell>
                            <TableCell>{brand.count}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
