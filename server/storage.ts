import { type Vendor, type MenuItem, type Order, type InsertVendor, type InsertMenuItem, type InsertOrder } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Vendors
  getVendors(): Promise<Vendor[]>;
  getVendor(id: string): Promise<Vendor | undefined>;
  createVendor(vendor: InsertVendor): Promise<Vendor>;

  // Menu Items
  getMenuItems(): Promise<MenuItem[]>;
  getMenuItemsByVendor(vendorId: string): Promise<MenuItem[]>;
  getMenuItem(id: string): Promise<MenuItem | undefined>;
  createMenuItem(menuItem: InsertMenuItem): Promise<MenuItem>;

  // Orders
  getOrders(): Promise<Order[]>;
  getOrdersByVendor(vendorId: string): Promise<Order[]>;
  getOrder(id: string): Promise<Order | undefined>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;
  getOrdersByDateRange(startDate: Date, endDate: Date): Promise<Order[]>;
  clearOrders(): Promise<void>;
}

export class MemStorage implements IStorage {
  private vendors: Map<string, Vendor>;
  private menuItems: Map<string, MenuItem>;
  private orders: Map<string, Order>;
  private orderCounter: number;
  private shouldInitializeOrders: boolean = true;

  constructor() {
    this.vendors = new Map();
    this.menuItems = new Map();
    this.orders = new Map();
    this.orderCounter = 1234; // Start from 1234 as shown in design

    // Initialize with default vendors and menu items
    this.initializeData();
  }

  private async initializeData() {
    // Create vendors
    const jenny = await this.createVendor({
      name: "Auntie Jenny",
      type: "food",
      color: "#E91E63"
    });

    const mobeen = await this.createVendor({
      name: "Uncle Mobeen",
      type: "drinks",
      color: "#9C27B0"
    });

    // Jenny's menu items
    await this.createMenuItem({
      vendorId: jenny.id,
      name: "Rice",
      price: "1.00",
      description: "Steamed white rice",
      available: 1
    });

    await this.createMenuItem({
      vendorId: jenny.id,
      name: "Tomato-egg stir fry",
      price: "0.50",
      description: "Fresh tomatoes with scrambled eggs",
      available: 1
    });

    await this.createMenuItem({
      vendorId: jenny.id,
      name: "Grilled Chinese Chives and Prawn Dumplings (1 piece)",
      price: "0.70",
      description: "Single dumpling with chives and prawn",
      available: 1
    });

    await this.createMenuItem({
      vendorId: jenny.id,
      name: "Grilled Chinese Chives and Prawn Dumplings (3 pieces)",
      price: "2.00",
      description: "Three dumplings with chives and prawn",
      available: 1
    });

    await this.createMenuItem({
      vendorId: jenny.id,
      name: "Bean sprout and carrot stir fry",
      price: "0.40",
      description: "Fresh bean sprouts with carrots",
      available: 1
    });

    await this.createMenuItem({
      vendorId: jenny.id,
      name: "Water spinach",
      price: "0.40",
      description: "Stir-fried water spinach",
      available: 1
    });

    await this.createMenuItem({
      vendorId: jenny.id,
      name: "Minced meat",
      price: "0.70",
      description: "Seasoned minced meat",
      available: 1
    });

    // Mobeen's menu items
    await this.createMenuItem({
      vendorId: mobeen.id,
      name: "Iced lemon tea",
      price: "1.80",
      description: "Refreshing iced tea with lemon",
      available: 1
    });

    await this.createMenuItem({
      vendorId: mobeen.id,
      name: "Ice blended matcha latte",
      price: "3.20",
      description: "Creamy matcha latte blended with ice",
      available: 1
    });

    await this.createMenuItem({
      vendorId: mobeen.id,
      name: "Iced coffee",
      price: "2.50",
      description: "Cold brew coffee with ice",
      available: 1
    });

    await this.createMenuItem({
      vendorId: mobeen.id,
      name: "Fresh mango smoothie",
      price: "3.80",
      description: "Smooth mango blend",
      available: 1
    });

    await this.createMenuItem({
      vendorId: mobeen.id,
      name: "Strawberry lemonade",
      price: "2.80",
      description: "Sweet and tart strawberry lemonade",
      available: 1
    });

    await this.createMenuItem({
      vendorId: mobeen.id,
      name: "Chocolate milkshake",
      price: "4.50",
      description: "Rich chocolate milkshake",
      available: 1
    });

    // No sample orders - system starts with empty orders
  }

  async getVendors(): Promise<Vendor[]> {
    return Array.from(this.vendors.values());
  }

  async getVendor(id: string): Promise<Vendor | undefined> {
    return this.vendors.get(id);
  }

  async createVendor(insertVendor: InsertVendor): Promise<Vendor> {
    const id = randomUUID();
    const vendor: Vendor = { ...insertVendor, id };
    this.vendors.set(id, vendor);
    return vendor;
  }

  async getMenuItems(): Promise<MenuItem[]> {
    return Array.from(this.menuItems.values());
  }

  async getMenuItemsByVendor(vendorId: string): Promise<MenuItem[]> {
    return Array.from(this.menuItems.values()).filter(item => item.vendorId === vendorId);
  }

  async getMenuItem(id: string): Promise<MenuItem | undefined> {
    return this.menuItems.get(id);
  }

  async createMenuItem(insertMenuItem: InsertMenuItem): Promise<MenuItem> {
    const id = randomUUID();
    const menuItem: MenuItem = { 
      ...insertMenuItem, 
      id,
      description: insertMenuItem.description || null,
      available: insertMenuItem.available || 1
    };
    this.menuItems.set(id, menuItem);
    return menuItem;
  }

  async getOrders(): Promise<Order[]> {
    return Array.from(this.orders.values()).sort((a, b) => 
      new Date(b.orderTime).getTime() - new Date(a.orderTime).getTime()
    );
  }

  async getOrdersByVendor(vendorId: string): Promise<Order[]> {
    return Array.from(this.orders.values())
      .filter(order => order.vendorId === vendorId)
      .sort((a, b) => new Date(b.orderTime).getTime() - new Date(a.orderTime).getTime());
  }

  async getOrder(id: string): Promise<Order | undefined> {
    return this.orders.get(id);
  }

  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const id = randomUUID();
    const order: Order = { 
      ...insertOrder, 
      id,
      orderTime: new Date(),
      status: insertOrder.status || "received",
      notes: insertOrder.notes || null
    };
    this.orders.set(id, order);
    return order;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (order) {
      const updatedOrder = { ...order, status };
      this.orders.set(id, updatedOrder);
      return updatedOrder;
    }
    return undefined;
  }

  async getOrdersByDateRange(startDate: Date, endDate: Date): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(order => {
      const orderDate = new Date(order.orderTime);
      return orderDate >= startDate && orderDate <= endDate;
    });
  }

  async clearOrders(): Promise<void> {
    this.orders.clear();
    this.orderCounter = 1234;
    this.shouldInitializeOrders = false;
  }
}

export const storage = new MemStorage();
