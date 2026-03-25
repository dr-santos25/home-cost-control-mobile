import { describe, it, expect } from "vitest";
import {
  calculateProductAnalysis,
  compareBrands,
  generateShoppingList,
  getStockStatus,
} from "./calculations";
import { Product } from "../drizzle/schema";

// Mock product data
const mockProduct: Product = {
  id: 1,
  userId: 1,
  productType: "Arroz",
  brand: "Tio João",
  category: "alimento",
  price: 25.0,
  quantity: 5,
  unit: "kg",
  store: "Mercado X",
  purchaseDate: new Date("2026-03-01"),
  startDate: new Date("2026-03-01"),
  endDate: new Date("2026-04-01"),
  observations: "Produto de teste",
  createdAt: new Date("2026-03-01"),
  updatedAt: new Date("2026-03-01"),
};

const mockProduct2: Product = {
  ...mockProduct,
  id: 2,
  brand: "Camil",
  price: 22.0,
  startDate: new Date("2026-03-05"),
  endDate: new Date("2026-04-05"),
};

const mockProduct3: Product = {
  ...mockProduct,
  id: 3,
  productType: "Feijão",
  brand: "Carioca",
  price: 8.0,
  quantity: 1,
  unit: "kg",
  startDate: new Date("2026-03-10"),
  endDate: null,
};

describe("Calculations", () => {
  describe("calculateProductAnalysis", () => {
    it("should calculate product analysis correctly", () => {
      const analysis = calculateProductAnalysis(mockProduct, 4);

      expect(analysis).not.toBeNull();
      expect(analysis?.id).toBe(1);
      expect(analysis?.durationDays).toBe(31);
      expect(analysis?.costPerDay).toBeCloseTo(25 / 31, 2);
      expect(analysis?.costPerUnit).toBe(5);
      expect(analysis?.costPerPerson).toBeCloseTo((25 / 31) / 4, 2);
    });

    it("should return null if startDate is missing", () => {
      const productWithoutStart = { ...mockProduct, startDate: null };
      const analysis = calculateProductAnalysis(productWithoutStart, 4);

      expect(analysis).toBeNull();
    });

    it("should predict end date if product is still in use", () => {
      const activeProduct = { ...mockProduct, endDate: null };
      const analysis = calculateProductAnalysis(activeProduct, 4);

      expect(analysis).not.toBeNull();
      expect(analysis?.predictedEndDate).toBeDefined();
    });
  });

  describe("compareBrands", () => {
    it("should compare brands correctly", () => {
      const products = [mockProduct, mockProduct2];
      const comparisons = compareBrands(products);

      expect(comparisons).toHaveLength(1);
      expect(comparisons[0]?.productType).toBe("Arroz");
      expect(comparisons[0]?.brands).toHaveLength(2);

      // Check that brands are sorted by efficiency
      const firstBrand = comparisons[0]?.brands[0];
      expect(firstBrand).toBeDefined();
      expect(firstBrand?.brand).toBe("Camil"); // Camil has better efficiency
    });

    it("should handle multiple product types", () => {
      const products = [mockProduct, mockProduct2, mockProduct3];
      const comparisons = compareBrands(products);

      expect(comparisons).toHaveLength(2);
      const types = comparisons.map((c) => c.productType);
      expect(types).toContain("Arroz");
      expect(types).toContain("Feijão");
    });
  });

  describe("generateShoppingList", () => {
    it("should generate shopping list for finished products", () => {
      const products = [mockProduct];
      const list = generateShoppingList(products);

      // mockProduct has endDate, so it should be in shopping list
      expect(list.length).toBeGreaterThan(0);
    });

    it("should prioritize products by days until needed", () => {
      const products = [mockProduct, mockProduct2];
      const list = generateShoppingList(products);

      // List should be sorted by daysUntilNeeded
      for (let i = 0; i < list.length - 1; i++) {
        expect(list[i]!.daysUntilNeeded).toBeLessThanOrEqual(list[i + 1]!.daysUntilNeeded);
      }
    });
  });

  describe("getStockStatus", () => {
    it("should correctly identify finished products", () => {
      const products = [mockProduct];
      const stock = getStockStatus(products);

      const finishedProduct = stock.find((s) => s.status === "finished");
      expect(finishedProduct).toBeDefined();
      expect(finishedProduct?.productType).toBe("Arroz");
    });

    it("should correctly identify in-use products", () => {
      const products = [mockProduct3];
      const stock = getStockStatus(products);

      const inUseProduct = stock.find((s) => s.status === "in_use");
      expect(inUseProduct).toBeDefined();
      expect(inUseProduct?.productType).toBe("Feijão");
    });

    it("should calculate remaining percentage for in-use products", () => {
      const products = [mockProduct3];
      const stock = getStockStatus(products);

      const inUseProduct = stock.find((s) => s.status === "in_use");
      expect(inUseProduct?.remainingPercentage).toBeDefined();
      expect(inUseProduct?.remainingPercentage).toBeGreaterThanOrEqual(0);
      expect(inUseProduct?.remainingPercentage).toBeLessThanOrEqual(100);
    });
  });
});
