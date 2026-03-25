import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, familyMembers, products, notifications } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Family Members
export async function getFamilyMembers(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(familyMembers).where(eq(familyMembers.userId, userId));
}

export async function addFamilyMember(userId: number, name: string, monthlyIncome: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(familyMembers).values({
    userId,
    name,
    monthlyIncome: monthlyIncome.toString(),
  });
}

export async function updateFamilyMember(id: number, name: string, monthlyIncome: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(familyMembers)
    .set({ name, monthlyIncome: monthlyIncome.toString() })
    .where(eq(familyMembers.id, id));
}

export async function deleteFamilyMember(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(familyMembers).where(eq(familyMembers.id, id));
}

// Products
export async function getUserProducts(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(products).where(eq(products.userId, userId));
}

export async function addProduct(
  userId: number,
  productType: string,
  brand: string,
  category: string,
  price: number,
  quantity: number,
  unit: string,
  store: string,
  purchaseDate: string,
  startDate?: string,
  endDate?: string,
  observations?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(products).values({
    userId,
    productType,
    brand,
    category: category as any,
    price: price.toString(),
    quantity: quantity.toString(),
    unit: unit as any,
    store,
    purchaseDate: purchaseDate as any,
    startDate: startDate as any,
    endDate: endDate as any,
    observations,
  });
}

export async function updateProduct(
  id: number,
  productType: string,
  brand: string,
  category: string,
  price: number,
  quantity: number,
  unit: string,
  store: string,
  purchaseDate: string,
  startDate?: string,
  endDate?: string,
  observations?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db
    .update(products)
    .set({
      productType,
      brand,
      category: category as any,
      price: price.toString(),
      quantity: quantity.toString(),
      unit: unit as any,
      store,
      purchaseDate: purchaseDate as any,
      startDate: startDate as any,
      endDate: endDate as any,
      observations,
    })
    .where(eq(products.id, id));
}

export async function deleteProduct(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(products).where(eq(products.id, id));
}

// Notifications
export async function getUserNotifications(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(notifications).where(eq(notifications.userId, userId));
}

export async function addNotification(
  userId: number,
  type: string,
  productType: string,
  message: string,
  productId?: number
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(notifications).values({
    userId,
    type: type as any,
    productType,
    message,
    productId,
    read: 0,
  });
}

export async function markNotificationAsRead(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(notifications).set({ read: 1 }).where(eq(notifications.id, id));
}

export async function deleteNotification(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.delete(notifications).where(eq(notifications.id, id));
}
