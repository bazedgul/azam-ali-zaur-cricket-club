import { AdminLayout } from "@/components/layout-admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { usePlayers } from "@/hooks/use-players";
import { useMatches } from "@/hooks/use-matches";
import { Link } from "wouter";
import { Users, Calendar, Plus, Trophy } from "lucide-react";

export default function AdminDashboard() {
  const { data: players } = usePlayers();
  const { data: matches } = useMatches();

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold font-display">Dashboard</h1>
        <div className="flex gap-2">
          <Link href="/admin/matches/new">
            <Button size="sm" className="bg-primary hover:bg-primary/90">
              <Plus className="w-4 h-4 mr-2" /> Add Match
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Players</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{players?.length || 0}</div>
            <p className="text-xs text-muted-foreground">Active squad members</p>
            <Link href="/admin/players/new">
              <Button variant="link" className="p-0 h-auto text-xs mt-2 text-primary">Add Player</Button>
            </Link>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Matches Recorded</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{matches?.length || 0}</div>
            <p className="text-xs text-muted-foreground">Across all seasons</p>
            <Link href="/admin/matches">
              <Button variant="link" className="p-0 h-auto text-xs mt-2 text-primary">Manage Matches</Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Club Performance</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Good</div>
            <p className="text-xs text-muted-foreground">Recent form analysis</p>
            <Button variant="link" className="p-0 h-auto text-xs mt-2 text-primary">View Stats</Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Recent Players Added</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {players?.slice(0, 5).map(player => (
                <div key={player.id} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                      <span className="text-xs font-bold">{player.name.substring(0, 2)}</span>
                    </div>
                    <div>
                      <div className="font-medium text-sm">{player.name}</div>
                      <div className="text-xs text-muted-foreground">{player.role}</div>
                    </div>
                  </div>
                  <Link href={`/admin/players/${player.id}/edit`}>
                    <Button variant="ghost" size="sm">Edit</Button>
                  </Link>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Matches</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {matches?.slice(0, 5).map(match => (
                <div key={match.id} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                  <div>
                    <div className="font-medium text-sm">vs {match.opponent}</div>
                    <div className="text-xs text-muted-foreground">{new Date(match.date).toLocaleDateString()}</div>
                  </div>
                  <div className="text-sm font-bold">{match.result}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
