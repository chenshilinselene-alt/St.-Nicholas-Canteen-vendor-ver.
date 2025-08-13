import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle, Clock, Timer } from "lucide-react";

interface Order {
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

interface Vendor {
  id: string;
  name: string;
  type: string;
  color: string;
}

interface OrderTableProps {
  orders: Order[];
  vendors: Vendor[];
  isLoading: boolean;
  onStatusChange: (orderId: string, status: string) => void;
  isUpdating: boolean;
}

export default function OrderTable({ orders, vendors, isLoading, onStatusChange, isUpdating }: OrderTableProps) {
  const getVendorInfo = (vendorId: string) => {
    return vendors.find(v => v.id === vendorId) || { name: 'Unknown', color: '#gray' };
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      received: { label: 'Received', className: 'bg-blue-100 text-blue-800' },
      preparing: { label: 'Preparing', className: 'bg-yellow-100 text-yellow-800' },
      ready: { label: 'Ready', className: 'bg-green-100 text-green-800' },
      completed: { label: 'Completed', className: 'bg-gray-100 text-gray-800' },
    };
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.received;
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  const formatOrderItems = (items: string[]) => {
    try {
      return items.map(itemStr => {
        const item = JSON.parse(itemStr);
        return (
          <div key={item.name}>
            {item.quantity || 1}x {item.name} (${item.price})
          </div>
        );
      });
    } catch {
      return <div>Invalid order data</div>;
    }
  };

  const formatTime = (orderTime: string) => {
    const date = new Date(orderTime);
    const time = date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
    
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    let timeAgo;
    if (diffInMinutes < 1) timeAgo = 'Just now';
    else if (diffInMinutes === 1) timeAgo = '1 min ago';
    else if (diffInMinutes < 60) timeAgo = `${diffInMinutes} mins ago`;
    else {
      const hours = Math.floor(diffInMinutes / 60);
      timeAgo = hours === 1 ? '1 hour ago' : `${hours} hours ago`;
    }
    
    return { time, timeAgo };
  };

  if (isLoading) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vendor</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {[...Array(5)].map((_, i) => (
              <tr key={i}>
                <td className="px-6 py-4"><Skeleton className="h-4 w-16" /></td>
                <td className="px-6 py-4"><Skeleton className="h-4 w-24" /></td>
                <td className="px-6 py-4"><Skeleton className="h-4 w-32" /></td>
                <td className="px-6 py-4"><Skeleton className="h-4 w-20" /></td>
                <td className="px-6 py-4"><Skeleton className="h-4 w-12" /></td>
                <td className="px-6 py-4"><Skeleton className="h-4 w-16" /></td>
                <td className="px-6 py-4"><Skeleton className="h-4 w-16" /></td>
                <td className="px-6 py-4"><Skeleton className="h-4 w-20" /></td>
                <td className="px-6 py-4"><Skeleton className="h-8 w-24" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Items</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vendor</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pickup Time</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ordered</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {orders.length === 0 ? (
            <tr>
              <td colSpan={9} className="px-6 py-12 text-center text-gray-500">
                <Clock className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p>No orders found</p>
              </td>
            </tr>
          ) : (
            orders.map((order) => {
              const vendor = getVendorInfo(order.vendorId);
              const { time, timeAgo } = formatTime(order.orderTime);
              
              return (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">#{order.orderNumber}</div>
                    <div className="text-sm text-gray-500">Order ID</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{order.studentName}</div>
                    <div className="text-sm text-gray-500">{order.studentClass}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">
                      {formatOrderItems(order.items)}
                      {order.notes && (
                        <div className="text-xs text-gray-500 italic mt-1">{order.notes}</div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div 
                        className="w-2 h-2 rounded-full mr-2"
                        style={{ backgroundColor: vendor.color }}
                      ></div>
                      <span className="text-sm text-gray-900">{vendor.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">${order.total}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(order.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="font-medium">{order.pickupTime}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div>{time}</div>
                    <div>{timeAgo}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <Select 
                      value={order.status} 
                      onValueChange={(value) => onStatusChange(order.id, value)}
                      disabled={order.status === 'completed' || isUpdating}
                    >
                      <SelectTrigger className="w-32 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="received">Received</SelectItem>
                        <SelectItem value="preparing">Preparing</SelectItem>
                        <SelectItem value="ready">Ready</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
      
      {/* Pagination */}
      <div className="px-6 py-4 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Showing <span className="font-medium">1</span> to <span className="font-medium">{orders.length}</span> of <span className="font-medium">{orders.length}</span> results
          </div>
        </div>
      </div>
    </div>
  );
}
