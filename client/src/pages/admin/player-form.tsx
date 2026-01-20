import { AdminLayout } from "@/components/layout-admin";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCreatePlayer, useUpdatePlayer, usePlayer } from "@/hooks/use-players";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPlayerSchema, type InsertPlayer } from "@shared/schema";
import { useRoute, useLocation } from "wouter";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";

export default function PlayerForm() {
  const [, params] = useRoute("/admin/players/:id/edit");
  const [, setLocation] = useLocation();
  const isEdit = !!params?.id;
  const playerId = Number(params?.id);
  
  const { data: player, isLoading: isLoadingPlayer } = usePlayer(playerId);
  const createMutation = useCreatePlayer();
  const updateMutation = useUpdatePlayer();
  
  const form = useForm<InsertPlayer>({
    resolver: zodResolver(insertPlayerSchema),
    defaultValues: {
      name: "",
      role: "Batsman",
      battingStyle: "Right-hand bat",
      bowlingStyle: "",
      age: undefined,
      bio: "",
      profileImageUrl: "",
      isActive: true,
    }
  });

  useEffect(() => {
    if (player) {
      form.reset({
        name: player.name,
        role: player.role,
        battingStyle: player.battingStyle || "Right-hand bat",
        bowlingStyle: player.bowlingStyle || "",
        age: player.age || undefined,
        bio: player.bio || "",
        profileImageUrl: player.profileImageUrl || "",
        isActive: player.isActive,
      });
    }
  }, [player, form]);

  const onSubmit = async (data: InsertPlayer) => {
    try {
      if (isEdit) {
        await updateMutation.mutateAsync({ id: playerId, ...data });
      } else {
        await createMutation.mutateAsync(data);
      }
      setLocation("/admin/players");
    } catch (error) {
      console.error(error);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  if (isEdit && isLoadingPlayer) return <AdminLayout>Loading...</AdminLayout>;

  return (
    <AdminLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Button variant="ghost" className="mb-4 pl-0 hover:pl-0" onClick={() => setLocation("/admin/players")}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Players
          </Button>
          <h1 className="text-3xl font-bold font-display">{isEdit ? "Edit Player" : "Add New Player"}</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Player Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" {...form.register("name")} placeholder="e.g. Azam Ali" />
                  {form.formState.errors.name && (
                    <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="role">Playing Role</Label>
                    <Select 
                      value={form.watch("role")} 
                      onValueChange={(val) => form.setValue("role", val)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Batsman">Batsman</SelectItem>
                        <SelectItem value="Bowler">Bowler</SelectItem>
                        <SelectItem value="All-rounder">All-Rounder</SelectItem>
                        <SelectItem value="Wicketkeeper">Wicketkeeper</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="age">Age</Label>
                    <Input id="age" type="number" {...form.register("age", { valueAsNumber: true })} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="battingStyle">Batting Style</Label>
                    <Select 
                      value={form.watch("battingStyle") || "Right-hand bat"} 
                      onValueChange={(val) => form.setValue("battingStyle", val)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Batting Style" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Right-hand bat">Right-hand bat</SelectItem>
                        <SelectItem value="Left-hand bat">Left-hand bat</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="bowlingStyle">Bowling Style (Optional)</Label>
                    <Input id="bowlingStyle" {...form.register("bowlingStyle")} placeholder="e.g. Right-arm fast" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profileImageUrl">Profile Image URL</Label>
                  <Input id="profileImageUrl" {...form.register("profileImageUrl")} placeholder="https://..." />
                  <p className="text-xs text-muted-foreground">Use a URL from Unsplash or other host</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Biography</Label>
                  <Textarea id="bio" {...form.register("bio")} placeholder="Short player bio..." className="h-32" />
                </div>
              </div>

              <div className="flex justify-end gap-4">
                <Button type="button" variant="outline" onClick={() => setLocation("/admin/players")}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isPending} className="bg-primary hover:bg-primary/90">
                  {isPending ? "Saving..." : isEdit ? "Update Player" : "Create Player"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
