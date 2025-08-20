import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Zap, Leaf, IndianRupee, TreePine } from "lucide-react";
import type { Entity } from "@shared/schema";

interface WasteStats {
  totalWaste: number;
  totalEnergy: number;
  totalCo2Saved: number;
  totalCostSavings: number;
}

export default function ImpactCards() {
  const [entityId, setEntityId] = useState<string | null>(null);

  // Get entity first
  const { data: entity } = useQuery<Entity>({
    queryKey: ["/api/entity"],
    retry: false,
  });

  useEffect(() => {
    if (entity?.id) {
      setEntityId(entity.id);
    }
  }, [entity]);

  // Get waste stats
  const { data: stats, isLoading } = useQuery<WasteStats>({
    queryKey: ["/api/waste-logs", entityId, "stats"],
    enabled: !!entityId,
    retry: false,
  });

  const formatNumber = (num: number) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toFixed(1);
  };

  const calculateTreesEquivalent = (co2Saved: number) => {
    // 1 tree absorbs approximately 22 kg (0.022 tons) CO2 per year
    return Math.round(co2Saved / 0.022);
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="border border-gray-100">
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-12 bg-gray-200 rounded-lg mb-4"></div>
                <div className="h-8 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const energyGenerated = stats?.totalEnergy || 0;
  const co2Saved = stats?.totalCo2Saved || 0;
  const costSavings = stats?.totalCostSavings || 0;
  const wasteProcessed = stats?.totalWaste || 0;
  const treesEquivalent = calculateTreesEquivalent(co2Saved);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <Card className="bg-white border border-gray-100 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-forest-100 rounded-lg">
              <Zap className="w-6 h-6 text-forest-600" />
            </div>
            <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">
              +12%
            </span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">
            {formatNumber(energyGenerated)}
          </h3>
          <p className="text-sm text-gray-600">kWh Generated</p>
        </CardContent>
      </Card>

      <Card className="bg-white border border-gray-100 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-sage-100 rounded-lg">
              <Leaf className="w-6 h-6 text-sage-600" />
            </div>
            <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">
              +8%
            </span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">
            {co2Saved.toFixed(1)}
          </h3>
          <p className="text-sm text-gray-600">Tons CO₂ Saved</p>
        </CardContent>
      </Card>

      <Card className="bg-white border border-gray-100 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-gold-100 rounded-lg">
              <IndianRupee className="w-6 h-6 text-gold-600" />
            </div>
            <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">
              ROI 3.2yr
            </span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">
            ₹{formatNumber(costSavings)}
          </h3>
          <p className="text-sm text-gray-600">Cost Savings</p>
        </CardContent>
      </Card>

      <Card className="bg-white border border-gray-100 shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-green-100 rounded-lg">
              <TreePine className="w-6 h-6 text-green-600" />
            </div>
            <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">
              ≈ {treesEquivalent} trees
            </span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900">
            {wasteProcessed.toFixed(1)}
          </h3>
          <p className="text-sm text-gray-600">Tons Waste Processed</p>
        </CardContent>
      </Card>
    </div>
  );
}
