import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Calculator } from "lucide-react";

const calculatorSchema = z.object({
  city: z.string().min(1, "City is required"),
  wasteType: z.enum(["organic", "agricultural", "industrial"]),
  dailyWasteQuantity: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: "Quantity must be a positive number",
  }),
  growthRate: z.number().min(0).max(20),
});

type CalculatorForm = z.infer<typeof calculatorSchema>;

interface CalculationResult {
  energyOutput: string;
  dailyCost: string;
  roiPeriod: number;
  annualCo2Savings: string;
}

export default function FeasibilityCalculator() {
  const { toast } = useToast();
  const [entityId, setEntityId] = useState<string | null>(null);
  const [calculationResult, setCalculationResult] = useState<CalculationResult | null>(null);

  // Get entity
  const { data: entity } = useQuery({
    queryKey: ["/api/entity"],
    retry: false,
  });

  useEffect(() => {
    if (entity?.id) {
      setEntityId(entity.id);
    }
  }, [entity]);

  // Get latest calculation
  const { data: latestCalculation } = useQuery({
    queryKey: ["/api/feasibility-calculations", entityId, "latest"],
    enabled: !!entityId,
    retry: false,
  });

  const form = useForm<CalculatorForm>({
    resolver: zodResolver(calculatorSchema),
    defaultValues: {
      city: entity?.city || "",
      wasteType: "organic",
      dailyWasteQuantity: "25",
      growthRate: 5,
    },
  });

  const calculateMutation = useMutation({
    mutationFn: async (data: CalculatorForm) => {
      if (!entityId) throw new Error("Entity not found");
      
      const response = await apiRequest("POST", "/api/feasibility-calculations", {
        entityId,
        city: data.city,
        wasteType: data.wasteType,
        dailyWasteQuantity: data.dailyWasteQuantity,
        growthRate: data.growthRate,
      });
      
      return await response.json();
    },
    onSuccess: (data) => {
      setCalculationResult({
        energyOutput: data.energyOutput,
        dailyCost: data.dailyCost,
        roiPeriod: data.roiPeriod,
        annualCo2Savings: data.annualCo2Savings,
      });
      toast({
        title: "Success",
        description: "Feasibility calculation updated!",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to calculate feasibility. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CalculatorForm) => {
    calculateMutation.mutate(data);
  };

  // Set initial values when entity and latest calculation load
  useEffect(() => {
    if (entity?.city) {
      form.setValue("city", entity.city);
    }
    if (latestCalculation) {
      setCalculationResult({
        energyOutput: latestCalculation.energyOutput,
        dailyCost: latestCalculation.dailyCost,
        roiPeriod: latestCalculation.roiPeriod,
        annualCo2Savings: latestCalculation.annualCo2Savings,
      });
    }
  }, [entity, latestCalculation, form]);

  const formatCurrency = (value: string) => {
    const num = parseFloat(value);
    if (num >= 100000) {
      return `₹${(num / 100000).toFixed(1)}L`;
    }
    return `₹${num.toLocaleString()}`;
  };

  const formatEnergy = (value: string) => {
    const num = parseFloat(value);
    return `${num.toLocaleString()} kWh/day`;
  };

  return (
    <Card className="bg-white border border-gray-100 shadow-sm">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Feasibility Calculator</h3>
          <Calculator className="w-5 h-5 text-forest-500" />
        </div>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="city"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>City Selection</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter city name" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="wasteType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Waste Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select waste type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="organic">Organic Waste</SelectItem>
                      <SelectItem value="agricultural">Agricultural Waste</SelectItem>
                      <SelectItem value="industrial">Industrial Waste</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="dailyWasteQuantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Daily Waste Quantity (tons)</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      step="0.1"
                      placeholder="Enter quantity" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="growthRate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Growth Rate: {field.value}%</FormLabel>
                  <FormControl>
                    <div className="px-3">
                      <Slider
                        min={0}
                        max={20}
                        step={1}
                        value={[field.value]}
                        onValueChange={(value) => field.onChange(value[0])}
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>0%</span>
                        <span>20%</span>
                      </div>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {calculationResult && (
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Energy Output:</span>
                  <span className="text-sm font-medium">
                    {formatEnergy(calculationResult.energyOutput)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Daily Cost:</span>
                  <span className="text-sm font-medium">
                    {formatCurrency(calculationResult.dailyCost)}/day
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">ROI Period:</span>
                  <span className="text-sm font-medium text-green-600">
                    {calculationResult.roiPeriod.toFixed(1)} years
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Annual CO₂ Savings:</span>
                  <span className="text-sm font-medium text-green-600">
                    {parseFloat(calculationResult.annualCo2Savings).toFixed(1)} tons
                  </span>
                </div>
              </div>
            )}
            
            <Button 
              type="submit" 
              disabled={calculateMutation.isPending}
              className="w-full bg-sage-600 hover:bg-sage-700 text-white"
            >
              {calculateMutation.isPending ? "Calculating..." : "Update Calculations"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
