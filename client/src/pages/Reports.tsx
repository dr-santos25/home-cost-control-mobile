import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Download, TrendingUp, Calendar } from "lucide-react";
import { toast } from "sonner";

const COLORS = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"];

export default function Reports() {
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setMonth(date.getMonth() - 1);
    return date.toISOString().split("T")[0];
  });

  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split("T")[0];
  });

  const { data: reportData, isLoading } = trpc.reports.generateReport.useQuery(
    {
      startDate: new Date(startDate),
      endDate: new Date(endDate),
    },
    {
      enabled: !!startDate && !!endDate,
    }
  );

  const handleDownloadPDF = async () => {
    if (!reportData) {
      toast.error("Nenhum dado de relatório disponível");
      return;
    }

    try {
      // Criar um blob com os dados do relatório em formato JSON
      const reportJSON = JSON.stringify(reportData, null, 2);
      const blob = new Blob([reportJSON], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `relatorio-gastos-${startDate}-a-${endDate}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("Relatório baixado com sucesso!");
    } catch (error) {
      toast.error("Erro ao baixar relatório");
      console.error(error);
    }
  };

  const totalSpent = reportData?.totalSpent || 0;
  const monthCount = reportData?.months.length || 0;
  const avgMonthly = reportData?.averageMonthlySpent || 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Relatórios de Gastos</h1>
        <p className="text-muted-foreground mt-1">Analise seus gastos em um período específico</p>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="startDate">Data Inicial</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="endDate">Data Final</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={handleDownloadPDF} disabled={isLoading || !reportData} className="w-full gap-2">
                <Download className="h-4 w-4" />
                Baixar Relatório
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : reportData && monthCount > 0 ? (
        <>
          {/* Resumo Geral */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Gasto</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">R$ {totalSpent.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground mt-1">{monthCount} mês(es)</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Média Mensal</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">R$ {avgMonthly.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground mt-1">Por mês</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total de Produtos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{reportData.summary.totalProducts}</div>
                <p className="text-xs text-muted-foreground mt-1">Compras realizadas</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Custo/Dia</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">R$ {reportData.summary.averageCostPerDay.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground mt-1">Média diária</p>
              </CardContent>
            </Card>
          </div>

          {/* Gráfico de Gastos Mensais */}
          {reportData.months.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Gastos Mensais</CardTitle>
                <CardDescription>Evolução dos gastos ao longo do período</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={reportData.months}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => `R$ ${typeof value === 'number' ? value.toFixed(2) : value}`} />
                    <Legend />
                    <Bar dataKey="totalSpent" fill="#3b82f6" name="Total Gasto" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* Detalhes Mensais */}
          <div className="space-y-6">
            {reportData.months.map((month, idx) => (
              <Card key={idx}>
                <CardHeader>
                  <CardTitle className="text-lg">
                    {month.month} de {month.year}
                  </CardTitle>
                  <CardDescription>R$ {month.totalSpent.toFixed(2)} - {month.productCount} produtos</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Top Products */}
                  {month.topProducts.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-3">Principais Produtos</h4>
                      <div className="space-y-2">
                        {month.topProducts.map((product, pidx) => (
                          <div key={pidx} className="flex justify-between items-center p-2 bg-muted rounded">
                            <div>
                              <p className="font-medium">{product.name}</p>
                              <p className="text-sm text-muted-foreground">{product.brand}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium">R$ {product.spent.toFixed(2)}</p>
                              <p className="text-sm text-muted-foreground">R$ {product.costPerDay.toFixed(2)}/dia</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Category Breakdown */}
                  {month.categoryBreakdown.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-3">Gastos por Categoria</h4>
                      <div className="space-y-2">
                        {month.categoryBreakdown.map((cat, cidx) => (
                          <div key={cidx} className="flex justify-between items-center">
                            <span>{cat.category}</span>
                            <div className="flex items-center gap-2">
                              <div className="w-32 bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-blue-600 h-2 rounded-full"
                                  style={{ width: `${cat.percentage}%` }}
                                ></div>
                              </div>
                              <span className="text-sm font-medium min-w-fit">
                                R$ {cat.spent.toFixed(2)} ({cat.percentage.toFixed(1)}%)
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Cost Per Person */}
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Custo por Pessoa</p>
                    <p className="text-xl font-bold text-blue-600">
                      R$ {month.familyMetrics.costPerPerson.toFixed(2)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {month.familyMetrics.totalMembers} membro(s) da família
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12 text-muted-foreground">
              <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">Nenhum dado disponível</p>
              <p className="text-sm mt-1">Selecione um período com produtos registrados</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
