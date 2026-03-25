import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Package, AlertCircle, CheckCircle2, XCircle } from "lucide-react";

export default function Stock() {
  const { data: stock = [] } = trpc.analysis.stockStatus.useQuery();

  // Group by status
  const inUse = stock.filter((s) => s.status === "in_use");
  const inStock = stock.filter((s) => s.status === "in_stock");
  const finished = stock.filter((s) => s.status === "finished");

  const renderStockSection = (title: string, items: any[], icon: any, color: string) => {
    const Icon = icon;
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Icon className={`h-5 w-5 ${color}`} />
            {title}
          </CardTitle>
          <CardDescription>{items.length} produtos</CardDescription>
        </CardHeader>
        <CardContent>
          {items.length > 0 ? (
            <div className="space-y-3">
              {items.map((item, idx) => (
                <div key={idx} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-semibold">{item.productType}</h4>
                      <p className="text-sm text-muted-foreground">{item.brand}</p>
                    </div>
                    <Badge
                      variant={
                        item.status === "in_use"
                          ? "default"
                          : item.status === "in_stock"
                            ? "secondary"
                            : "destructive"
                      }
                    >
                      {item.status === "in_use"
                        ? "Em Uso"
                        : item.status === "in_stock"
                          ? "Em Estoque"
                          : "Finalizado"}
                    </Badge>
                  </div>

                  {item.remainingPercentage !== undefined && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Restante</span>
                        <span>{Math.round(item.remainingPercentage)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all ${
                            item.remainingPercentage > 50
                              ? "bg-green-600"
                              : item.remainingPercentage > 25
                                ? "bg-yellow-600"
                                : "bg-red-600"
                          }`}
                          style={{ width: `${Math.min(100, item.remainingPercentage)}%` }}
                        ></div>
                      </div>
                      {item.predictedEndDate && (
                        <p className="text-xs text-muted-foreground mt-2">
                          Previsão: {new Date(item.predictedEndDate).toLocaleDateString("pt-BR")}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              Nenhum produto nesta categoria
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Controle de Estoque</h1>
        <p className="text-muted-foreground mt-1">Acompanhe o status de todos os seus produtos</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Em Uso</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{inUse.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Em Estoque</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{inStock.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Finalizados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{finished.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Stock Sections */}
      <div className="space-y-6">
        {renderStockSection("Produtos em Uso", inUse, AlertCircle, "text-blue-600")}
        {renderStockSection("Produtos em Estoque", inStock, CheckCircle2, "text-green-600")}
        {renderStockSection("Produtos Finalizados", finished, XCircle, "text-red-600")}
      </div>

      {/* Empty State */}
      {stock.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12 text-muted-foreground">
              <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">Nenhum produto registrado</p>
              <p className="text-sm mt-1">Comece adicionando produtos para acompanhar seu estoque</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
