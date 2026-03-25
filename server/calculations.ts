import { Product } from "../drizzle/schema";

export interface ProductAnalysis {
  id: number;
  product: Product;
  durationDays: number;
  dailyConsumption: number;
  costPerDay: number;
  costPerUnit: number;
  costPerPerson: number;
  averagePurchaseFrequency: number;
  predictedEndDate: string;
}

export interface BrandComparison {
  productType: string;
  brands: {
    brand: string;
    avgPrice: number;
    avgDuration: number;
    costPerDay: number;
    efficiency: number;
    count: number;
  }[];
}

export interface ShoppingListItem {
  productType: string;
  recommendedBrand: string;
  avgPrice: number;
  suggestedPurchaseDate: string;
  recommendedQuantity: number;
  unit: string;
  daysUntilNeeded: number;
}

export interface StockItem {
  productType: string;
  brand: string;
  status: "in_use" | "in_stock" | "finished";
  remainingPercentage?: number;
  predictedEndDate?: string;
}

function getDateValue(date: any): Date {
  if (date instanceof Date) return date;
  if (typeof date === "string") return new Date(date);
  return new Date();
}

export function calculateProductAnalysis(
  product: Product,
  familySize: number
): ProductAnalysis | null {
  if (!product.startDate) return null;

  const startDate = getDateValue(product.startDate);
  const endDate = product.endDate ? getDateValue(product.endDate) : new Date();
  const durationDays = Math.max(
    1,
    Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
  );

  const quantity = typeof product.quantity === "string" ? parseFloat(product.quantity) : product.quantity;
  const price = typeof product.price === "string" ? parseFloat(product.price) : product.price;

  const dailyConsumption = quantity / durationDays;
  const costPerDay = price / durationDays;
  const costPerUnit = price / quantity;
  const costPerPerson = familySize > 0 ? costPerDay / familySize : costPerDay;

  // Predict end date if not finished
  let predictedEndDate = (product.endDate as unknown as string) || "";
  if (!product.endDate) {
    const today = new Date();
    const daysSinceStart = Math.ceil(
      (today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    const remainingDays = Math.max(0, durationDays - daysSinceStart);
    const predicted = new Date(today.getTime() + remainingDays * 24 * 60 * 60 * 1000);
    predictedEndDate = predicted.toISOString().split("T")[0];
  }

  return {
    id: product.id,
    product,
    durationDays,
    dailyConsumption,
    costPerDay,
    costPerUnit,
    costPerPerson,
    averagePurchaseFrequency: durationDays,
    predictedEndDate,
  };
}

export function compareBrands(products: Product[]): BrandComparison[] {
  const productTypes = Array.from(new Set(products.map((p) => p.productType)));
  const comparisons: BrandComparison[] = [];

  for (const type of productTypes) {
    const typeProducts = products.filter((p) => p.productType === type);
    const brands = Array.from(new Set(typeProducts.map((p) => p.brand)));

    const brandStats = brands.map((brand) => {
      const brandProducts = typeProducts.filter((p) => p.brand === brand);
      const avgPrice =
        brandProducts.reduce((sum, p) => {
          const price = typeof p.price === "string" ? parseFloat(p.price) : p.price;
          return sum + price;
        }, 0) / brandProducts.length;

      let totalDuration = 0;
      let durationCount = 0;

      brandProducts.forEach((p) => {
        if (p.startDate && p.endDate) {
          const duration = Math.ceil(
            (getDateValue(p.endDate).getTime() - getDateValue(p.startDate).getTime()) /
              (1000 * 60 * 60 * 24)
          );
          totalDuration += duration;
          durationCount++;
        }
      });

      const avgDuration = durationCount > 0 ? totalDuration / durationCount : 0;
      const costPerDay = avgDuration > 0 ? avgPrice / avgDuration : 0;
      const efficiency = avgDuration > 0 ? avgDuration / avgPrice : 0;

      return {
        brand,
        avgPrice,
        avgDuration,
        costPerDay,
        efficiency,
        count: brandProducts.length,
      };
    });

    // Sort by efficiency (higher is better)
    brandStats.sort((a, b) => b.efficiency - a.efficiency);

    comparisons.push({
      productType: type,
      brands: brandStats,
    });
  }

  return comparisons;
}

export function generateShoppingList(products: Product[]): ShoppingListItem[] {
  const comparisons = compareBrands(products);
  const today = new Date();
  const shoppingList: ShoppingListItem[] = [];

  // Group products by type
  const productTypes = Array.from(new Set(products.map((p) => p.productType)));

  for (const type of productTypes) {
    const typeProducts = products.filter((p) => p.productType === type);
    const activeProducts = typeProducts.filter((p) => !p.endDate);

    // If no active products, suggest purchase
    if (activeProducts.length === 0) {
      const lastProduct = typeProducts
        .filter((p) => p.endDate)
        .sort(
          (a, b) =>
            getDateValue(b.endDate!).getTime() - getDateValue(a.endDate!).getTime()
        )[0];

      if (lastProduct) {
        const comparison = comparisons.find((c) => c.productType === type);
        const bestBrand = comparison?.brands[0];

        const avgDuration = bestBrand?.avgDuration || 30;
        const daysUntilNeeded = 0;
        const quantity = typeof lastProduct.quantity === "string" ? parseFloat(lastProduct.quantity) : lastProduct.quantity;

        shoppingList.push({
          productType: type,
          recommendedBrand: bestBrand?.brand || lastProduct.brand,
          avgPrice: bestBrand?.avgPrice || (typeof lastProduct.price === "string" ? parseFloat(lastProduct.price) : lastProduct.price),
          suggestedPurchaseDate: today.toISOString().split("T")[0],
          recommendedQuantity: quantity,
          unit: lastProduct.unit,
          daysUntilNeeded,
        });
      }
    } else {
      // Check if active products are ending soon
      activeProducts.forEach((product) => {
        if (!product.startDate) return;

        const startDate = getDateValue(product.startDate);
        const daysSinceStart = Math.ceil(
          (today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
        );

        // Estimate based on similar finished products
        const finishedSimilar = typeProducts.filter(
          (p) => p.brand === product.brand && p.endDate && p.startDate
        );

        let avgDuration = 30;
        if (finishedSimilar.length > 0) {
          const durations = finishedSimilar.map((p) =>
            Math.ceil(
              (getDateValue(p.endDate!).getTime() - getDateValue(p.startDate).getTime()) /
                (1000 * 60 * 60 * 24)
            )
          );
          avgDuration = durations.reduce((a, b) => a + b, 0) / durations.length;
        }

        const daysUntilEnd = avgDuration - daysSinceStart;

        // Add to shopping list if ending in 7 days or less
        if (daysUntilEnd <= 7) {
          const comparison = comparisons.find((c) => c.productType === type);
          const bestBrand = comparison?.brands[0];
          const quantity = typeof product.quantity === "string" ? parseFloat(product.quantity) : product.quantity;

          shoppingList.push({
            productType: type,
            recommendedBrand: bestBrand?.brand || product.brand,
            avgPrice: bestBrand?.avgPrice || (typeof product.price === "string" ? parseFloat(product.price) : product.price),
            suggestedPurchaseDate: new Date(
              today.getTime() + daysUntilEnd * 24 * 60 * 60 * 1000
            )
              .toISOString()
              .split("T")[0],
            recommendedQuantity: quantity,
            unit: product.unit,
            daysUntilNeeded: Math.max(0, daysUntilEnd),
          });
        }
      });
    }
  }

  return shoppingList.sort((a, b) => a.daysUntilNeeded - b.daysUntilNeeded);
}

export function getStockStatus(products: Product[]): StockItem[] {
  const today = new Date();
  const stock: StockItem[] = [];

  const productTypes = Array.from(new Set(products.map((p) => p.productType)));

  productTypes.forEach((type) => {
    const typeProducts = products.filter((p) => p.productType === type);

    typeProducts.forEach((product) => {
      let status: "in_use" | "in_stock" | "finished" = "finished";
      let remainingPercentage: number | undefined;
      let predictedEndDate: string | undefined;

      if (product.endDate) {
        status = "finished";
      } else if (product.startDate) {
        status = "in_use";

        // Calculate remaining percentage
        const startDate = getDateValue(product.startDate);
        const daysSinceStart = Math.ceil(
          (today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
        );

        // Estimate based on similar finished products
        const finishedSimilar = typeProducts.filter(
          (p) => p.brand === product.brand && p.endDate && p.startDate
        );

        if (finishedSimilar.length > 0) {
          const avgDuration =
            finishedSimilar.reduce((sum, p) => {
              const duration = Math.ceil(
                (getDateValue(p.endDate!).getTime() - getDateValue(p.startDate).getTime()) /
                  (1000 * 60 * 60 * 24)
              );
              return sum + duration;
            }, 0) / finishedSimilar.length;

          remainingPercentage = Math.max(
            0,
            ((avgDuration - daysSinceStart) / avgDuration) * 100
          );

          const daysRemaining = Math.max(0, avgDuration - daysSinceStart);
          const predicted = new Date(
            today.getTime() + daysRemaining * 24 * 60 * 60 * 1000
          );
          predictedEndDate = predicted.toISOString().split("T")[0];
        } else {
          remainingPercentage = 50; // Default estimate
        }
      } else {
        status = "in_stock";
        remainingPercentage = 100;
      }

      stock.push({
        productType: type,
        brand: product.brand,
        status,
        remainingPercentage,
        predictedEndDate,
      });
    });
  });

  return stock;
}
