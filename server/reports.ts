import { products, familyMembers } from "../drizzle/schema";
import { eq, and, gte, lte } from "drizzle-orm";
import { getDb } from "./db";
import { calculateProductAnalysis, compareBrands } from "./calculations";

export interface MonthlyReportData {
  month: string;
  year: number;
  totalSpent: number;
  productCount: number;
  averageCostPerDay: number;
  topProducts: Array<{
    name: string;
    brand: string;
    spent: number;
    costPerDay: number;
  }>;
  categoryBreakdown: Array<{
    category: string;
    spent: number;
    percentage: number;
  }>;
  brandComparison: Array<{
    brand: string;
    spent: number;
    count: number;
  }>;
  familyMetrics: {
    totalMembers: number;
    costPerPerson: number;
  };
}

export interface ReportPeriodData {
  startDate: Date;
  endDate: Date;
  months: MonthlyReportData[];
  totalSpent: number;
  averageMonthlySpent: number;
  topCategory: string;
  topBrand: string;
  summary: {
    totalProducts: number;
    uniqueBrands: number;
    uniqueCategories: number;
    averageCostPerDay: number;
  };
}

/**
 * Gera dados de relatório para um período específico
 */
export async function generateReportData(
  userId: number,
  startDate: Date,
  endDate: Date
): Promise<ReportPeriodData> {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  // Buscar produtos do usuário no período
  const userProducts = await db
    .select()
    .from(products)
    .where(
      and(
        eq(products.userId, userId),
        gte(products.purchaseDate, startDate),
        lte(products.purchaseDate, endDate)
      )
    );

  // Buscar membros da família
  const familyMembersData = await db
    .select()
    .from(familyMembers)
    .where(eq(familyMembers.userId, userId));

  // Agrupar produtos por mês
  const monthlyData = new Map<string, typeof userProducts>();
  userProducts.forEach((product) => {
    const date = new Date(product.purchaseDate);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    if (!monthlyData.has(monthKey)) {
      monthlyData.set(monthKey, []);
    }
    monthlyData.get(monthKey)!.push(product);
  });

  // Processar dados mensais
  const months: MonthlyReportData[] = [];
  let totalSpent = 0;
  let totalCostPerDay = 0;
  const brandMap = new Map<string, { spent: number; count: number }>();
  const categoryMap = new Map<string, number>();

  const monthlyEntries = Array.from(monthlyData.entries());
  for (const [monthKey, monthProducts] of monthlyEntries) {
    const [year, month] = monthKey.split("-");
    const monthNum = parseInt(month, 10);
    const monthNames = [
      "Janeiro",
      "Fevereiro",
      "Março",
      "Abril",
      "Maio",
      "Junho",
      "Julho",
      "Agosto",
      "Setembro",
      "Outubro",
      "Novembro",
      "Dezembro",
    ];

    let monthSpent = 0;
    let monthCostPerDay = 0;
    const topProducts: MonthlyReportData["topProducts"] = [];
    const categoryBreakdown = new Map<string, number>();

    // Processar produtos do mês
    for (const product of monthProducts) {
      const analysis = calculateProductAnalysis(product, familyMembersData.length || 1);
      if (analysis) {
        const spent = (typeof product.price === 'string' ? parseFloat(product.price) : product.price) * (typeof product.quantity === 'string' ? parseFloat(product.quantity) : product.quantity);
        monthSpent += spent;
        monthCostPerDay += analysis.costPerDay;

        topProducts.push({
          name: product.productType,
          brand: product.brand,
          spent,
          costPerDay: analysis.costPerDay,
        });

        // Atualizar categoria
        const currentCategory = categoryBreakdown.get(product.category) || 0;
        categoryBreakdown.set(product.category, (currentCategory as number) + spent);

        // Atualizar marca
        const brandData = brandMap.get(product.brand) || { spent: 0, count: 0 };
        brandData.spent += spent;
        brandData.count += 1;
        brandMap.set(product.brand, brandData);
      }
    }

    // Ordenar produtos por gasto
    topProducts.sort((a, b) => b.spent - a.spent);

    // Converter categoria breakdown para array
    const categoryArray = Array.from(categoryBreakdown.entries()).map(([category, spent]) => ({
      category,
      spent,
      percentage: monthSpent > 0 ? (spent / monthSpent) * 100 : 0,
    }));

    // Converter brand comparison para array
    const brandComparison = Array.from(brandMap.entries()).map(([brand, data]) => ({
      brand,
      spent: data.spent,
      count: data.count,
    }));

    months.push({
      month: monthNames[monthNum - 1] || "Desconhecido",
      year: parseInt(year, 10),
      totalSpent: monthSpent,
      productCount: monthProducts.length,
      averageCostPerDay: monthCostPerDay / monthProducts.length || 0,
      topProducts: topProducts.slice(0, 5),
      categoryBreakdown: categoryArray,
      brandComparison: brandComparison.sort((a, b) => b.spent - a.spent).slice(0, 5),
      familyMetrics: {
        totalMembers: familyMembersData.length || 1,
        costPerPerson: monthSpent / (familyMembersData.length || 1),
      },
    });

    totalSpent += monthSpent;
    totalCostPerDay += monthCostPerDay;
  }

  // Calcular resumo geral
  const uniqueBrands = new Set(userProducts.map((p) => p.brand)).size;
  const uniqueCategories = new Set(userProducts.map((p) => p.category)).size;
  const topCategory = Array.from(categoryMap.entries()).sort((a, b) => (b[1] as number) - (a[1] as number))[0]?.[0] || "N/A";
  const topBrand = Array.from(brandMap.entries()).sort((a, b) => b[1].spent - a[1].spent)[0]?.[0] || "N/A";

  return {
    startDate,
    endDate,
    months: months.sort((a, b) => {
      const dateA = new Date(a.year, parseInt(a.month) - 1);
      const dateB = new Date(b.year, parseInt(b.month) - 1);
      return dateA.getTime() - dateB.getTime();
    }),
    totalSpent,
    averageMonthlySpent: months.length > 0 ? totalSpent / months.length : 0,
    topCategory,
    topBrand,
    summary: {
      totalProducts: userProducts.length,
      uniqueBrands,
      uniqueCategories,
      averageCostPerDay: userProducts.length > 0 ? totalCostPerDay / userProducts.length : 0,
    },
  };
}

/**
 * Gera dados comparativos entre dois períodos
 */
export async function compareReportPeriods(
  userId: number,
  period1Start: Date,
  period1End: Date,
  period2Start: Date,
  period2End: Date
) {
  const report1 = await generateReportData(userId, period1Start, period1End);
  const report2 = await generateReportData(userId, period2Start, period2End);

  return {
    period1: report1,
    period2: report2,
    comparison: {
      spentDifference: report2.totalSpent - report1.totalSpent,
      spentPercentageChange:
        report1.totalSpent > 0 ? ((report2.totalSpent - report1.totalSpent) / report1.totalSpent) * 100 : 0,
      productCountDifference: report2.summary.totalProducts - report1.summary.totalProducts,
      costPerDayDifference: report2.summary.averageCostPerDay - report1.summary.averageCostPerDay,
    },
  };
}
