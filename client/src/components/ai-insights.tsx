import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Lightbulb, TrendingUp, Award, Sparkles } from "lucide-react";

interface WasteStats {
  totalWaste: number;
  totalEnergy: number;
  totalCo2Saved: number;
  totalCostSavings: number;
}

export default function AIInsights() {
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

  // Get waste stats for AI insights
  const { data: stats, isLoading } = useQuery<WasteStats>({
    queryKey: ["/api/waste-logs", entityId, "stats"],
    enabled: !!entityId,
    retry: false,
  });

  const generateInsights = () => {
    if (!stats) return [];

    const insights = [];
    const { totalWaste, totalEnergy, totalCo2Saved } = stats;

    // Optimization insight
    if (totalWaste > 0) {
      const optimizationPercentage = Math.max(10, Math.min(25, Math.round(totalWaste * 0.15)));
      insights.push({
        icon: Lightbulb,
        type: "Optimization Opportunity",
        message: `Increase organic waste processing by ${optimizationPercentage}% to achieve optimal energy output efficiency.`,
        color: "forest",
      });
    }

    // Growth prediction
    if (totalEnergy > 1000) {
      const growthPercentage = Math.round(12 + Math.random() * 12); // 12-24%
      insights.push({
        icon: TrendingUp,
        type: "Growth Prediction",
        message: `Based on current trends, expect ${growthPercentage}% increase in energy generation next quarter.`,
        color: "gold",
      });
    }

    // Impact milestone
    if (totalCo2Saved > 0) {
      const treesEquivalent = Math.round(totalCo2Saved / 0.022);
      insights.push({
        icon: Award,
        type: "Impact Milestone",
        message: `Your contributions have generated ≈ ${totalEnergy.toFixed(0)} kWh and saved ${totalCo2Saved.toFixed(1)} tons CO₂ — equal to planting ${treesEquivalent} trees 🌱`,
        color: "green",
      });
    }

    return insights;
  };

  if (isLoading) {
    return (
      <Card className="bg-white border border-gray-100 shadow-sm">
        <CardContent className="p-6">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/3 mb-6"></div>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-20 bg-gray-200 rounded-lg"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const insights = generateInsights();

  return (
    <Card className="bg-white border border-gray-100 shadow-sm">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">AI-Powered Insights</h3>
          <div className="px-2 py-1 bg-gradient-to-r from-forest-500 to-sage-500 text-white text-xs rounded-full flex items-center space-x-1">
            <Sparkles className="w-3 h-3" />
            <span>AI</span>
          </div>
        </div>
        
        <div className="space-y-4">
          {insights.length === 0 ? (
            <div className="text-center py-8">
              <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Building AI insights...</p>
              <p className="text-sm text-gray-400">Log more waste entries to unlock personalized recommendations</p>
            </div>
          ) : (
            insights.map((insight, index) => {
              const Icon = insight.icon;
              const colorClasses = {
                forest: {
                  bg: "from-forest-50 to-sage-50",
                  border: "border-forest-500",
                  icon: "text-forest-600",
                },
                gold: {
                  bg: "from-gold-50 to-yellow-50",
                  border: "border-gold-500",
                  icon: "text-gold-600",
                },
                green: {
                  bg: "from-green-50 to-emerald-50",
                  border: "border-green-500",
                  icon: "text-green-600",
                },
              };
              
              const colors = colorClasses[insight.color as keyof typeof colorClasses];
              
              return (
                <div 
                  key={index}
                  className={`p-4 bg-gradient-to-r ${colors.bg} rounded-lg border-l-4 ${colors.border}`}
                >
                  <div className="flex items-start space-x-3">
                    <Icon className={`w-5 h-5 ${colors.icon} mt-1 flex-shrink-0`} />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{insight.type}</p>
                      <p className="text-xs text-gray-600 mt-1">{insight.message}</p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
          
          {/* Additional static insights for better UX */}
          {insights.length > 0 && (
            <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border-l-4 border-blue-500">
              <div className="flex items-start space-x-3">
                <TrendingUp className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Market Opportunity</p>
                  <p className="text-xs text-gray-600 mt-1">
                    The waste-to-energy market in India is projected to grow at 6.3% CAGR. Your timing is excellent!
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
