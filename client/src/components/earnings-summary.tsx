import { Card, CardContent } from "@/components/ui/card";
import { DollarSign, CalendarX, Calendar, Clock, ArrowUp } from "lucide-react";

interface EarningsSummaryProps {
  stats?: {
    todayEarnings: number;
    weeklyEarnings: number;
    monthlyEarnings: number;
    activeOrders: number;
  };
}

export default function EarningsSummary({ stats }: EarningsSummaryProps) {
  if (!stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-16 bg-gray-300 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const summaryCards = [
    {
      title: "Today's Earnings",
      value: `$${stats.todayEarnings.toFixed(2)}`,
      icon: DollarSign,
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
      trend: "up 0.0%",
      trendLabel: "vs yesterday"
    },
    {
      title: "Weekly Earnings",
      value: `$${stats.weeklyEarnings.toFixed(2)}`,
      icon: CalendarX,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
      trend: "up 0.0%",
      trendLabel: "vs last week"
    },
    {
      title: "Monthly Earnings",
      value: `$${stats.monthlyEarnings.toFixed(2)}`,
      icon: Calendar,
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
      trend: "up 0.0%",
      trendLabel: "vs last month"
    },
    {
      title: "Active Orders",
      value: stats.activeOrders.toString(),
      icon: Clock,
      iconBg: "bg-orange-100",
      iconColor: "text-orange-600",
      trend: null,
      trendLabel: "Orders in progress"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {summaryCards.map((card, index) => {
        const Icon = card.icon;
        return (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{card.title}</p>
                  <p className="text-2xl font-semibold text-gray-900">{card.value}</p>
                </div>
                <div className={`p-3 ${card.iconBg} rounded-full`}>
                  <Icon className={`${card.iconColor}`} size={20} />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                {card.trend && (
                  <span className="text-green-600">
                    <ArrowUp className="inline h-3 w-3 mr-1" />
                    {card.trend}
                  </span>
                )}
                <span className={`text-gray-500 ${card.trend ? 'ml-2' : ''}`}>
                  {card.trendLabel}
                </span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
