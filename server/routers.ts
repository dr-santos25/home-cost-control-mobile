import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import {
  calculateProductAnalysis,
  compareBrands,
  generateShoppingList,
  getStockStatus,
} from "./calculations";
import { generateReportData, compareReportPeriods } from "./reports";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Family Members Router
  family: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getFamilyMembers(ctx.user.id);
    }),

    add: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1),
          monthlyIncome: z.number().min(0).default(0),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await db.addFamilyMember(ctx.user.id, input.name, input.monthlyIncome);
        return { success: true };
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(1),
          monthlyIncome: z.number().min(0),
        })
      )
      .mutation(async ({ input }) => {
        await db.updateFamilyMember(input.id, input.name, input.monthlyIncome);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteFamilyMember(input.id);
        return { success: true };
      }),
  }),

  // Products Router
  products: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserProducts(ctx.user.id);
    }),

    add: protectedProcedure
      .input(
        z.object({
          productType: z.string().min(1),
          brand: z.string().min(1),
          category: z.enum(["alimento", "limpeza", "higiene", "outros"]),
          price: z.number().min(0),
          quantity: z.number().min(0),
          unit: z.enum(["kg", "g", "litro", "ml", "unidade", "pacote"]),
          store: z.string().min(1),
          purchaseDate: z.string(),
          startDate: z.string().optional(),
          endDate: z.string().optional(),
          observations: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await db.addProduct(
          ctx.user.id,
          input.productType,
          input.brand,
          input.category,
          input.price,
          input.quantity,
          input.unit,
          input.store,
          input.purchaseDate,
          input.startDate,
          input.endDate,
          input.observations
        );
        return { success: true };
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          productType: z.string().min(1),
          brand: z.string().min(1),
          category: z.enum(["alimento", "limpeza", "higiene", "outros"]),
          price: z.number().min(0),
          quantity: z.number().min(0),
          unit: z.enum(["kg", "g", "litro", "ml", "unidade", "pacote"]),
          store: z.string().min(1),
          purchaseDate: z.string(),
          startDate: z.string().optional(),
          endDate: z.string().optional(),
          observations: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await db.updateProduct(
          input.id,
          input.productType,
          input.brand,
          input.category,
          input.price,
          input.quantity,
          input.unit,
          input.store,
          input.purchaseDate,
          input.startDate,
          input.endDate,
          input.observations
        );
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteProduct(input.id);
        return { success: true };
      }),
  }),

  // Analysis Router
  analysis: router({
    productAnalysis: protectedProcedure.query(async ({ ctx }) => {
      const products = await db.getUserProducts(ctx.user.id);
      const familyMembers = await db.getFamilyMembers(ctx.user.id);
      const familySize = familyMembers.length || 1;

      return products
        .map((p) => calculateProductAnalysis(p, familySize))
        .filter((a) => a !== null);
    }),

    brandComparison: protectedProcedure.query(async ({ ctx }) => {
      const products = await db.getUserProducts(ctx.user.id);
      return compareBrands(products);
    }),

    shoppingList: protectedProcedure.query(async ({ ctx }) => {
      const products = await db.getUserProducts(ctx.user.id);
      return generateShoppingList(products);
    }),

    stockStatus: protectedProcedure.query(async ({ ctx }) => {
      const products = await db.getUserProducts(ctx.user.id);
      return getStockStatus(products);
    }),
  }),

  // Notifications Router
  notifications: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserNotifications(ctx.user.id);
    }),

    markAsRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.markNotificationAsRead(input.id);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteNotification(input.id);
        return { success: true };
      }),
  }),

  reports: router({
    generateReport: protectedProcedure
      .input(
        z.object({
          startDate: z.date(),
          endDate: z.date(),
        })
      )
      .query(async ({ ctx, input }) => {
        return generateReportData(ctx.user.id, input.startDate, input.endDate);
      }),

    compareReports: protectedProcedure
      .input(
        z.object({
          period1Start: z.date(),
          period1End: z.date(),
          period2Start: z.date(),
          period2End: z.date(),
        })
      )
      .query(async ({ ctx, input }) => {
        return compareReportPeriods(
          ctx.user.id,
          input.period1Start,
          input.period1End,
          input.period2Start,
          input.period2End
        );
      }),
  }),
});

export type AppRouter = typeof appRouter;
