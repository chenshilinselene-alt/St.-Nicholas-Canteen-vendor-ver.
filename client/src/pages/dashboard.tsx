import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Bell, DollarSign, CalendarX, Calendar, Clock, CheckCircle, Timer, ArrowUp } from "lucide-react";
import { useState } from "react";
import VendorCard from "@/components/vendor-card";
import EarningsSummary from "@/components/earnings-summary";
import { useLocation } from "wouter";

interface DashboardStats {
  todayEarnings: number;
  weeklyEarnings: number;
  monthlyEarnings: number;
  activeOrders: number;
  vendors: Array<{
    id: string;
    name: string;
    type: string;
    color: string;
    todayEarnings: number;
    topItems: Array<{
      name: string;
      count: number;
      earnings: number;
    }>;
  }>;
}

interface RecentOrder {
  id: string;
  orderNumber: number;
  studentName: string;
  studentClass: string;
  vendorId: string;
  items: string[];
  total: string;
  status: string;
  orderTime: string;
  pickupTime: string;
  notes?: string;
}

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [vendorFilter, setVendorFilter] = useState("all");

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: orders = [], isLoading: ordersLoading } = useQuery<RecentOrder[]>({
    queryKey: ["/api/orders", "all", "all", ""],
  });

  const recentOrders = orders.slice(0, 3);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'ready':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'preparing':
        return <Timer className="h-4 w-4 text-orange-600" />;
      default:
        return <Clock className="h-4 w-4 text-blue-600" />;
    }
  };

  const formatOrderItems = (items: string[]) => {
    try {
      return items.map(itemStr => {
        const item = JSON.parse(itemStr);
        return `${item.quantity || 1}x ${item.name}`;
      }).join(', ');
    } catch {
      return 'Invalid order data';
    }
  };

  const formatTimeAgo = (orderTime: string) => {
    const now = new Date();
    const orderDate = new Date(orderTime);
    const diffInMinutes = Math.floor((now.getTime() - orderDate.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes === 1) return '1 min ago';
    if (diffInMinutes < 60) return `${diffInMinutes} mins ago`;
    
    const hours = Math.floor(diffInMinutes / 60);
    if (hours === 1) return '1 hour ago';
    return `${hours} hours ago`;
  };

  if (statsLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="animate-pulse p-8">
          <div className="h-8 bg-gray-300 rounded w-1/4 mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg h-32"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold text-gray-900">St. Nicholas Canteen</h1>
                  <p className="text-sm text-gray-500">Vendor Dashboard</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Button variant="ghost" size="sm" className="relative">
                  <Bell className="h-5 w-5 text-gray-400" />
                  <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-600 text-white text-xs rounded-full flex items-center justify-center">
                    3
                  </span>
                </Button>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                <span className="text-sm font-medium text-gray-700">Admin User</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation */}
        <div className="mb-8">
          <nav className="flex space-x-8">
            <Button variant="default" className="px-3 py-2 text-sm font-medium">
              Dashboard
            </Button>
            <Button variant="ghost" onClick={() => setLocation('/orders')} className="px-3 py-2 text-sm font-medium">
              Orders
            </Button>
            <Button variant="ghost" onClick={() => setLocation('/settings')} className="px-3 py-2 text-sm font-medium">
              Settings
            </Button>
          </nav>
        </div>

        {/* Vendor Filter */}
        <div className="mb-6">
          <div className="flex items-center space-x-4">
            <label className="text-sm font-medium text-gray-700">View:</label>
            <Select value={vendorFilter} onValueChange={setVendorFilter}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Vendors</SelectItem>
                <SelectItem value="jenny">Auntie Jenny (Food)</SelectItem>
                <SelectItem value="mobeen">Uncle Mobeen (Drinks)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Earnings Summary */}
        <EarningsSummary stats={stats} />

        {/* Vendor Performance Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {stats?.vendors.map((vendor) => (
            <VendorCard key={vendor.id} vendor={vendor} />
          ))}
        </div>

        {/* Recent Activity */}
        <Card>
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
          </div>
          <CardContent className="p-6">
            {ordersLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse flex items-center space-x-4">
                    <div className="w-10 h-10 bg-gray-300 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-300 rounded w-1/2 mt-1"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : recentOrders.length > 0 ? (
              <div className="space-y-4">
                {recentOrders.map((order) => (
                  <div key={order.id} className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      {getStatusIcon(order.status)}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        Order #{order.orderNumber} {order.status === 'completed' ? 'completed' : 'received'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {formatOrderItems(order.items)} by {order.studentName} • Pickup: {order.pickupTime} • {formatTimeAgo(order.orderTime)}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-gray-900">${order.total}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Clock className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p>No recent activity</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
