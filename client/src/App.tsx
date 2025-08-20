import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import NotFound from "@/pages/not-found";
import EntityOnboarding from "@/components/entity-onboarding";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();
  
  // Get entity data if authenticated
  const { data: entity, isLoading: isEntityLoading, refetch } = useQuery({
    queryKey: ["/api/entity"],
    enabled: isAuthenticated,
    retry: false,
  });

  // Show loading state
  if (isLoading || (isAuthenticated && isEntityLoading)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-forest-50 via-sage-50 to-forest-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-forest-200 border-t-forest-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-forest-700">Loading BIA...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      {!isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : !entity ? (
        <Route path="/" component={() => <EntityOnboarding onComplete={() => refetch()} />} />
      ) : (
        <>
          <Route path="/" component={Dashboard} />
          {/* Future routes for other pages can be added here */}
          <Route path="/waste-log" component={Dashboard} />
          <Route path="/calculator" component={Dashboard} />
          <Route path="/analytics" component={Dashboard} />
          <Route path="/map" component={Dashboard} />
          <Route path="/reports" component={Dashboard} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
