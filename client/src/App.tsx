import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

// Public Pages
import Home from "@/pages/Home";
import PlayerList from "@/pages/player-list";
import PlayerDetail from "@/pages/player-detail";
import MatchList from "@/pages/match-list";

// Admin Pages
import AdminDashboard from "@/pages/admin/dashboard";
import PlayerForm from "@/pages/admin/player-form";

// Protected Route Wrapper
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login handled by useAuth or component logic usually, 
    // but here we can just show a "Not Authorized" or redirect.
    window.location.href = "/api/login";
    return null;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Home} />
      <Route path="/players" component={PlayerList} />
      <Route path="/players/:id" component={PlayerDetail} />
      <Route path="/matches" component={MatchList} />
      <Route path="/matches/:id" component={() => <div>Match Detail Coming Soon</div>} />
      <Route path="/records" component={() => <div>Records Coming Soon</div>} />

      {/* Admin Routes */}
      <Route path="/admin">
        <ProtectedRoute component={AdminDashboard} />
      </Route>
      <Route path="/admin/players">
        <ProtectedRoute component={() => <div>Manage Players List Coming Soon</div>} />
      </Route>
      <Route path="/admin/players/new">
        <ProtectedRoute component={PlayerForm} />
      </Route>
      <Route path="/admin/players/:id/edit">
        <ProtectedRoute component={PlayerForm} />
      </Route>
      <Route path="/admin/matches">
        <ProtectedRoute component={() => <div>Manage Matches List Coming Soon</div>} />
      </Route>
      <Route path="/admin/matches/new">
        <ProtectedRoute component={() => <div>Add Match Form Coming Soon</div>} />
      </Route>
      
      {/* 404 */}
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
