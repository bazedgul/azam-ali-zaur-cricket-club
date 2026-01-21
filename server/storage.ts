import { 
  players, matches, performances, achievements,
  type Player, type InsertPlayer,
  type Match, type InsertMatch,
  type Performance, type InsertPerformance,
  type Achievement, type InsertAchievement,
  type PerformanceWithDetails
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, sql, and } from "drizzle-orm";

export interface IStorage {
  // Players
  getPlayers(role?: string, activeOnly?: boolean): Promise<Player[]>;
  getPlayer(id: number): Promise<Player | undefined>;
  createPlayer(player: InsertPlayer): Promise<Player>;
  updatePlayer(id: number, player: Partial<InsertPlayer>): Promise<Player>;
  deletePlayer(id: number): Promise<void>;

  // Matches
  getMatches(season?: string, limit?: number): Promise<Match[]>;
  getMatch(id: number): Promise<Match | undefined>;
  createMatch(match: InsertMatch): Promise<Match>;
  updateMatch(id: number, match: Partial<InsertMatch>): Promise<Match>;
  deleteMatch(id: number): Promise<void>;

  // Performances
  createPerformance(perf: InsertPerformance): Promise<Performance>;
  updatePerformance(id: number, perf: Partial<InsertPerformance>): Promise<Performance>;
  getPerformancesByMatchId(matchId: number): Promise<PerformanceWithDetails[]>;
  getPerformancesByPlayerId(playerId: number): Promise<PerformanceWithDetails[]>;
  bulkUpsertPerformances(perfs: InsertPerformance[]): Promise<Performance[]>;

  // Achievements
  getAchievements(): Promise<(Achievement & { player?: Player })[]>;
  getHallOfFame(): Promise<(Achievement & { player?: Player })[]>; // New
  createAchievement(achievement: InsertAchievement): Promise<Achievement>;
  deleteAchievement(id: number): Promise<void>;
  
  // Stats Aggregation
  getTopRunScorers(limit?: number): Promise<Player[]>;
  getTopWicketTakers(limit?: number): Promise<Player[]>;
}

export class DatabaseStorage implements IStorage {
  // --- Players ---
  async getPlayers(role?: string, activeOnly?: boolean): Promise<Player[]> {
    let query = db.select().from(players);
    const conditions = [];
    
    if (role) conditions.push(eq(players.role, role));
    if (activeOnly) conditions.push(eq(players.isActive, true));
    
    if (conditions.length > 0) {
      // @ts-ignore
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(players.matchesPlayed));
  }

  async getPlayer(id: number): Promise<Player | undefined> {
    const [player] = await db.select().from(players).where(eq(players.id, id));
    return player;
  }

  async createPlayer(insertPlayer: InsertPlayer): Promise<Player> {
    const [player] = await db.insert(players).values(insertPlayer).returning();
    return player;
  }

  async updatePlayer(id: number, update: Partial<InsertPlayer>): Promise<Player> {
    const [player] = await db
      .update(players)
      .set(update)
      .where(eq(players.id, id))
      .returning();
    return player;
  }

  async deletePlayer(id: number): Promise<void> {
    await db.delete(players).where(eq(players.id, id));
  }

  // --- Matches ---
  async getMatches(season?: string, limit?: number): Promise<Match[]> {
    let query = db.select().from(matches);
    
    if (season) {
      query.where(eq(matches.season, season));
    }
    
    query.orderBy(desc(matches.date));
    
    if (limit) {
      query.limit(limit);
    }
    
    return await query;
  }

  async getMatch(id: number): Promise<Match | undefined> {
    const [match] = await db.select().from(matches).where(eq(matches.id, id));
    return match;
  }

  async createMatch(insertMatch: InsertMatch): Promise<Match> {
    const [match] = await db.insert(matches).values(insertMatch).returning();
    return match;
  }

  async updateMatch(id: number, update: Partial<InsertMatch>): Promise<Match> {
    const [match] = await db
      .update(matches)
      .set(update)
      .where(eq(matches.id, id))
      .returning();
    return match;
  }

  async deleteMatch(id: number): Promise<void> {
    await db.delete(matches).where(eq(matches.id, id));
  }

