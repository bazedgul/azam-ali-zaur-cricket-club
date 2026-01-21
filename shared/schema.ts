import { pgTable, text, serial, integer, boolean, timestamp, date, decimal, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";
export * from "./models/auth";

// --- Players ---
export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  age: integer("age"),
  cnic: text("cnic"), // Optional for privacy
  dob: date("dob"),
  role: text("role").notNull(), // Batsman, Bowler, All-rounder, Wicketkeeper
  battingStyle: text("batting_style"), // Right-hand bat, Left-hand bat
  bowlingStyle: text("bowling_style"), // Right-arm fast, etc.
  bio: text("bio"),
  profileImageUrl: text("profile_image_url"),
  matchesPlayed: integer("matches_played").default(0), // Cached total
  runsScored: integer("runs_scored").default(0), // Cached total
  wicketsTaken: integer("wickets_taken").default(0), // Cached total
  isActive: boolean("is_active").default(true),
});

export const playersRelations = relations(players, ({ many }) => ({
  performances: many(performances),
  achievements: many(achievements),
}));

// --- Matches ---
export const matches = pgTable("matches", {
  id: serial("id").primaryKey(),
  date: date("date").notNull(),
  season: text("season").notNull(), // e.g., "2024", "2023-24"
  opponent: text("opponent").notNull(),
  venue: text("venue"),
  result: text("result"), // Won, Lost, Draw, Tied, No Result
  matchType: text("match_type").notNull(), // T20, ODI, Test, Friendly
  scoreSummary: text("score_summary"), // e.g., "Azam CC 150/4 vs Opponent 140/9"
  isHome: boolean("is_home").default(true),
  scorecardImageUrl: text("scorecard_image_url"), // Added for image upload
  isLive: boolean("is_live").default(false), // Added for live match status
});

export const matchesRelations = relations(matches, ({ many }) => ({
  performances: many(performances),
}));

// --- Performances (Scorecards) ---
export const performances = pgTable("performances", {
  id: serial("id").primaryKey(),
  matchId: integer("match_id").notNull(), // .references(() => matches.id),
  playerId: integer("player_id").notNull(), // .references(() => players.id),
  
  // Batting
  runs: integer("runs").default(0),
  ballsFaced: integer("balls_faced").default(0),
  isNotOut: boolean("is_not_out").default(false),
  fours: integer("fours").default(0),
  sixes: integer("sixes").default(0),
  
  // Bowling
  overs: decimal("overs").default("0"),
  maidens: integer("maidens").default(0),
  runsConceded: integer("runs_conceded").default(0),
  wickets: integer("wickets").default(0),
  
  // Fielding
  catches: integer("catches").default(0),
  runOuts: integer("run_outs").default(0),
  stumpings: integer("stumpings").default(0),
  
  // Match Specifics
  isManOfTheMatch: boolean("is_motm").default(false),
});

export const performancesRelations = relations(performances, ({ one }) => ({
  match: one(matches, {
    fields: [performances.matchId],
    references: [matches.id],
  }),
  player: one(players, {
    fields: [performances.playerId],
    references: [players.id],
  }),
}));

// --- Achievements / Records ---
// Can be auto-generated or manually added
export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id"), // Optional: if null, it's a club record
  title: text("title").notNull(), // e.g., "Player of the Tournament", "Highest Team Score"
  description: text("description"),
  date: date("date"),
  season: text("season"),
  isClubRecord: boolean("is_club_record").default(false),
  isHallOfFame: boolean("is_hall_of_fame").default(false), // Added for Hall of Fame
});

export const achievementsRelations = relations(achievements, ({ one }) => ({
  player: one(players, {
    fields: [achievements.playerId],
    references: [players.id],
  }),
}));

// --- Schemas ---
export const insertPlayerSchema = createInsertSchema(players).omit({ 
  id: true, 
  matchesPlayed: true, 
  runsScored: true, 
  wicketsTaken: true 
});

export const insertMatchSchema = createInsertSchema(matches).omit({ id: true });
export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// --- Messages ---
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id")
    .notNull()
    .references(() => conversations.id, { onDelete: "cascade" }),
  role: text("role").notNull(), // user | assistant | admin
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
export const insertPerformanceSchema = createInsertSchema(performances).omit({ id: true });
export const insertAchievementSchema = createInsertSchema(achievements).omit({ id: true });

export type Player = typeof players.$inferSelect;
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type Match = typeof matches.$inferSelect;
export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Performance = typeof performances.$inferSelect;
export type InsertPerformance = z.infer<typeof insertPerformanceSchema>;
export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
export type Conversation = typeof conversations.$inferSelect;
export type Message = typeof messages.$inferSelect;

// Detailed performance type for API responses
export type PerformanceWithDetails = Performance & {
  player?: Player;
  match?: Match;
};

export const conversationsRelations = relations(conversations, ({ many }) => ({
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
}));


