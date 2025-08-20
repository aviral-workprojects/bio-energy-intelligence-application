import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Building2, MapPin } from "lucide-react";
import biaLogoPath from "@assets/bia_logo_1755698929016.png";

const entitySchema = z.object({
  name: z.string().min(2, "Organization name must be at least 2 characters"),
  type: z.enum(["society", "industrial", "municipality"]),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  wasteType: z.enum(["organic", "agricultural", "industrial"]),
});

type EntityForm = z.infer<typeof entitySchema>;

interface EntityOnboardingProps {
  onComplete: () => void;
}

export default function EntityOnboarding({ onComplete }: EntityOnboardingProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<EntityForm>({
    resolver: zodResolver(entitySchema),
    defaultValues: {
      name: "",
      type: "society",
      city: "",
      state: "",
      wasteType: "organic",
    },
  });

  const entityMutation = useMutation({
    mutationFn: async (data: EntityForm) => {
      await apiRequest("POST", "/api/entity", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Organization registered successfully! Welcome to BIA.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/entity"] });
      onComplete();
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
        description: "Failed to register organization. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: EntityForm) => {
    entityMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-forest-50 via-sage-50 to-forest-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl bg-white/90 backdrop-blur-sm shadow-xl">
        <CardHeader className="text-center pb-6">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <img src={biaLogoPath} alt="BIA Logo" className="w-12 h-12" />
            <div>
              <CardTitle className="text-2xl font-bold text-forest-800">Welcome to BIA</CardTitle>
              <p className="text-sm text-forest-600">Bio-energy Intelligence Application</p>
            </div>
          </div>
          <p className="text-gray-600">
            Let's get your organization set up to start tracking waste-to-energy contributions
          </p>
        </CardHeader>
        
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center space-x-2">
                      <Building2 className="w-4 h-4" />
                      <span>Organization Name</span>
                    </FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter your organization name" 
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      The official name of your society, company, or municipality
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Organization Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select organization type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="society">Residential Society</SelectItem>
                        <SelectItem value="industrial">Industrial Organization</SelectItem>
                        <SelectItem value="municipality">Municipality/Government</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Choose the category that best describes your organization
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center space-x-2">
                        <MapPin className="w-4 h-4" />
                        <span>City</span>
                      </FormLabel>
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
                  name="state"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>State</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter state name" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="wasteType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Primary Waste Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select primary waste type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="organic">Organic Waste (Kitchen, Food scraps)</SelectItem>
                        <SelectItem value="agricultural">Agricultural Waste (Crop residues, Farm waste)</SelectItem>
                        <SelectItem value="industrial">Industrial Waste (Manufacturing byproducts)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Select the main type of waste your organization generates
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <Button 
                type="submit" 
                disabled={entityMutation.isPending}
                className="w-full bg-gradient-to-r from-forest-600 to-sage-600 hover:from-forest-700 hover:to-sage-700 text-white py-3"
                size="lg"
              >
                {entityMutation.isPending ? "Setting up..." : "Complete Setup"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}