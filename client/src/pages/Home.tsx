import { PublicLayout } from "@/components/layout-public";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useMatches } from "@/hooks/use-matches";
import { usePlayers } from "@/hooks/use-players";
import { ArrowRight, Trophy, Calendar, Star, Users } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { data: recentMatches } = useMatches({ limit: 3 });
  const { data: featuredPlayers } = usePlayers();

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative h-[500px] md:h-[600px] flex items-center justify-center overflow-hidden">
        {/* Abstract Background */}
        <div className="absolute inset-0 bg-primary/90">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=1920&q=80')] bg-cover bg-center mix-blend-overlay opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        </div>

        <div className="container relative z-10 text-center text-white space-y-6 px-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Trophy className="w-4 h-4 text-accent" />
            <span className="text-sm font-medium tracking-wide">Official Club Portal</span>
          </div>
          
          <h1 className="font-display text-5xl md:text-7xl font-bold uppercase tracking-tight text-white drop-shadow-lg animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
            Azam Ali Zaur <span className="text-accent">Cricket Club</span>
          </h1>
          
          <p className="max-w-2xl mx-auto text-lg md:text-xl text-white/90 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
            Celebrating the spirit of cricket in Tando Bago. Browse player statistics, match records, and club history.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 animate-in fade-in slide-in-from-bottom-10 duration-700 delay-300">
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
          </div>
        </div>
      </section>

      {/* Recent Results Section */}
      <section className="py-16 container">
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
              recentMatches.map((match) => (
                <Link key={match.id} href={`/matches/${match.id}`}>
                  <Card className="hover:shadow-lg transition-all duration-300 border-border/60 hover:border-primary/40 cursor-pointer h-full">
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="text-xs font-bold tracking-wider text-muted-foreground uppercase mb-4 flex justify-between">
                        <span>{match.matchType}</span>
                        <span>{new Date(match.date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex-1 space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-lg">AAZCC</span>
                          {match.isHome && <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-xs font-bold">HOME</span>}
                        </div>
                        <div className="text-sm text-muted-foreground text-center py-2 font-medium">VS</div>
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-lg text-muted-foreground">{match.opponent}</span>
                          {!match.isHome && <span className="px-2 py-0.5 rounded bg-muted text-muted-foreground text-xs font-bold">AWAY</span>}
                        </div>
                      </div>
                      <div className="mt-6 pt-4 border-t">
                        <p className="text-center font-bold text-primary">{match.result || "Match Scheduled"}</p>
                        {match.scoreSummary && (
                          <p className="text-center text-sm text-muted-foreground mt-1">{match.scoreSummary}</p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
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

      {/* Stats Highlight */}
      <section className="py-16 bg-muted/30 border-y">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold">Club Highlights</h2>
            <p className="text-muted-foreground mt-2">Top performers of the season</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-gradient-to-br from-primary to-primary/80 border-none text-white shadow-xl shadow-primary/20">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <Trophy className="w-8 h-8 text-accent mb-4" />
                <div className="text-4xl font-display font-bold mb-1">24</div>
                <div className="text-sm font-medium text-white/80 uppercase tracking-wide">Titles Won</div>
              </CardContent>
            </Card>
            <Card className="border-border/50">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <Star className="w-8 h-8 text-primary mb-4" />
                <div className="text-4xl font-display font-bold mb-1 text-foreground">150+</div>
                <div className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Matches Played</div>
              </CardContent>
            </Card>
            <Card className="border-border/50">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <Users className="w-8 h-8 text-primary mb-4" />
                <div className="text-4xl font-display font-bold mb-1 text-foreground">45</div>
                <div className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Registered Players</div>
              </CardContent>
            </Card>
            <Card className="border-border/50">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <Calendar className="w-8 h-8 text-primary mb-4" />
                <div className="text-4xl font-display font-bold mb-1 text-foreground">2005</div>
                <div className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Established</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
