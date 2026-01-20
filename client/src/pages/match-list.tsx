import { PublicLayout } from "@/components/layout-public";
import { useMatches } from "@/hooks/use-matches";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { format } from "date-fns";
import { Calendar, MapPin } from "lucide-react";

export default function MatchList() {
  const { data: matches, isLoading } = useMatches();

  return (
    <PublicLayout>
      <div className="container py-8 md:py-12">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">Match Archive</h1>
          <p className="text-muted-foreground mt-1">History of all matches played by AAZCC</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-24 rounded-xl bg-muted/50 animate-pulse" />
            ))}
          </div>
        ) : matches && matches.length > 0 ? (
          <div className="space-y-4">
            {matches.map((match) => (
              <Link key={match.id} href={`/matches/${match.id}`}>
                <Card className="hover:shadow-md transition-all duration-300 border-border hover:border-primary/40 cursor-pointer overflow-hidden group">
                  <div className="flex flex-col md:flex-row">
                    <div className="bg-primary/5 p-4 flex flex-col justify-center items-center text-center w-full md:w-32 border-b md:border-b-0 md:border-r border-border/50 group-hover:bg-primary/10 transition-colors">
                      <span className="text-2xl font-bold text-primary font-display">
                        {format(new Date(match.date), 'dd')}
                      </span>
                      <span className="text-xs font-bold uppercase text-muted-foreground">
                        {format(new Date(match.date), 'MMM yyyy')}
                      </span>
                    </div>
                    
                    <div className="p-4 md:p-6 flex-1 flex flex-col md:flex-row items-start md:items-center gap-4">
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className="text-xs border-primary/20 text-primary">
                            {match.matchType}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {match.season}
                          </Badge>
                        </div>
                        <h3 className="text-lg font-bold flex items-center gap-2">
                          <span className="text-primary">AAZCC</span> 
                          <span className="text-muted-foreground text-sm font-normal">vs</span> 
                          <span>{match.opponent}</span>
                        </h3>
                        {match.venue && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="w-3 h-3" /> {match.venue}
                          </div>
                        )}
                      </div>

                      <div className="w-full md:w-auto text-left md:text-right pt-2 md:pt-0 border-t md:border-t-0 border-border/50">
                        <div className="font-bold text-lg">{match.result}</div>
                        <div className="text-sm text-muted-foreground">{match.scoreSummary || "No score summary"}</div>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="py-20 text-center bg-muted/20 rounded-2xl border border-dashed">
            <Calendar className="w-12 h-12 mx-auto text-muted-foreground opacity-50 mb-4" />
            <h3 className="text-xl font-bold text-foreground">No matches found</h3>
            <p className="text-muted-foreground mt-2">Check back later for match updates</p>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
