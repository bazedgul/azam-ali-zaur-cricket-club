import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useUploadScorecard, useBulkUpdateScorecard } from "@/hooks/use-matches";
import { Camera, Upload, Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { InsertPerformance } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { usePlayers } from "@/hooks/use-players";

interface ScorecardUploadProps {
  matchId: number;
}

export function ScorecardUpload({ matchId }: ScorecardUploadProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<InsertPerformance[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  
  const uploadMutation = useUploadScorecard();
  const bulkUpdateMutation = useBulkUpdateScorecard();
  const { data: players } = usePlayers();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = () => {
    if (!preview) return;
    
    // Remove data:image/jpeg;base64, prefix
    const base64Image = preview.split(",")[1];
    
    uploadMutation.mutate({ id: matchId, image: base64Image }, {
      onSuccess: (data) => {
        // @ts-ignore
        setParsedData(data.performances);
        toast({ title: "Scorecard analyzed", description: "Review the data below before saving." });
      },
      onError: (err) => {
        toast({ title: "Analysis failed", description: err.message, variant: "destructive" });
      }
    });
  };

  const handleSave = () => {
    if (!parsedData) return;
    bulkUpdateMutation.mutate({ matchId, performances: parsedData }, {
      onSuccess: () => {
        setIsOpen(false);
        setParsedData(null);
        setPreview(null);
        toast({ title: "Success", description: "Scorecard data saved!" });
      },
      onError: (err) => {
        toast({ title: "Save failed", description: err.message, variant: "destructive" });
      }
    });
  };

  // Helper to find player name
  const getPlayerName = (id: number) => players?.find(p => p.id === id)?.name || "Unknown Player";

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2 border-primary/20 text-primary hover:bg-primary/5">
          <Camera className="w-4 h-4" /> Scan Scorecard
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Upload Match Scorecard</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {!preview ? (
            <div 
              className="border-2 border-dashed border-muted-foreground/25 rounded-xl p-12 flex flex-col items-center justify-center text-center hover:bg-muted/10 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-12 h-12 text-muted-foreground mb-4" />
              <p className="font-medium">Click to upload or drag and drop</p>
              <p className="text-sm text-muted-foreground mt-1">Supports JPG, PNG</p>
              <input 
                ref={fileInputRef} 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleFileChange} 
              />
            </div>
          ) : (
            <div className="relative rounded-xl overflow-hidden border">
              <img src={preview} alt="Preview" className="w-full h-64 object-cover" />
              <Button 
                variant="secondary" 
                size="sm" 
                className="absolute top-2 right-2"
                onClick={() => { setPreview(null); setParsedData(null); }}
              >
                Change
              </Button>
            </div>
          )}

          {preview && !parsedData && (
            <div className="flex justify-center">
              <Button onClick={handleUpload} disabled={uploadMutation.isPending} className="w-full sm:w-auto">
                {uploadMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing Image...
                  </>
                ) : (
                  "Analyze Scorecard"
                )}
              </Button>
            </div>
          )}

          {parsedData && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg">Detected Performances</h3>
                <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">AI Generated</span>
              </div>
              
              <div className="grid gap-3">
                {parsedData.map((perf, idx) => (
                  <Card key={idx} className="p-3 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                        {perf.runs ?? "-"}
                      </div>
                      <div>
                        <p className="font-bold">{getPlayerName(perf.playerId)}</p>
                        <p className="text-xs text-muted-foreground">
                          {perf.ballsFaced} balls • {perf.fours}x4 • {perf.sixes}x6
                        </p>
                      </div>
                    </div>
                    {Number(perf.overs) > 0 && (
                      <div className="text-right">
                        <p className="font-medium text-destructive">{perf.wickets} Wkts</p>
                        <p className="text-xs text-muted-foreground">{perf.overs} overs</p>
                      </div>
                    )}
                  </Card>
                ))}
              </div>

              <div className="flex gap-3 pt-4">
                <Button variant="outline" className="flex-1" onClick={() => setParsedData(null)}>Discard</Button>
                <Button className="flex-1 gap-2" onClick={handleSave} disabled={bulkUpdateMutation.isPending}>
                  {bulkUpdateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                  Confirm & Save
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
