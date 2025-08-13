import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Bell, DollarSign, CheckCircle } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

interface Vendor {
  id: string;
  name: string;
  type: string;
  color: string;
}

export default function Settings() {
  const [, setLocation] = useLocation();
  const [notifications, setNotifications] = useState({
    newOrders: true,
    dailyEarnings: true,
    lowStock: false,
  });

  const { data: vendors = [] } = useQuery<Vendor[]>({
    queryKey: ["/api/vendors"],
  });

  const handleNotificationChange = (key: keyof typeof notifications) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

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
            <Button variant="ghost" onClick={() => setLocation('/')} className="px-3 py-2 text-sm font-medium">
              Dashboard
            </Button>
            <Button variant="ghost" onClick={() => setLocation('/orders')} className="px-3 py-2 text-sm font-medium">
              Orders
            </Button>
            <Button variant="default" className="px-3 py-2 text-sm font-medium">
              Settings
            </Button>
          </nav>
        </div>

        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">System Settings</h3>
            
            {/* Integration Settings */}
            <div className="mb-8">
              <h4 className="text-sm font-semibold text-gray-900 mb-4">Student System Integration</h4>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                  <div>
                    <p className="text-sm font-medium text-green-800">Connected to St. Nicholas Canteen Student System</p>
                    <p className="text-xs text-green-600 mt-1">Real-time order sync enabled</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Notification Settings */}
            <div className="mb-8">
              <h4 className="text-sm font-semibold text-gray-900 mb-4">Notification Preferences</h4>
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="new-orders"
                    checked={notifications.newOrders}
                    onCheckedChange={() => handleNotificationChange('newOrders')}
                  />
                  <label htmlFor="new-orders" className="text-sm text-gray-700">
                    New order notifications
                  </label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="daily-earnings"
                    checked={notifications.dailyEarnings}
                    onCheckedChange={() => handleNotificationChange('dailyEarnings')}
                  />
                  <label htmlFor="daily-earnings" className="text-sm text-gray-700">
                    Daily earnings summary
                  </label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="low-stock"
                    checked={notifications.lowStock}
                    onCheckedChange={() => handleNotificationChange('lowStock')}
                  />
                  <label htmlFor="low-stock" className="text-sm text-gray-700">
                    Low stock alerts
                  </label>
                </div>
              </div>
            </div>

            {/* Vendor Information */}
            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-4">Vendor Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {vendors.map(vendor => (
                  <div key={vendor.id} className="p-4 border border-gray-200 rounded-lg">
                    <h5 className="font-medium text-gray-900 mb-2">
                      {vendor.name} - {vendor.type === 'food' ? 'Food' : 'Drinks'} Vendor
                    </h5>
                    <p className="text-sm text-gray-600 mb-2">
                      {vendor.type === 'food' 
                        ? 'Specializes in Asian cuisine and traditional dishes'
                        : 'Fresh beverages and specialty drinks'
                      }
                    </p>
                    <div className="text-xs text-gray-500">
                      <p>Menu items: {vendor.type === 'food' ? '7' : '6'}</p>
                      <p>Average order value: {vendor.type === 'food' ? '$1.85' : '$2.95'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
