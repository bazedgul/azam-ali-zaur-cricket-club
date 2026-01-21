import { AdminLayout } from "@/components/layout-admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useStats } from "@/hooks/use-stats";
import { useMatches } from "@/hooks/use-matches";
import { usePlayers } from "@/hooks/use-players";
import { Users, Calendar, Trophy, Zap, Plus, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function AdminDashboard() {
  const { data: stats } = useStats();
  const { data: matches } = useMatches({ limit: 5 });
  const { data: players } = usePlayers();

  return (
    <AdminLayout>
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, Admin. Here's what's happening.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/matches/new">
            <Button className="gap-2 bg-primary hover:bg-primary/90">
              <Plus className="w-4 h-4" /> Add Match
            </Button>
          </Link>
          <Link href="/admin/players/new">
            <Button variant="outline" className="gap-2">
              <Plus className="w-4 h-4" /> Add Player
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Players</CardTitle>
            <Users className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{players?.length || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Active squad members</p>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Matches Recorded</CardTitle>
            <Calendar className="w-4 h-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{matches?.length || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">This season</p>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Leading Run Scorer</CardTitle>
            <Zap className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold truncate">{stats?.topRunScorers[0]?.name || "N/A"}</div>
            <p className="text-xs text-muted-foreground mt-1">{stats?.topRunScorers[0]?.runsScored || 0} Runs</p>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Top Wicket Taker</CardTitle>
            <Trophy className="w-4 h-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold truncate">{stats?.topWicketTakers[0]?.name || "N/A"}</div>
            <p className="text-xs text-muted-foreground mt-1">{stats?.topWicketTakers[0]?.wicketsTaken || 0} Wickets</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <Card className="lg:col-span-2 shadow-sm">
          <CardHeader>
            <CardTitle>Recent Matches</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {matches?.map((match) => (
                <div key={match.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border">
                  <div>
                    <div className="font-bold">{match.opponent}</div>
                    <div className="text-sm text-muted-foreground">{new Date(match.date).toLocaleDateString()} • {match.matchType}</div>
                  </div>
                  <div className="text-right">
                    <div className={`font-bold ${match.result === 'Won' ? 'text-green-600' : 'text-red-500'}`}>
                      {match.result}
                    </div>
                    <Link href={`/admin/matches/${match.id}/edit`}>
                      <span className="text-xs text-primary hover:underline cursor-pointer">Edit Details</span>
                    </Link>
                  </div>
                </div>
              ))}
              {(!matches || matches.length === 0) && (
                <div className="text-center py-8 text-muted-foreground">No matches recorded yet.</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/admin/players/new">
              <Button variant="outline" className="w-full justify-start h-auto py-4">
                <div className="flex flex-col items-start gap-1">
                  <span className="font-bold flex items-center gap-2"><Users className="w-4 h-4" /> Add New Player</span>
                  <span className="text-xs font-normal text-muted-foreground">Create profile for new squad member</span>
                </div>
                <ArrowRight className="w-4 h-4 ml-auto" />
              </Button>
            </Link>
            <Link href="/admin/achievements">
              <Button variant="outline" className="w-full justify-start h-auto py-4">
                <div className="flex flex-col items-start gap-1">
                  <span className="font-bold flex items-center gap-2"><Trophy className="w-4 h-4" /> Add Achievement</span>
                  <span className="text-xs font-normal text-muted-foreground">Record MOTM or milestones</span>
                </div>
                <ArrowRight className="w-4 h-4 ml-auto" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
