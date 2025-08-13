import { Card, CardContent } from "@/components/ui/card";
import { UtensilsCrossed, Coffee } from "lucide-react";

interface VendorCardProps {
  vendor: {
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
  };
}

export default function VendorCard({ vendor }: VendorCardProps) {
  const Icon = vendor.type === 'food' ? UtensilsCrossed : Coffee;
  
  return (
    <Card>
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div 
              className="w-12 h-12 rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${vendor.color}20` }}
            >
              <Icon 
                className="text-lg" 
                style={{ color: vendor.color }}
                size={20}
              />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{vendor.name}</h3>
              <p className="text-sm text-gray-500">
                {vendor.type === 'food' ? 'Food' : 'Drinks'} Vendor
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-900">
              ${vendor.todayEarnings.toFixed(2)}
            </p>
            <p className="text-sm text-gray-500">Today's earnings</p>
          </div>
        </div>
      </div>
      <CardContent className="p-6">
        <h4 className="text-sm font-semibold text-gray-900 mb-4">Top Items Today</h4>
        <div className="space-y-3">
          {vendor.topItems.length > 0 ? vendor.topItems.map((item, index) => (
            <div key={index} className="flex justify-between items-center">
              <span className="text-sm text-gray-600">{item.name}</span>
              <div className="text-right">
                <span className="text-sm font-medium text-gray-900">{item.count} orders</span>
                <span className="text-xs text-gray-500 ml-2">${item.earnings.toFixed(2)}</span>
              </div>
            </div>
          )) : (
            <p className="text-sm text-gray-500 italic">No orders today</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
