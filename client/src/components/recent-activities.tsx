import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, TrendingUp, Award } from "lucide-react";

interface WasteLog {
  id: string;
  wasteType: string;
  quantity: string;
  city: string;
  date: string;
  energyGenerated: string;
  co2Saved: string;
}

export default function RecentActivities() {
  const [entityId, setEntityId] = useState<string | null>(null);

  // Get entity first
  const { data: entity } = useQuery({
    queryKey: ["/api/entity"],
    retry: false,
  });

  useEffect(() => {
    if (entity?.id) {
      setEntityId(entity.id);
    }
  }, [entity]);

  // Get recent waste logs
  const { data: recentLogs, isLoading } = useQuery<WasteLog[]>({
    queryKey: ["/api/waste-logs", entityId],
    enabled: !!entityId,
    retry: false,
  });

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes} minutes ago`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else {
      const days = Math.floor(diffInMinutes / 1440);
      return `${days} day${days > 1 ? 's' : ''} ago`;
    }
  };

  const getWasteTypeDisplay = (wasteType: string) => {
    const types = {
      organic: 'Organic waste',
      agricultural: 'Agricultural waste',
      industrial: 'Industrial waste',
    };
    return types[wasteType as keyof typeof types] || wasteType;
  };

  if (isLoading) {
    return (
      <Card className="bg-white border border-gray-100 shadow-sm">
        <CardContent className="p-6">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/3 mb-6"></div>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded-lg"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const activities = recentLogs?.slice(0, 5) || [];

  return (
    <Card className="bg-white border border-gray-100 shadow-sm">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Recent Activities</h3>
          <Button variant="ghost" size="sm" className="text-forest-600 hover:text-forest-700">
            View All
          </Button>
        </div>
        
        <div className="space-y-4">
          {activities.length === 0 ? (
            <div className="text-center py-8">
              <Plus className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No activities yet</p>
              <p className="text-sm text-gray-400">Start by logging your first waste entry</p>
            </div>
          ) : (
            activities.map((log) => (
              <div key={log.id} className="flex items-start space-x-4 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-forest-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Plus className="w-4 h-4 text-forest-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    {getWasteTypeDisplay(log.wasteType)} logged
                  </p>
                  <p className="text-xs text-gray-600">
                    {parseFloat(log.quantity).toFixed(1)} tons • {log.city} • {formatTimeAgo(log.date)}
                  </p>
                  <p className="text-xs text-green-600 mt-1">
                    Generated {parseFloat(log.energyGenerated || '0').toFixed(0)} kWh • 
                    Saved {parseFloat(log.co2Saved || '0').toFixed(2)} tons CO₂
                  </p>
                </div>
              </div>
            ))
          )}
          
          {/* Static milestone activity if we have data */}
          {activities.length > 0 && (
            <>
              <div className="flex items-start space-x-4 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-gold-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-4 h-4 text-gold-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">ROI calculation updated</p>
                  <p className="text-xs text-gray-600">New projection: 3.2 years • System generated</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Award className="w-4 h-4 text-green-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">Environmental milestone</p>
                  <p className="text-xs text-gray-600">Contributing to sustainable energy • Keep up the great work!</p>
                </div>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
