import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Trophy, Users, Calendar, BarChart3, Menu, X, Shield } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { isAuthenticated, user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { label: "Home", path: "/", icon: Shield },
    { label: "Players", path: "/players", icon: Users },
    { label: "Matches", path: "/matches", icon: Calendar },
    { label: "Records", path: "/records", icon: Trophy },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col font-body">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold uppercase tracking-wider text-primary hover:opacity-80 transition-opacity">
            <Shield className="h-6 w-6" />
            <span className="hidden sm:inline-block">Azam Ali Zaur CC</span>
            <span className="sm:hidden">AAZCC</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <Link 
                key={item.path} 
                href={item.path}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  location === item.path ? "text-primary border-b-2 border-primary" : "text-muted-foreground"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                <Link href="/admin">
                  <Button variant="outline" size="sm" className="hidden sm:flex">
                    Admin Dashboard
                  </Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={() => logout()}>
                  Sign Out
                </Button>
              </div>
            ) : (
              <Link href="/api/login">
                <Button variant="default" size="sm" className="bg-primary hover:bg-primary/90">
                  Admin Login
                </Button>
              </Link>
            )}

            {/* Mobile Menu */}
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <div className="flex flex-col gap-6 mt-8">
                  {navItems.map((item) => (
                    <Link 
                      key={item.path} 
                      href={item.path}
                      onClick={() => setIsOpen(false)}
                      className={`text-lg font-medium ${
                        location === item.path ? "text-primary" : "text-foreground"
                      }`}
                    >
                      {item.label}
                    </Link>
                  ))}
                  {isAuthenticated && (
                    <Link 
                      href="/admin" 
                      onClick={() => setIsOpen(false)}
                      className="text-lg font-medium text-foreground"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="border-t bg-muted/50 py-12">
        <div className="container grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="font-display text-lg font-bold text-primary mb-4">Azam Ali Zaur Cricket Club</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Tando Bago's premier cricket club. Dedicated to developing talent and promoting the spirit of cricket in our region.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/players" className="hover:text-primary">Our Squad</Link></li>
              <li><Link href="/matches" className="hover:text-primary">Match Results</Link></li>
              <li><Link href="/records" className="hover:text-primary">Hall of Fame</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Contact</h4>
            <p className="text-sm text-muted-foreground">
              Tando Bago, Sindh<br />
              Pakistan<br />
              Email: info@aazcc.com
            </p>
          </div>
        </div>
        <div className="container mt-8 pt-8 border-t border-border/50 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Azam Ali Zaur Cricket Club. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
