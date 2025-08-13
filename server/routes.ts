import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertOrderSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all vendors
  app.get("/api/vendors", async (req, res) => {
    try {
      const vendors = await storage.getVendors();
      res.json(vendors);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch vendors" });
    }
  });

  // Get menu items by vendor
  app.get("/api/vendors/:vendorId/menu", async (req, res) => {
    try {
      const { vendorId } = req.params;
      const menuItems = await storage.getMenuItemsByVendor(vendorId);
      res.json(menuItems);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch menu items" });
    }
  });

  // Get all orders
  app.get("/api/orders", async (req, res) => {
    try {
      const { vendorId, status, date } = req.query;
      let orders = await storage.getOrders();

      if (vendorId && vendorId !== 'all') {
        orders = orders.filter(order => order.vendorId === vendorId);
      }

      if (status && status !== 'all') {
        orders = orders.filter(order => order.status === status);
      }

      if (date) {
        const filterDate = new Date(date as string);
        const startOfDay = new Date(filterDate);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(filterDate);
        endOfDay.setHours(23, 59, 59, 999);
        
        orders = orders.filter(order => {
          const orderDate = new Date(order.orderTime);
          return orderDate >= startOfDay && orderDate <= endOfDay;
        });
      }

      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  // Create new order
  app.post("/api/orders", async (req, res) => {
    try {
      const validatedOrder = insertOrderSchema.parse(req.body);
      const order = await storage.createOrder(validatedOrder);
      res.status(201).json(order);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid order data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create order" });
      }
    }
  });

  // Update order status
  app.patch("/api/orders/:orderId/status", async (req, res) => {
    try {
      const { orderId } = req.params;
      const { status } = req.body;

      if (!status || !['received', 'preparing', 'ready', 'completed'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      const updatedOrder = await storage.updateOrderStatus(orderId, status);
      if (!updatedOrder) {
        return res.status(404).json({ message: "Order not found" });
      }

      res.json(updatedOrder);
    } catch (error) {
      res.status(500).json({ message: "Failed to update order status" });
    }
  });

  // Clear all orders
  app.delete("/api/orders", async (req, res) => {
    try {
      await storage.clearOrders();
      res.json({ message: "All orders cleared successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to clear orders" });
    }
  });

  // Get earnings summary
  app.get("/api/earnings", async (req, res) => {
    try {
      const { vendorId, period } = req.query;
      const now = new Date();
      let startDate: Date;
      let endDate = new Date(now);

      switch (period) {
        case 'today':
          startDate = new Date(now);
          startDate.setHours(0, 0, 0, 0);
          endDate.setHours(23, 59, 59, 999);
          break;
        case 'week':
          startDate = new Date(now);
          startDate.setDate(now.getDate() - 7);
          break;
        case 'month':
          startDate = new Date(now);
          startDate.setMonth(now.getMonth() - 1);
          break;
        default:
          startDate = new Date(now);
          startDate.setHours(0, 0, 0, 0);
          endDate.setHours(23, 59, 59, 999);
      }

      let orders = await storage.getOrdersByDateRange(startDate, endDate);
      
      if (vendorId && vendorId !== 'all') {
        orders = orders.filter(order => order.vendorId === vendorId);
      }

      // Only count completed orders for earnings
      const completedOrders = orders.filter(order => order.status === 'completed');
      const total = completedOrders.reduce((sum, order) => sum + parseFloat(order.total), 0);

      res.json({ total: total.toFixed(2), orderCount: completedOrders.length });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch earnings" });
    }
  });

  // Get dashboard stats
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const now = new Date();
      const vendors = await storage.getVendors();
      const allOrders = await storage.getOrders();

      // Calculate earnings for different periods
      const todayStart = new Date(now);
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date(now);
      todayEnd.setHours(23, 59, 59, 999);

      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - 7);

      const monthStart = new Date(now);
      monthStart.setMonth(now.getMonth() - 1);

      const todayOrders = allOrders.filter(order => {
        const orderDate = new Date(order.orderTime);
        return orderDate >= todayStart && orderDate <= todayEnd && order.status === 'completed';
      });

      const weekOrders = allOrders.filter(order => {
        const orderDate = new Date(order.orderTime);
        return orderDate >= weekStart && order.status === 'completed';
      });

      const monthOrders = allOrders.filter(order => {
        const orderDate = new Date(order.orderTime);
        return orderDate >= monthStart && order.status === 'completed';
      });

      const activeOrders = allOrders.filter(order => 
        ['received', 'preparing', 'ready'].includes(order.status)
      );

      const stats = {
        todayEarnings: todayOrders.reduce((sum, order) => sum + parseFloat(order.total), 0),
        weeklyEarnings: weekOrders.reduce((sum, order) => sum + parseFloat(order.total), 0),
        monthlyEarnings: monthOrders.reduce((sum, order) => sum + parseFloat(order.total), 0),
        activeOrders: activeOrders.length,
        vendors: vendors.map(vendor => {
          const vendorTodayOrders = todayOrders.filter(order => order.vendorId === vendor.id);
          const vendorTodayEarnings = vendorTodayOrders.reduce((sum, order) => sum + parseFloat(order.total), 0);
          
          // Get top items for today
          const itemCounts: { [key: string]: { count: number, earnings: number } } = {};
          
          vendorTodayOrders.forEach(order => {
            order.items.forEach(itemStr => {
              try {
                const item = JSON.parse(itemStr);
                if (!itemCounts[item.name]) {
                  itemCounts[item.name] = { count: 0, earnings: 0 };
                }
                itemCounts[item.name].count += item.quantity || 1;
                itemCounts[item.name].earnings += parseFloat(item.price) * (item.quantity || 1);
              } catch (e) {
                console.error('Error parsing item:', e);
              }
            });
          });

          const topItems = Object.entries(itemCounts)
            .map(([name, data]) => ({ name, ...data }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 3);

          return {
            ...vendor,
            todayEarnings: vendorTodayEarnings,
            topItems
          };
        })
      };

      res.json(stats);
    } catch (error) {
      console.error('Dashboard stats error:', error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
