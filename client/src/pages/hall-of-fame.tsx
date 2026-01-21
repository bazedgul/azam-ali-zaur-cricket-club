import { PublicLayout } from "@/components/layout-public";
import { useAchievements } from "@/hooks/use-achievements";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy, Star, Crown } from "lucide-react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

export default function HallOfFame() {
  const { data: achievements, isLoading } = useAchievements();

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="h-screen flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-accent" />
        </div>
      </PublicLayout>
    );
  }

  const hallOfFameItems = achievements?.filter(a => a.isHallOfFame) || [];
  const clubRecords = achievements?.filter(a => a.isClubRecord && !a.isHallOfFame) || [];

  return (
    <PublicLayout>
      <div className="bg-[#0a0f1c] text-white min-h-screen pb-20">
        {/* Hero */}
        <div className="relative py-24 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-accent/20 via-[#0a0f1c] to-[#0a0f1c]" />
          <div className="container relative z-10 text-center">
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
            >
              <Crown className="w-16 h-16 text-accent mx-auto mb-6" />
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-6xl font-display font-bold mb-4 text-metallic-gold uppercase tracking-widest"
            >
              Hall of Fame
            </motion.h1>
            <p className="text-white/60 text-xl max-w-2xl mx-auto font-light">
              Honoring the legends who have shaped the legacy of Azam Ali Zaur Cricket Club.
            </p>
          </div>
        </div>

        {/* Legends Grid */}
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
            {hallOfFameItems.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="bg-[#121826] border-accent/20 overflow-hidden hover:border-accent/50 transition-colors duration-500 group relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  {/* Decorative corner */}
                  <div className="absolute top-0 right-0 p-3">
                    <Trophy className="w-6 h-6 text-accent opacity-50 group-hover:opacity-100 transition-opacity" />
                  </div>

                  <CardContent className="p-8 text-center relative z-10">
                    <div className="w-24 h-24 rounded-full bg-accent/10 border border-accent/30 mx-auto mb-6 flex items-center justify-center">
                      <Star className="w-10 h-10 text-accent" />
                    </div>
                    
                    <h3 className="text-2xl font-display font-bold text-white mb-2 tracking-wide">
                      {item.player?.name || "Club Legend"}
                    </h3>
                    <div className="text-accent text-sm font-bold uppercase tracking-widest mb-4">
                      {item.title}
                    </div>
                    <div className="h-px w-12 bg-white/10 mx-auto mb-4" />
                    <p className="text-white/60 text-sm leading-relaxed">
                      {item.description}
                    </p>
                    <div className="mt-6 text-xs text-white/40 font-mono">
                      Inducted: {new Date(item.date!).getFullYear()}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
            
            {hallOfFameItems.length === 0 && (
              <div className="col-span-full text-center py-12 text-white/40">
                <Star className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>No legends inducted yet.</p>
              </div>
            )}
          </div>

          {/* Club Records Section */}
          <div className="border-t border-white/10 pt-20">
            <h2 className="text-3xl font-display font-bold text-center mb-12 text-white">Club Records</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {clubRecords.map((record, i) => (
                <div key={record.id} className="flex items-center gap-6 p-6 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                  <div className="text-4xl font-display font-bold text-white/20">
                    {(i + 1).toString().padStart(2, '0')}
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-accent mb-1">{record.title}</h4>
                    <p className="text-white/80">{record.description}</p>
                    <p className="text-xs text-white/40 mt-2 font-mono">{record.season} Season</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
