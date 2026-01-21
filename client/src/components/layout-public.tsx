import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Trophy, Users, Calendar, Activity, Menu, X, Shield, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, logout } = useAuth();
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { label: "Home", href: "/", icon: Trophy },
    { label: "Players", href: "/players", icon: Users },
    { label: "Matches", href: "/matches", icon: Calendar },
    { label: "Stats", href: "/stats", icon: Activity },
    { label: "Hall of Fame", href: "/hall-of-fame", icon: Trophy, className: "text-accent" },
    { label: "Compare", href: "/players/compare", icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer group">
              <div className="relative flex items-center justify-center w-10 h-10 rounded-full bg-primary text-white font-bold font-display text-xl shadow-lg group-hover:bg-primary/90 transition-colors ring-2 ring-offset-2 ring-primary/20">
                A
                <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] text-accent-foreground border border-background">
                  Z
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-display font-bold text-lg leading-none text-primary">AAZ Cricket Club</span>
                <span className="text-[10px] text-muted-foreground font-medium tracking-wider uppercase">Tando Bago</span>
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <span 
                  className={cn(
                    "text-sm font-medium transition-colors hover:text-primary cursor-pointer flex items-center gap-1.5",
                    location === item.href ? "text-primary font-bold" : "text-muted-foreground",
                    item.className
                  )}
                >
                  {item.icon && <item.icon className="w-4 h-4" />}
                  {item.label}
                </span>
              </Link>
            ))}
            
            <div className="ml-4 pl-4 border-l h-6 flex items-center">
              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  <Link href="/admin">
                    <Button variant="ghost" size="sm" className="gap-2">
                      <Shield className="w-4 h-4" /> Admin
                    </Button>
                  </Link>
                  <Button variant="outline" size="sm" onClick={() => logout()}>
                    Logout
                  </Button>
                </div>
              ) : (
                <Link href="/api/login">
                  <Button variant="default" size="sm" className="gap-2 bg-primary hover:bg-primary/90">
                    <Lock className="w-4 h-4" /> Login
                  </Button>
                </Link>
              )}
            </div>
          </nav>

          {/* Mobile Nav */}
          <div className="md:hidden">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="w-6 h-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <div className="flex flex-col gap-6 mt-8">
                  {navItems.map((item) => (
                    <Link key={item.href} href={item.href}>
                      <span 
                        onClick={() => setIsOpen(false)}
                        className={cn(
                          "text-lg font-medium transition-colors hover:text-primary cursor-pointer flex items-center gap-3 p-2 rounded-lg hover:bg-accent/10",
                          location === item.href ? "text-primary bg-primary/5" : "text-foreground",
                          item.className
                        )}
                      >
                        {item.icon && <item.icon className="w-5 h-5" />}
                        {item.label}
                      </span>
                    </Link>
                  ))}
                  <div className="h-px bg-border my-2" />
                  {isAuthenticated ? (
                    <>
                      <Link href="/admin">
                        <Button className="w-full justify-start gap-2" variant="outline" onClick={() => setIsOpen(false)}>
                          <Shield className="w-4 h-4" /> Admin Dashboard
                        </Button>
                      </Link>
                      <Button className="w-full justify-start gap-2" variant="destructive" onClick={() => { logout(); setIsOpen(false); }}>
                        Logout
                      </Button>
                    </>
                  ) : (
                    <Link href="/api/login">
                      <Button className="w-full gap-2 bg-primary">
                        <Lock className="w-4 h-4" /> Admin Login
                      </Button>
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

      <footer className="border-t bg-muted/30">
        <div className="container py-8 md:py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-white font-bold font-display text-sm">
                  A
                </div>
                <span className="font-display font-bold text-lg text-primary">AAZ Cricket Club</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Registered with PCB. Promoting cricket talent in Tando Bago since 2005. 
                Home of champions and future legends.
              </p>
            </div>
            <div>
              <h3 className="font-bold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/players"><span className="hover:text-primary cursor-pointer">Squad</span></Link></li>
                <li><Link href="/matches"><span className="hover:text-primary cursor-pointer">Fixtures & Results</span></Link></li>
                <li><Link href="/stats"><span className="hover:text-primary cursor-pointer">Statistics</span></Link></li>
                <li><Link href="/hall-of-fame"><span className="hover:text-primary cursor-pointer text-accent font-medium">Hall of Fame</span></Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold mb-4">Contact</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Tando Bago, Badin District</li>
                <li>Sindh, Pakistan</li>
                <li>contact@aazcc.com</li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} Azam Ali Zaur Cricket Club. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
