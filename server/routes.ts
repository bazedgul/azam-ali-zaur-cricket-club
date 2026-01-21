import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { insertPlayerSchema, insertMatchSchema, insertPerformanceSchema, insertAchievementSchema } from "@shared/schema";
import { z } from "zod";
import { setupAuth, isAuthenticated, registerAuthRoutes } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import { registerAudioRoutes } from "./replit_integrations/audio";
import { openai } from "./replit_integrations/image"; // Re-using openai client

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Replit Auth first
  await setupAuth(app);
  registerAuthRoutes(app);
  registerChatRoutes(app);
  registerImageRoutes(app);
  registerAudioRoutes(app);

  // --- Players ---
  app.get(api.players.list.path, async (req, res) => {
    try {
      const { role, activeOnly } = req.query;
      const players = await storage.getPlayers(role as string, activeOnly === 'true');
      res.json(players);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch players" });
    }
  });

  app.get(api.players.get.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const player = await storage.getPlayer(id);
      if (!player) {
        return res.status(404).json({ message: "Player not found" });
      }

      const performances = await storage.getPerformancesByPlayerId(id);
      
      const stats = {
        batting: {
          innings: performances.filter(p => p.runs !== null).length,
          runs: performances.reduce((sum, p) => sum + (p.runs || 0), 0),
          average: 0, 
          highest: Math.max(...performances.map(p => p.runs || 0), 0),
          fifties: performances.filter(p => (p.runs || 0) >= 50 && (p.runs || 0) < 100).length,
          hundreds: performances.filter(p => (p.runs || 0) >= 100).length,
        },
        bowling: {
          overs: performances.reduce((sum, p) => sum + Number(p.overs || 0), 0),
          wickets: performances.reduce((sum, p) => sum + (p.wickets || 0), 0),
          economy: 0,
          best: "0/0"
        },
        fielding: {
          catches: performances.reduce((sum, p) => sum + (p.catches || 0), 0),
          runOuts: performances.reduce((sum, p) => sum + (p.runOuts || 0), 0),
          stumpings: performances.reduce((sum, p) => sum + (p.stumpings || 0), 0),
        }
      };

      const outs = performances.filter(p => p.runs !== null && !p.isNotOut).length;
      stats.batting.average = outs > 0 ? Number((stats.batting.runs / outs).toFixed(2)) : stats.batting.runs;

      res.json({ ...player, stats, recentMatches: performances.slice(0, 5) });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch player details" });
    }
  });

  app.post(api.players.create.path, isAuthenticated, async (req, res) => {
    try {
      const input = insertPlayerSchema.parse(req.body);
      const player = await storage.createPlayer(input);
      res.status(201).json(player);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Failed to create player" });
    }
  });

  app.put(api.players.update.path, isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const input = insertPlayerSchema.partial().parse(req.body);
      const player = await storage.updatePlayer(id, input);
      res.json(player);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Failed to update player" });
    }
  });

  app.delete(api.players.delete.path, isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deletePlayer(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete player" });
    }
  });

  // --- Matches ---
  app.get(api.matches.list.path, async (req, res) => {
    try {
      const { season, limit } = req.query;
      const matches = await storage.getMatches(season as string, limit ? Number(limit) : undefined);
      res.json(matches);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch matches" });
    }
  });

  app.get(api.matches.get.path, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const match = await storage.getMatch(id);
      if (!match) {
        return res.status(404).json({ message: "Match not found" });
      }
      
      const scorecard = await storage.getPerformancesByMatchId(id);
      res.json({ ...match, scorecard });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch match" });
    }
  });

  app.post(api.matches.create.path, isAuthenticated, async (req, res) => {
    try {
      const input = insertMatchSchema.parse(req.body);
      const match = await storage.createMatch(input);
      res.status(201).json(match);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Failed to create match" });
    }
  });

  app.put(api.matches.update.path, isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const input = insertMatchSchema.partial().parse(req.body);
      const match = await storage.updateMatch(id, input);
      res.json(match);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Failed to update match" });
    }
  });
  
  // OCR Endpoint
  app.post(api.matches.uploadScorecard.path, isAuthenticated, async (req, res) => {
    try {
      const { image } = req.body;
      if (!image) return res.status(400).json({ message: "Image required" });

      // Use OpenAI GPT-4o for OCR
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: "Analyze this cricket scorecard. Extract player performances and match summary. Return JSON with 'performances' (array of {playerName, runs, balls, wickets, overs}) and 'summary' (string)." },
              { type: "image_url", image_url: { url: image } }
            ],
          },
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      
      // Attempt to map player names to IDs (fuzzy match would be better, but exact for now)
      const allPlayers = await storage.getPlayers();
      const mappedPerformances = (result.performances || []).map((p: any) => {
        const player = allPlayers.find(pl => pl.name.toLowerCase() === p.playerName.toLowerCase());
        return {
          playerId: player?.id, // May be undefined if not found, frontend should handle
          runs: p.runs || 0,
          ballsFaced: p.balls || 0,
          wickets: p.wickets || 0,
          overs: p.overs || "0",
          matchId: parseInt(req.params.id),
          // ... other fields
        };
      });

      res.json({
        performances: mappedPerformances,
        summary: result.summary
      });

    } catch (error) {
      console.error("OCR Error:", error);
      res.status(500).json({ message: "Failed to process scorecard" });
    }
  });

  // --- Performances ---
  app.post(api.performances.bulkUpdate.path, isAuthenticated, async (req, res) => {
    try {
      const matchId = parseInt(req.params.matchId);
      const input = z.array(insertPerformanceSchema).parse(req.body);
      const sanitizedInput = input.map(p => ({ ...p, matchId }));
      const results = await storage.bulkUpsertPerformances(sanitizedInput);
      res.json(results);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Failed to update scorecard" });
    }
  });

  // --- Achievements ---
  app.get(api.achievements.list.path, async (req, res) => {
    try {
      const achievements = await storage.getAchievements();
      res.json(achievements);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  app.post(api.achievements.create.path, isAuthenticated, async (req, res) => {
    try {
      const input = insertAchievementSchema.parse(req.body);
      const achievement = await storage.createAchievement(input);
      res.status(201).json(achievement);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Failed to create achievement" });
    }
  });

  app.delete(api.achievements.delete.path, isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteAchievement(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete achievement" });
    }
  });

  // --- Stats ---
  app.get(api.stats.get.path, async (req, res) => {
    try {
      const topRunScorers = await storage.getTopRunScorers();
      const topWicketTakers = await storage.getTopWicketTakers();
      // Placeholder for others for now
      res.json({
        topRunScorers,
        topWicketTakers,
        recentCenturies: [],
        recentFiveWickets: []
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // --- Seed Data ---
  seedDatabase().catch(console.error);

  return httpServer;
}

async function seedDatabase() {
  const players = await storage.getPlayers();
  if (players.length === 0) {
    console.log("Seeding database...");
    
    // Create some dummy players
    const azam = await storage.createPlayer({
      name: "Azam Ali Zaur",
      role: "All-rounder",
      battingStyle: "Right-hand bat",
      bowlingStyle: "Right-arm fast",
      bio: "Club Captain and leading all-rounder.",
      matchesPlayed: 120,
      runsScored: 3500,
      wicketsTaken: 150
    });
    
    await storage.createPlayer({
      name: "Ahmed Raza",
      role: "Batsman",
      battingStyle: "Left-hand bat",
      bio: "Opening batsman known for aggressive starts.",
      matchesPlayed: 85,
      runsScored: 2100,
      wicketsTaken: 5
    });

    await storage.createPlayer({
      name: "Bilal Khan",
      role: "Bowler",
      bowlingStyle: "Left-arm spin",
      bio: "Wicket-taking spinner.",
      matchesPlayed: 50,
      runsScored: 150,
      wicketsTaken: 90
    });

    // Create a dummy match
    const match = await storage.createMatch({
      date: new Date().toISOString().split('T')[0],
      season: "2024",
      opponent: "Hyderabad XI",
      venue: "Tando Bago Cricket Ground",
      result: "Won",
      matchType: "T20",
      scoreSummary: "Azam CC 180/4 vs Hyderabad XI 160/9",
      isHome: true
    });
    
    // Create achievements
    await storage.createAchievement({
      playerId: azam.id,
      title: "Player of the Match",
      description: "Scored 75 runs and took 3 wickets vs Hyderabad XI",
      date: new Date().toISOString().split('T')[0],
      season: "2024"
    });

    await storage.createAchievement({
      title: "Highest Team Total",
      description: "245/3 vs Badin Lions in 2023",
      date: "2023-11-15",
      isClubRecord: true
    });
    
    // Hall of Fame Seeding
    await storage.createAchievement({
      title: "Legend of the Club",
      description: "Awarded to Azam Ali for 10 years of service",
      playerId: azam.id,
      isHallOfFame: true,
      season: "2024"
    });

    console.log("Database seeded!");
  }
}
