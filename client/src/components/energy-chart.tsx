import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import type { Entity, WasteLog } from "@shared/schema";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);



export default function EnergyChart() {
  const [timeRange, setTimeRange] = useState<'7D' | '30D' | '1Y'>('7D');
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

  // Get waste logs
  const { data: wasteLogs, isLoading } = useQuery<WasteLog[]>({
    queryKey: ["/api/waste-logs", entityId],
    enabled: !!entityId,
    retry: false,
  });

  const generateChartData = () => {
    if (!wasteLogs || wasteLogs.length === 0) {
      // Return empty data if no logs
      return {
        labels: [],
        datasets: [{
          label: 'Energy Generated (kWh)',
          data: [],
          borderColor: 'rgb(74, 124, 89)',
          backgroundColor: 'rgba(74, 124, 89, 0.1)',
          tension: 0.4,
          fill: true,
        }]
      };
    }

    // Process data based on time range
    const now = new Date();
    let startDate: Date;
    
    switch (timeRange) {
      case '7D':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30D':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '1Y':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
    }

    // Filter logs by date range
    const filteredLogs = wasteLogs.filter(log => {
      const logDate = new Date(log.date);
      return logDate >= startDate;
    });

    // Sort by date
    filteredLogs.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // Group by day for better visualization
    const dailyData = new Map<string, number>();
    
    filteredLogs.forEach(log => {
      const dateKey = new Date(log.date).toISOString().split('T')[0];
      const energy = parseFloat(log.energyGenerated || '0');
      dailyData.set(dateKey, (dailyData.get(dateKey) || 0) + energy);
    });

    const labels = Array.from(dailyData.keys()).map(date => {
      const d = new Date(date);
      if (timeRange === '7D') {
        return d.toLocaleDateString('en-US', { weekday: 'short' });
      } else if (timeRange === '30D') {
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      } else {
        return d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      }
    });

    const data = Array.from(dailyData.values());

    return {
      labels,
      datasets: [{
        label: 'Energy Generated (kWh)',
        data,
        borderColor: 'rgb(74, 124, 89)',
        backgroundColor: 'rgba(74, 124, 89, 0.1)',
        tension: 0.4,
        fill: true,
      }]
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(74, 124, 89, 0.9)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgb(74, 124, 89)',
        borderWidth: 1,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0,0,0,0.1)',
        },
        ticks: {
          color: 'rgb(107, 114, 128)',
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: 'rgb(107, 114, 128)',
        },
      },
    },
  };

  if (isLoading) {
    return (
      <Card className="bg-white border border-gray-100 shadow-sm">
        <CardContent className="p-6">
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/3 mb-6"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white border border-gray-100 shadow-sm">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Energy Generation Trend</h3>
          <div className="flex space-x-2">
            <Button
              variant={timeRange === '7D' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTimeRange('7D')}
              className={timeRange === '7D' ? 'bg-forest-600 hover:bg-forest-700' : ''}
            >
              7D
            </Button>
            <Button
              variant={timeRange === '30D' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTimeRange('30D')}
              className={timeRange === '30D' ? 'bg-forest-600 hover:bg-forest-700' : ''}
            >
              30D
            </Button>
            <Button
              variant={timeRange === '1Y' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTimeRange('1Y')}
              className={timeRange === '1Y' ? 'bg-forest-600 hover:bg-forest-700' : ''}
            >
              1Y
            </Button>
          </div>
        </div>
        <div className="h-64">
          <Line data={generateChartData()} options={chartOptions} />
        </div>
      </CardContent>
    </Card>
  );
}
