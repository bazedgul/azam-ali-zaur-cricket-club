import { PublicLayout } from "@/components/layout-public";
import { useStats } from "@/hooks/use-stats";
import { usePlayers } from "@/hooks/use-players";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Loader2, TrendingUp, Award, Zap } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function StatsCenter() {
  const { data: stats, isLoading } = useStats();
  const { data: players } = usePlayers();
  const [activeTab, setActiveTab] = useState("batting");

  if (isLoading || !stats || !players) {
    return (
      <PublicLayout>
        <div className="h-[50vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </PublicLayout>
    );
  }

  // Transform data for charts
  const topRunScorersChart = stats.topRunScorers.slice(0, 5).map(p => ({
    name: p.name.split(" ")[0], // First name only
    runs: p.runsScored
  }));

  const topWicketTakersChart = stats.topWicketTakers.slice(0, 5).map(p => ({
    name: p.name.split(" ")[0],
    wickets: p.wicketsTaken
  }));

  return (
    <PublicLayout>
      <div className="bg-primary text-primary-foreground py-12">
        <div className="container">
          <h1 className="text-4xl font-display font-bold mb-2">Statistics Center</h1>
          <p className="text-primary-foreground/80 text-lg">Comprehensive analysis of club performance</p>
        </div>
      </div>

      <div className="container py-8 -mt-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="shadow-lg border-none bg-background">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Top Run Scorer</CardTitle>
              <TrendingUp className="w-4 h-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-display">{stats.topRunScorers[0]?.name || "N/A"}</div>
              <p className="text-xs text-muted-foreground mt-1">
                <span className="text-primary font-bold">{stats.topRunScorers[0]?.runsScored || 0}</span> Runs
              </p>
            </CardContent>
          </Card>
          <Card className="shadow-lg border-none bg-background">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Top Wicket Taker</CardTitle>
              <Zap className="w-4 h-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-display">{stats.topWicketTakers[0]?.name || "N/A"}</div>
              <p className="text-xs text-muted-foreground mt-1">
                <span className="text-primary font-bold">{stats.topWicketTakers[0]?.wicketsTaken || 0}</span> Wickets
              </p>
            </CardContent>
          </Card>
          <Card className="shadow-lg border-none bg-background">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Most Matches</CardTitle>
              <Award className="w-4 h-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-display">{players.sort((a,b) => (b.matchesPlayed||0) - (a.matchesPlayed||0))[0]?.name}</div>
              <p className="text-xs text-muted-foreground mt-1">
                <span className="text-primary font-bold">{players.sort((a,b) => (b.matchesPlayed||0) - (a.matchesPlayed||0))[0]?.matchesPlayed}</span> Appearances
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="batting" className="space-y-8" onValueChange={setActiveTab}>
          <div className="flex items-center justify-between">
            <TabsList>
              <TabsTrigger value="batting">Batting Stats</TabsTrigger>
              <TabsTrigger value="bowling">Bowling Stats</TabsTrigger>
            </TabsList>
            <Button variant="outline" size="sm">Download CSV</Button>
          </div>

          <TabsContent value="batting" className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Top Run Scorers</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[50px]">#</TableHead>
                        <TableHead>Player</TableHead>
                        <TableHead>Matches</TableHead>
                        <TableHead className="text-right">Runs</TableHead>
                        <TableHead className="text-right">Average</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stats.topRunScorers.map((player: any, i: number) => (
                        <TableRow key={player.id}>
                          <TableCell className="font-medium text-muted-foreground">{i + 1}</TableCell>
                          <TableCell className="font-bold">{player.name}</TableCell>
                          <TableCell>{player.matchesPlayed}</TableCell>
                          <TableCell className="text-right font-mono font-bold text-primary">{player.runsScored}</TableCell>
                          <TableCell className="text-right text-muted-foreground">-</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Run Distribution</CardTitle>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topRunScorersChart}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip 
                        cursor={{ fill: 'transparent' }}
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                      />
                      <Bar dataKey="runs" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="bowling" className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Top Wicket Takers</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[50px]">#</TableHead>
                        <TableHead>Player</TableHead>
                        <TableHead>Matches</TableHead>
                        <TableHead className="text-right">Wickets</TableHead>
                        <TableHead className="text-right">Economy</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {stats.topWicketTakers.map((player: any, i: number) => (
                        <TableRow key={player.id}>
                          <TableCell className="font-medium text-muted-foreground">{i + 1}</TableCell>
                          <TableCell className="font-bold">{player.name}</TableCell>
                          <TableCell>{player.matchesPlayed}</TableCell>
                          <TableCell className="text-right font-mono font-bold text-primary">{player.wicketsTaken}</TableCell>
                          <TableCell className="text-right text-muted-foreground">-</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Wicket Distribution</CardTitle>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topWicketTakersChart}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis fontSize={12} tickLine={false} axisLine={false} />
                      <Tooltip 
                        cursor={{ fill: 'transparent' }}
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                      />
                      <Bar dataKey="wickets" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </PublicLayout>
  );
}
