import { describe, it, expect, vi, beforeEach } from "vitest";
import { generateReportData, compareReportPeriods } from "./reports";
import * as db from "./db";

// Mock do banco de dados
vi.mock("./db", () => ({
  getDb: vi.fn(),
}));

describe("Reports", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("generateReportData", () => {
    it("should return empty report when no products found", async () => {
      // Mock do banco de dados retornando vazio
      const mockDb = {
        select: vi.fn().mockReturnThis(),
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([]),
      };

      vi.mocked(db.getDb).mockResolvedValue(mockDb as any);

      const startDate = new Date("2026-01-01");
      const endDate = new Date("2026-01-31");

      const report = await generateReportData(1, startDate, endDate);

      expect(report).toBeDefined();
      expect(report.months).toHaveLength(0);
      expect(report.totalSpent).toBe(0);
      expect(report.summary.totalProducts).toBe(0);
    });

    it("should throw error when database is not available", async () => {
      vi.mocked(db.getDb).mockResolvedValue(null);

      const startDate = new Date("2026-01-01");
      const endDate = new Date("2026-01-31");

      await expect(generateReportData(1, startDate, endDate)).rejects.toThrow(
        "Database not available"
      );
    });
  });

  describe("compareReportPeriods", () => {
    it("should calculate differences between two periods", async () => {
      const mockDb = {
        select: vi.fn().mockReturnThis(),
        from: vi.fn().mockReturnThis(),
        where: vi.fn().mockResolvedValue([]),
      };

      vi.mocked(db.getDb).mockResolvedValue(mockDb as any);

      const period1Start = new Date("2026-01-01");
      const period1End = new Date("2026-01-31");
      const period2Start = new Date("2026-02-01");
      const period2End = new Date("2026-02-28");

      const comparison = await compareReportPeriods(
        1,
        period1Start,
        period1End,
        period2Start,
        period2End
      );

      expect(comparison).toBeDefined();
      expect(comparison.period1).toBeDefined();
      expect(comparison.period2).toBeDefined();
      expect(comparison.comparison).toBeDefined();
      expect(comparison.comparison.spentDifference).toBeDefined();
      expect(comparison.comparison.spentPercentageChange).toBeDefined();
    });
  });
});
