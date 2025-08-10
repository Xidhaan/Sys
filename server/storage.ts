import { 
  categories, 
  menuItems, 
  orders, 
  adminUsers,
  type Category,
  type InsertCategory,
  type MenuItem,
  type InsertMenuItem,
  type UpdateMenuItem,
  type Order,
  type InsertOrder,
  type UpdateOrder,
  type AdminUser,
  type InsertAdminUser 
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, ilike } from "drizzle-orm";

export interface IStorage {
  // Categories
  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;
  
  // Menu Items
  getMenuItems(): Promise<(MenuItem & { category?: Category })[]>;
  getMenuItemsByCategory(categoryId: string): Promise<MenuItem[]>;
  getMenuItem(id: string): Promise<MenuItem | undefined>;
  createMenuItem(item: InsertMenuItem): Promise<MenuItem>;
  updateMenuItem(id: string, item: UpdateMenuItem): Promise<MenuItem>;
  deleteMenuItem(id: string): Promise<void>;
  toggleMenuItemStock(id: string): Promise<MenuItem>;
  
  // Orders
  getOrders(): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: string, status: string): Promise<Order>;
  getOrdersByStatus(status: string): Promise<Order[]>;
  
  // Admin Users
  getAdminUser(username: string): Promise<AdminUser | undefined>;
  getAdminUserById(id: string): Promise<AdminUser | undefined>;
  createAdminUser(user: InsertAdminUser): Promise<AdminUser>;
}

export class DatabaseStorage implements IStorage {
  // Categories
  async getCategories(): Promise<Category[]> {
    return db.select().from(categories).orderBy(categories.displayOrder, categories.name);
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }

  // Menu Items
  async getMenuItems(): Promise<(MenuItem & { category?: Category })[]> {
    return db
      .select()
      .from(menuItems)
      .leftJoin(categories, eq(menuItems.categoryId, categories.id))
      .then(results => 
        results.map(({ menu_items, categories: category }) => ({
          ...menu_items,
          category: category || undefined
        }))
      );
  }

  async getMenuItemsByCategory(categoryId: string): Promise<MenuItem[]> {
    return db.select().from(menuItems).where(eq(menuItems.categoryId, categoryId));
  }

  async getMenuItem(id: string): Promise<MenuItem | undefined> {
    const [item] = await db.select().from(menuItems).where(eq(menuItems.id, id));
    return item;
  }

  async createMenuItem(item: InsertMenuItem): Promise<MenuItem> {
    const [newItem] = await db.insert(menuItems).values({
      ...item,
      updatedAt: new Date()
    }).returning();
    return newItem;
  }

  async updateMenuItem(id: string, item: UpdateMenuItem): Promise<MenuItem> {
    const [updatedItem] = await db
      .update(menuItems)
      .set({
        ...item,
        updatedAt: new Date()
      })
      .where(eq(menuItems.id, id))
      .returning();
    return updatedItem;
  }

  async deleteMenuItem(id: string): Promise<void> {
    await db.delete(menuItems).where(eq(menuItems.id, id));
  }

  async toggleMenuItemStock(id: string): Promise<MenuItem> {
    const item = await this.getMenuItem(id);
    if (!item) throw new Error('Menu item not found');
    
    const [updatedItem] = await db
      .update(menuItems)
      .set({
        inStock: !item.inStock,
        updatedAt: new Date()
      })
      .where(eq(menuItems.id, id))
      .returning();
    return updatedItem;
  }

  // Orders
  async getOrders(): Promise<Order[]> {
    return db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    // Generate order number
    const orderNumber = `ORD${Date.now().toString().slice(-6)}`;
    
    const [newOrder] = await db.insert(orders).values({
      ...order,
      orderNumber,
      updatedAt: new Date()
    }).returning();
    return newOrder;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    const [updatedOrder] = await db
      .update(orders)
      .set({
        status,
        updatedAt: new Date()
      })
      .where(eq(orders.id, id))
      .returning();
    return updatedOrder;
  }

  async getOrdersByStatus(status: string): Promise<Order[]> {
    return db.select().from(orders).where(eq(orders.status, status)).orderBy(desc(orders.createdAt));
  }

  // Admin Users
  async getAdminUser(username: string): Promise<AdminUser | undefined> {
    const [user] = await db.select().from(adminUsers).where(eq(adminUsers.username, username));
    return user;
  }

  async getAdminUserById(id: string): Promise<AdminUser | undefined> {
    const [user] = await db.select().from(adminUsers).where(eq(adminUsers.id, id));
    return user;
  }

  async createAdminUser(user: InsertAdminUser): Promise<AdminUser> {
    const [newUser] = await db.insert(adminUsers).values(user).returning();
    return newUser;
  }
}

export const storage = new DatabaseStorage();
