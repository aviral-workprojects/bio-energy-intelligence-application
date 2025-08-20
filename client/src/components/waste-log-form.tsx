import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Plus } from "lucide-react";
import type { Entity } from "@shared/schema";

const wasteLogSchema = z.object({
  wasteType: z.enum(["organic", "agricultural", "industrial"]),
  quantity: z.string().refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: "Quantity must be a positive number",
  }),
  city: z.string().min(1, "City is required"),
});

type WasteLogForm = z.infer<typeof wasteLogSchema>;

export default function WasteLogForm() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [entityId, setEntityId] = useState<string | null>(null);

  // Get entity
  const { data: entity } = useQuery<Entity>({
    queryKey: ["/api/entity"],
    retry: false,
  });

  useEffect(() => {
    if (entity?.id) {
      setEntityId(entity.id);
    }
  }, [entity]);

  const form = useForm<WasteLogForm>({
    resolver: zodResolver(wasteLogSchema),
    defaultValues: {
      wasteType: "organic",
      quantity: "",
      city: entity?.city || "",
    },
  });

  // Set default city when entity loads
  useEffect(() => {
    if (entity?.city) {
      form.setValue("city", entity.city);
    }
  }, [entity, form]);

  const wasteLogMutation = useMutation({
    mutationFn: async (data: WasteLogForm) => {
      if (!entityId) throw new Error("Entity not found");
      
      await apiRequest("POST", "/api/waste-logs", {
        entityId,
        wasteType: data.wasteType,
        quantity: data.quantity,
        city: data.city,
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Waste entry logged successfully!",
      });
      form.reset({
        wasteType: "organic",
        quantity: "",
        city: entity?.city || "",
      });
      // Invalidate stats to refresh impact cards
      queryClient.invalidateQueries({ queryKey: ["/api/waste-logs", entityId, "stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/waste-logs", entityId] });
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
        description: "Failed to log waste entry. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: WasteLogForm) => {
    wasteLogMutation.mutate(data);
  };

  return (
    <Card className="bg-white border border-gray-100 shadow-sm">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Quick Log Waste</h3>
          <Plus className="w-5 h-5 text-forest-500" />
        </div>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
              name="quantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Daily Quantity (tons)</FormLabel>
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
              name="city"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter city" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <Button 
              type="submit" 
              disabled={wasteLogMutation.isPending}
              className="w-full bg-forest-600 hover:bg-forest-700 text-white"
            >
              {wasteLogMutation.isPending ? "Logging..." : "Log Waste Entry"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
