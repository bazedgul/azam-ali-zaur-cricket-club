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
import StatsCenter from "@/pages/stats-center";
import HallOfFame from "@/pages/hall-of-fame";

// Admin Pages
import AdminDashboard from "@/pages/admin/dashboard";
import PlayerForm from "@/pages/admin/player-form";
// Placeholders for other admin pages would go here in a real large app
// but we'll stick to what we generated + placeholders for non-generated ones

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
      <Route path="/stats" component={StatsCenter} />
      <Route path="/hall-of-fame" component={HallOfFame} />
      
      <Route path="/matches/:id" component={() => <div className="p-8 text-center">Match Detail Page (To be implemented)</div>} />
      <Route path="/players/compare" component={() => <div className="p-8 text-center">Comparison Tool (To be implemented)</div>} />

      {/* Admin Routes */}
      <Route path="/admin">
        <ProtectedRoute component={AdminDashboard} />
      </Route>
      <Route path="/admin/players">
        <ProtectedRoute component={() => <div className="p-8">Player List Management (To be implemented)</div>} />
      </Route>
      <Route path="/admin/players/new">
        <ProtectedRoute component={PlayerForm} />
      </Route>
      <Route path="/admin/players/:id/edit">
        <ProtectedRoute component={PlayerForm} />
      </Route>
      <Route path="/admin/matches">
        <ProtectedRoute component={() => <div className="p-8">Match List Management (To be implemented)</div>} />
      </Route>
      <Route path="/admin/matches/new">
        <ProtectedRoute component={() => <div className="p-8">Match Form (To be implemented)</div>} />
      </Route>
      <Route path="/admin/achievements">
         <ProtectedRoute component={() => <div className="p-8">Achievement Form (To be implemented)</div>} />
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
