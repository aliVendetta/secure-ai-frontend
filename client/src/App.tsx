import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import AddCamera from "@/pages/AddCamera";
import Alerts from "@/pages/Alerts";
import { useEffect } from "react";

// Guard wrapper for protected routes
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { apiKey, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !apiKey) {
      setLocation("/");
    }
  }, [apiKey, isLoading, setLocation]);

  if (isLoading) return null; // Or a loading spinner
  
  return apiKey ? <Component /> : null;
}

function Router() {
  const { apiKey } = useAuth();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (apiKey && location === "/") {
      setLocation("/dashboard");
    }
  }, [apiKey, location, setLocation]);

  return (
    <Switch>
      <Route path="/" component={Login} />
      
      <Route path="/dashboard">
        <ProtectedRoute component={Dashboard} />
      </Route>
      
      <Route path="/add-camera">
        <ProtectedRoute component={AddCamera} />
      </Route>
      
      <Route path="/alerts">
        <ProtectedRoute component={Alerts} />
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Router />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
