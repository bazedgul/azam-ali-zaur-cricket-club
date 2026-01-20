import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Users, Calendar, Trophy, BarChart3, Home, LogOut, Settings } from "lucide-react";
import { Button } from "./ui/button";

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { logout } = useAuth();

  const menuItems = [
    { label: "Dashboard", path: "/admin", icon: BarChart3 },
    { label: "Manage Players", path: "/admin/players", icon: Users },
    { label: "Manage Matches", path: "/admin/matches", icon: Calendar },
    { label: "Achievements", path: "/admin/achievements", icon: Trophy },
  ];

  return (
    <div className="min-h-screen bg-muted/30 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r fixed h-full hidden md:flex flex-col z-20">
        <div className="p-6 border-b">
          <Link href="/" className="font-display text-xl font-bold text-primary tracking-wide">
            AAZCC Admin
          </Link>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => (
            <Link key={item.path} href={item.path}>
              <div className={`
                flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors
                ${location === item.path 
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"}
              `}>
                <item.icon className="w-4 h-4" />
                {item.label}
              </div>
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t space-y-2">
          <Link href="/">
            <div className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted cursor-pointer">
              <Home className="w-4 h-4" />
              View Public Site
            </div>
          </Link>
          <Button 
            variant="ghost" 
            className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={() => logout()}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