  // --- Performances ---
  async createPerformance(insertPerf: InsertPerformance): Promise<Performance> {
    const [perf] = await db.insert(performances).values(insertPerf).returning();
    await this.updatePlayerStats(insertPerf.playerId);
    return perf;
  }

  async updatePerformance(id: number, update: Partial<InsertPerformance>): Promise<Performance> {
    const [perf] = await db
      .update(performances)
      .set(update)
      .where(eq(performances.id, id))
      .returning();
      
    if (perf) {
      await this.updatePlayerStats(perf.playerId);
    }
    return perf;
  }

  async getPerformancesByMatchId(matchId: number): Promise<PerformanceWithDetails[]> {
    const perfs = await db.select({
      performance: performances,
      player: players
    })
    .from(performances)
    .leftJoin(players, eq(performances.playerId, players.id))
    .where(eq(performances.matchId, matchId));

    return perfs.map(row => ({
      ...row.performance,
      player: row.player || undefined
    }));
  }

  async getPerformancesByPlayerId(playerId: number): Promise<PerformanceWithDetails[]> {
    const perfs = await db.select({
      performance: performances,
      match: matches
    })
    .from(performances)
    .leftJoin(matches, eq(performances.matchId, matches.id))
    .where(eq(performances.playerId, playerId))
    .orderBy(desc(matches.date)); // Most recent first

    return perfs.map(row => ({
      ...row.performance,
      match: row.match || undefined
    }));
  }

  async bulkUpsertPerformances(perfs: InsertPerformance[]): Promise<Performance[]> {
    const results: Performance[] = [];
    
    for (const p of perfs) {
      const existing = await db.select().from(performances)
        .where(and(
          eq(performances.matchId, p.matchId),
          eq(performances.playerId, p.playerId)
        ))
        .limit(1);

      let saved;
      if (existing.length > 0) {
        [saved] = await db.update(performances)
          .set(p)
          .where(eq(performances.id, existing[0].id))
          .returning();
      } else {
        [saved] = await db.insert(performances).values(p).returning();
      }
      results.push(saved);
      
      // Update stats for this player
      await this.updatePlayerStats(p.playerId);
    }
    
    return results;
  }

  // --- Achievements ---
  async getAchievements(): Promise<(Achievement & { player?: Player })[]> {
    const res = await db.select({
      achievement: achievements,
      player: players
    })
    .from(achievements)
    .leftJoin(players, eq(achievements.playerId, players.id))
    .orderBy(desc(achievements.date));
    
    return res.map(row => ({
      ...row.achievement,
      player: row.player || undefined
    }));
  }

  async getHallOfFame(): Promise<(Achievement & { player?: Player })[]> {
    const res = await db.select({
      achievement: achievements,
      player: players
    })
    .from(achievements)
    .leftJoin(players, eq(achievements.playerId, players.id))
    .where(eq(achievements.isHallOfFame, true))
    .orderBy(desc(achievements.date));
    
    return res.map(row => ({
      ...row.achievement,
      player: row.player || undefined
    }));
  }

  async createAchievement(insertAch: InsertAchievement): Promise<Achievement> {
    const [ach] = await db.insert(achievements).values(insertAch).returning();
    return ach;
  }

  async deleteAchievement(id: number): Promise<void> {
    await db.delete(achievements).where(eq(achievements.id, id));
  }

  // --- Stats Aggregation Helpers ---
  private async updatePlayerStats(playerId: number) {
    // Recalculate totals for a player
    const playerPerfs = await db.select().from(performances).where(eq(performances.playerId, playerId));
    
    let matchesPlayed = playerPerfs.length;
    let runsScored = 0;
    let wicketsTaken = 0;
    
    for (const p of playerPerfs) {
      runsScored += p.runs || 0;
      wicketsTaken += p.wickets || 0;
    }
    
    await db.update(players)
      .set({ 
        matchesPlayed, 
        runsScored, 
        wicketsTaken 
      })
      .where(eq(players.id, playerId));
  }

  async getTopRunScorers(limit: number = 5): Promise<Player[]> {
    return await db.select().from(players)
      .orderBy(desc(players.runsScored))
      .limit(limit);
  }

  async getTopWicketTakers(limit: number = 5): Promise<Player[]> {
    return await db.select().from(players)
      .orderBy(desc(players.wicketsTaken))
      .limit(limit);
  }
}

export const storage = new DatabaseStorage();
