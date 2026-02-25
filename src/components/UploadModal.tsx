import { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Upload, Music, Image } from "lucide-react";

interface UploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUploaded: () => void;
  userId: string;
}

export default function UploadModal({ open, onOpenChange, onUploaded, userId }: UploadModalProps) {
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const audioRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!audioFile) { toast.error("Please select an audio file"); return; }
    setLoading(true);

    try {
      const audioPath = `${userId}/${Date.now()}-${audioFile.name}`;
      const { error: audioErr } = await supabase.storage.from("songs").upload(audioPath, audioFile);
      if (audioErr) throw audioErr;
      const { data: audioUrl } = supabase.storage.from("songs").getPublicUrl(audioPath);

      let coverUrl: string | null = null;
      if (coverFile) {
        const coverPath = `${userId}/${Date.now()}-${coverFile.name}`;
        const { error: coverErr } = await supabase.storage.from("covers").upload(coverPath, coverFile);
        if (coverErr) throw coverErr;
        const { data } = supabase.storage.from("covers").getPublicUrl(coverPath);
        coverUrl = data.publicUrl;
      }

      const { error } = await supabase.from("songs").insert({
        title,
        artist,
        audio_url: audioUrl.publicUrl,
        cover_url: coverUrl,
        uploaded_by: userId,
      });
      if (error) throw error;

      toast.success("Song uploaded!");
      setTitle(""); setArtist(""); setAudioFile(null); setCoverFile(null);
      onOpenChange(false);
      onUploaded();
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    }
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass border-border sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display text-gradient">Upload a Track</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label>Title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Song title" className="bg-secondary border-border" />
          </div>
          <div className="space-y-2">
            <Label>Artist</Label>
            <Input value={artist} onChange={(e) => setArtist(e.target.value)} required placeholder="Artist name" className="bg-secondary border-border" />
          </div>
          <div className="space-y-2">
            <Label>Audio File</Label>
            <input ref={audioRef} type="file" accept="audio/*" className="hidden" onChange={(e) => setAudioFile(e.target.files?.[0] || null)} />
            <Button type="button" variant="outline" className="w-full justify-start gap-2" onClick={() => audioRef.current?.click()}>
              <Music className="w-4 h-4" />
              {audioFile ? audioFile.name : "Choose audio file"}
            </Button>
          </div>
          <div className="space-y-2">
            <Label>Cover Art (optional)</Label>
            <input ref={coverRef} type="file" accept="image/*" className="hidden" onChange={(e) => setCoverFile(e.target.files?.[0] || null)} />
            <Button type="button" variant="outline" className="w-full justify-start gap-2" onClick={() => coverRef.current?.click()}>
              <Image className="w-4 h-4" />
              {coverFile ? coverFile.name : "Choose cover image"}
            </Button>
          </div>
          <Button type="submit" className="w-full glow-primary" disabled={loading}>
            <Upload className="w-4 h-4 mr-2" />
            {loading ? "Uploading..." : "Upload Track"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
