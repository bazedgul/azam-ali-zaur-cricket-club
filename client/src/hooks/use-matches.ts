import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertMatch, type InsertPerformance } from "@shared/schema";

// GET /api/matches
export function useMatches(params?: { season?: string; limit?: number }) {
  const queryParams = params ? `?${new URLSearchParams(params as any).toString()}` : "";
  return useQuery({
    queryKey: [api.matches.list.path, params],
    queryFn: async () => {
      const res = await fetch(api.matches.list.path + queryParams, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch matches");
      return api.matches.list.responses[200].parse(await res.json());
    },
  });
}

// GET /api/matches/:id
export function useMatch(id: number) {
  return useQuery({
    queryKey: [api.matches.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.matches.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch match");
      return api.matches.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

// POST /api/matches
export function useCreateMatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertMatch) => {
      const res = await fetch(api.matches.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create match");
      return api.matches.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.matches.list.path] }),
  });
}

// PUT /api/matches/:id
export function useUpdateMatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & Partial<InsertMatch>) => {
      const url = buildUrl(api.matches.update.path, { id });
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update match");
      return api.matches.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.matches.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.matches.get.path] });
    },
  });
}

// DELETE /api/matches/:id
export function useDeleteMatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.matches.delete.path, { id });
      const res = await fetch(url, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete match");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.matches.list.path] }),
  });
}

// POST /api/matches/:id/scorecard/upload
export function useUploadScorecard() {
  return useMutation({
    mutationFn: async ({ id, image }: { id: number; image: string }) => {
      const url = buildUrl(api.matches.uploadScorecard.path, { id });
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to upload scorecard");
      return api.matches.uploadScorecard.responses[200].parse(await res.json());
    },
  });
}

// POST /api/matches/:matchId/performances (Bulk Update)
export function useBulkUpdateScorecard() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ matchId, performances }: { matchId: number; performances: InsertPerformance[] }) => {
      const url = buildUrl(api.performances.bulkUpdate.path, { matchId });
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(performances),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update scorecard");
      return api.performances.bulkUpdate.responses[200].parse(await res.json());
    },
    onSuccess: (_, { matchId }) => {
      queryClient.invalidateQueries({ queryKey: [api.matches.get.path, matchId] });
      queryClient.invalidateQueries({ queryKey: [api.stats.get.path] });
    },
  });
}
