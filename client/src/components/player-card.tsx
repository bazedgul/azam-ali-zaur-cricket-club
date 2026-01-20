import { User } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "./ui/card";
import { Badge } from "./ui/badge";
import { Link } from "wouter";
import type { Player } from "@shared/schema";

export function PlayerCard({ player }: { player: Player }) {
  return (
    <Link href={`/players/${player.id}`}>
      <div className="group cursor-pointer">
        <Card className="overflow-hidden border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
          <div className="h-48 bg-muted relative overflow-hidden">
            {player.profileImageUrl ? (
              <img 
                src={player.profileImageUrl} 
                alt={player.name} 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-muted/50">
                <User className="w-16 h-16 text-muted-foreground/30" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-60" />
            <div className="absolute bottom-4 left-4 text-white">
              <h3 className="font-display text-xl font-bold uppercase tracking-wide">{player.name}</h3>
              <p className="text-sm opacity-90">{player.role}</p>
            </div>
          </div>
          <CardContent className="p-4 grid grid-cols-3 gap-2 text-center text-sm">
            <div className="flex flex-col">
              <span className="text-muted-foreground text-xs uppercase font-bold">Matches</span>
              <span className="font-bold text-foreground text-lg">{player.matchesPlayed}</span>
            </div>
            <div className="flex flex-col border-x border-border/50">
              <span className="text-muted-foreground text-xs uppercase font-bold">Runs</span>
              <span className="font-bold text-foreground text-lg">{player.runsScored}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-muted-foreground text-xs uppercase font-bold">Wickets</span>
              <span className="font-bold text-foreground text-lg">{player.wicketsTaken}</span>
            </div>
          </CardContent>
          <CardFooter className="px-4 pb-4 pt-0 flex gap-2">
            <Badge variant="secondary" className="text-xs">{player.battingStyle}</Badge>
            {player.bowlingStyle && (
              <Badge variant="outline" className="text-xs">{player.bowlingStyle}</Badge>
            )}
          </CardFooter>
        </Card>
      </div>
    </Link>
  );
}
