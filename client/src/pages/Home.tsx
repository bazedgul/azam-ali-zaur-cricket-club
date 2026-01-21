import { PublicLayout } from "@/components/layout-public";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useMatches } from "@/hooks/use-matches";
import { usePlayers } from "@/hooks/use-players";
import { ArrowRight, Trophy, Calendar, Star, Users, Activity } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Home() {
  const { data: recentMatches } = useMatches({ limit: 3 });
  
  // Find live match
  const liveMatch = recentMatches?.find(m => m.isLive);

  return (
    <PublicLayout>
      {/* Live Match Banner */}
      {liveMatch && (
        <div className="bg-destructive text-white px-4 py-3 shadow-lg animate-pulse relative z-50">
          <div className="container flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
              </span>
              <span className="font-bold tracking-wider uppercase text-sm">Live Match</span>
            </div>
            <div className="text-sm font-medium hidden sm:block">
              {liveMatch.scoreSummary || "Match in progress..."}
            </div>
            <Link href={`/matches/${liveMatch.id}`}>
              <Button size="sm" variant="secondary" className="h-7 text-xs font-bold text-destructive">
                View Scorecard
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative h-[500px] md:h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-primary/90">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=1920&q=80')] bg-cover bg-center mix-blend-overlay opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        </div>

        <div className="container relative z-10 text-center text-white space-y-6 px-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-4"
          >
            <Trophy className="w-4 h-4 text-accent" />
            <span className="text-sm font-medium tracking-wide">Official Club Portal</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="font-display text-5xl md:text-7xl font-bold uppercase tracking-tight text-white drop-shadow-lg"
          >
            Azam Ali Zaur <span className="text-accent">Cricket Club</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-2xl mx-auto text-lg md:text-xl text-white/90"
          >
            Celebrating the spirit of cricket in Tando Bago. Browse player statistics, match records, and club history.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <Link href="/matches">
              <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90 w-full sm:w-auto font-bold px-8">
                Match Results
              </Button>
            </Link>
            <Link href="/players">
              <Button size="lg" variant="outline" className="bg-white/10 text-white border-white/20 hover:bg-white/20 w-full sm:w-auto backdrop-blur-sm">
                View Squad
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Quick Stats Grid */}
      <section className="-mt-16 container relative z-20 mb-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Titles Won", value: "24", icon: Trophy, color: "text-accent" },
            { label: "Matches Played", value: "150+", icon: Star, color: "text-white" },
            { label: "Registered Players", value: "45", icon: Users, color: "text-white" },
            { label: "Established", value: "2005", icon: Calendar, color: "text-white" }
          ].map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="bg-primary border-primary-foreground/10 text-white h-full hover:-translate-y-1 transition-transform duration-300">
                <CardContent className="p-6 flex flex-col items-center text-center justify-center h-full">
                  <stat.icon className={`w-8 h-8 ${stat.color} mb-3 opacity-80`} />
                  <div className="text-3xl font-display font-bold mb-1">{stat.value}</div>
                  <div className="text-xs font-medium text-white/60 uppercase tracking-widest">{stat.label}</div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Recent Matches */}
      <section className="py-8 container">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-foreground">Recent Matches</h2>
            <p className="text-muted-foreground mt-1">Latest performances from the club</p>
          </div>
          <Link href="/matches">
            <Button variant="ghost" className="gap-2 text-primary hover:text-primary/80">
              View All <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recentMatches ? (
            recentMatches.length > 0 ? (
              recentMatches.slice(0, 3).map((match, i) => (
                <Link key={match.id} href={`/matches/${match.id}`}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Card className="hover:shadow-lg transition-all duration-300 border-border/60 hover:border-primary/40 cursor-pointer h-full overflow-hidden group">
                      <div className="h-1 w-full bg-gradient-to-r from-primary to-primary/60 group-hover:h-2 transition-all duration-300" />
                      <CardContent className="p-6 flex flex-col h-full">
                        <div className="text-xs font-bold tracking-wider text-muted-foreground uppercase mb-4 flex justify-between">
                          <span>{match.matchType}</span>
                          <span>{new Date(match.date).toLocaleDateString()}</span>
                        </div>
                        <div className="flex-1 space-y-4">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-lg font-display">AAZCC</span>
                            {match.isHome && <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wide">HOME</span>}
                          </div>
                          <div className="text-sm text-muted-foreground text-center py-2 font-medium font-mono text-xs tracking-widest">VS</div>
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-lg font-display text-muted-foreground">{match.opponent}</span>
                            {!match.isHome && <span className="px-2 py-0.5 rounded bg-muted text-muted-foreground text-[10px] font-bold uppercase tracking-wide">AWAY</span>}
                          </div>
                        </div>
                        <div className="mt-6 pt-4 border-t">
                          <p className="text-center font-bold text-primary font-display tracking-wide">{match.result || "Scheduled"}</p>
                          {match.scoreSummary && (
                            <p className="text-center text-sm text-muted-foreground mt-1">{match.scoreSummary}</p>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Link>
              ))
            ) : (
              <div className="col-span-3 text-center py-12 bg-muted/30 rounded-xl border border-dashed">
                <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="text-muted-foreground font-medium">No recent matches found</p>
              </div>
            )
          ) : (
            [1, 2, 3].map((i) => (
              <div key={i} className="h-64 rounded-xl bg-muted/50 animate-pulse" />
            ))
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-muted/30 border-y mt-12">
        <div className="container text-center max-w-2xl mx-auto">
          <Activity className="w-12 h-12 text-primary mx-auto mb-6" />
          <h2 className="text-4xl font-bold mb-4 font-display">Dive Deeper into the Numbers</h2>
          <p className="text-muted-foreground text-lg mb-8">
            Analyze player performance with our comprehensive statistics center. Compare players, view career milestones, and explore the Hall of Fame.
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/stats">
              <Button size="lg" className="bg-primary hover:bg-primary/90">
                Stats Center
              </Button>
            </Link>
            <Link href="/hall-of-fame">
              <Button size="lg" variant="outline" className="border-primary/20 text-primary hover:bg-primary/5">
                Hall of Fame
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
