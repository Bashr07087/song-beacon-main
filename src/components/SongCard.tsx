import { Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Song {
  id: string;
  title: string;
  artist: string;
  cover_url: string | null;
  audio_url: string;
}

interface SongCardProps {
  song: Song;
  isPlaying: boolean;
  onPlay: () => void;
}

export default function SongCard({ song, isPlaying, onPlay }: SongCardProps) {
  return (
    <div className="group glass rounded-lg overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:glow-primary">
      <div className="relative aspect-square bg-secondary overflow-hidden">
        {song.cover_url ? (
          <img src={song.cover_url} alt={song.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className={`w-16 h-16 rounded-full border-2 border-primary flex items-center justify-center ${isPlaying ? "animate-spin-slow" : ""}`}>
              <div className="w-3 h-3 rounded-full bg-primary" />
            </div>
          </div>
        )}
        <div className="absolute inset-0 bg-background/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <Button
            size="icon"
            className="w-14 h-14 rounded-full glow-primary"
            onClick={onPlay}
          >
            {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
          </Button>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-display font-semibold text-foreground truncate">{song.title}</h3>
        <p className="text-sm text-muted-foreground truncate">{song.artist}</p>
      </div>
    </div>
  );
}
