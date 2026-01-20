import { PublicLayout } from "@/components/layout-public";
import { usePlayer } from "@/hooks/use-players";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRoute } from "wouter";
import { User, Activity, Trophy, Calendar } from "lucide-react";
import { format } from "date-fns";

export default function PlayerDetail() {
  const [, params] = useRoute("/players/:id");
  const { data: player, isLoading } = usePlayer(Number(params?.id));

  if (isLoading) return (
    <PublicLayout>
      <div className="container py-12 animate-pulse space-y-8">
        <div className="h-64 bg-muted rounded-2xl w-full" />
        <div className="h-96 bg-muted rounded-2xl w-full" />
      </div>
    </PublicLayout>
  );

  if (!player) return (
    <PublicLayout>
      <div className="container py-24 text-center">
        <h1 className="text-3xl font-bold">Player not found</h1>
      </div>
    </PublicLayout>
  );

  return (
    <PublicLayout>
      {/* Profile Header */}
      <div className="bg-primary/5 border-b pb-12 pt-8">
        <div className="container flex flex-col md:flex-row gap-8 items-center md:items-start">
          <div className="w-48 h-48 md:w-64 md:h-64 rounded-full overflow-hidden border-4 border-background shadow-xl shrink-0 bg-muted flex items-center justify-center">
            {player.profileImageUrl ? (
              <img src={player.profileImageUrl} alt={player.name} className="w-full h-full object-cover" />
            ) : (
              <User className="w-24 h-24 text-muted-foreground/30" />
            )}
          </div>
          
          <div className="text-center md:text-left space-y-4 flex-1">
            <div>
              <h1 className="text-4xl md:text-5xl font-display font-bold uppercase tracking-tight text-foreground">{player.name}</h1>
              <p className="text-xl text-primary font-medium mt-1">{player.role}</p>
            </div>
            
            <div className="flex flex-wrap justify-center md:justify-start gap-2">
              <Badge variant="secondary" className="text-sm py-1">{player.battingStyle}</Badge>
              {player.bowlingStyle && <Badge variant="outline" className="text-sm py-1">{player.bowlingStyle}</Badge>}
              <Badge variant="outline" className="text-sm py-1 bg-white">
                {player.isActive ? "Active Player" : "Former Player"}
              </Badge>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-primary/10">
              <div>
                <div className="text-xs font-bold uppercase text-muted-foreground">Age</div>
                <div className="text-lg font-bold">{player.age || "N/A"}</div>
              </div>
              <div>
                <div className="text-xs font-bold uppercase text-muted-foreground">Matches</div>
                <div className="text-lg font-bold">{player.matchesPlayed}</div>
              </div>
              <div>
                <div className="text-xs font-bold uppercase text-muted-foreground">Runs</div>
                <div className="text-lg font-bold">{player.runsScored}</div>
              </div>
              <div>
                <div className="text-xs font-bold uppercase text-muted-foreground">Wickets</div>
                <div className="text-lg font-bold">{player.wicketsTaken}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-8">
        <Tabs defaultValue="stats" className="w-full">
          <TabsList className="mb-8 w-full md:w-auto grid grid-cols-3 md:inline-flex">
            <TabsTrigger value="stats">Career Stats</TabsTrigger>
            <TabsTrigger value="matches">Recent Matches</TabsTrigger>
            <TabsTrigger value="bio">Biography</TabsTrigger>
          </TabsList>

          <TabsContent value="stats" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Batting Stats */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-primary" /> Batting Career
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-muted-foreground">Innings</span>
                      <span className="font-bold">{player.stats?.batting.innings || 0}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-muted-foreground">Runs</span>
                      <span className="font-bold">{player.stats?.batting.runs || 0}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-muted-foreground">Average</span>
                      <span className="font-bold">{player.stats?.batting.average?.toFixed(2) || "0.00"}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-muted-foreground">Highest Score</span>
                      <span className="font-bold">{player.stats?.batting.highest || 0}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-muted-foreground">Centuries</span>
                      <span className="font-bold">{player.stats?.batting.hundreds || 0}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-muted-foreground">Fifties</span>
                      <span className="font-bold">{player.stats?.batting.fifties || 0}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Bowling Stats */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-primary" /> Bowling Career
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-muted-foreground">Overs</span>
                      <span className="font-bold">{player.stats?.bowling.overs || 0}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-muted-foreground">Wickets</span>
                      <span className="font-bold">{player.stats?.bowling.wickets || 0}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-muted-foreground">Economy</span>
                      <span className="font-bold">{player.stats?.bowling.economy?.toFixed(2) || "0.00"}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b">
                      <span className="text-muted-foreground">Best Bowling</span>
                      <span className="font-bold">{player.stats?.bowling.best || "-"}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="matches">
            <Card>
              <CardContent className="p-0">
                <table className="w-full text-sm">
                  <thead className="bg-muted text-muted-foreground font-medium border-b">
                    <tr>
                      <th className="px-6 py-4 text-left">Date</th>
                      <th className="px-6 py-4 text-left">Match</th>
                      <th className="px-6 py-4 text-center">Performance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {player.recentMatches && player.recentMatches.length > 0 ? (
                      player.recentMatches.map((match: any) => (
                        <tr key={match.id} className="hover:bg-muted/30">
                          <td className="px-6 py-4">{format(new Date(match.date), 'MMM d, yyyy')}</td>
                          <td className="px-6 py-4">
                            <div className="font-medium">vs {match.opponent}</div>
                            <div className="text-xs text-muted-foreground">{match.result}</div>
                          </td>
                          <td className="px-6 py-4 text-center">
                            {match.runs > 0 && <span className="font-bold mr-2">{match.runs} runs</span>}
                            {match.wickets > 0 && <span className="font-bold">{match.wickets} wkts</span>}
                            {!match.runs && !match.wickets && <span className="text-muted-foreground">-</span>}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="px-6 py-8 text-center text-muted-foreground">
                          No recent match data available
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bio">
            <Card>
              <CardHeader>
                <CardTitle>Biography</CardTitle>
              </CardHeader>
              <CardContent className="prose max-w-none text-muted-foreground">
                <p>{player.bio || "No biography available for this player yet."}</p>
                <div className="mt-8 pt-6 border-t grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-bold text-foreground">Date of Birth:</span> 
                    <span className="ml-2">{player.dob ? format(new Date(player.dob), 'MMMM d, yyyy') : 'N/A'}</span>
                  </div>
                  <div>
                    <span className="font-bold text-foreground">CNIC:</span>
                    <span className="ml-2">{player.cnic || 'Hidden'}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </PublicLayout>
  );
}
