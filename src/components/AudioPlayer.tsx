import { useRef, useState, useEffect } from "react";
import { Play, Pause, SkipBack, SkipForward, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

interface Song {
  id: string;
  title: string;
  artist: string;
  cover_url: string | null;
  audio_url: string;
}

interface AudioPlayerProps {
  song: Song | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
}

export default function AudioPlayer({ song, isPlaying, onTogglePlay, onNext, onPrev }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(80);

  useEffect(() => {
    if (!audioRef.current || !song) return;
    if (isPlaying) audioRef.current.play().catch(() => {});
    else audioRef.current.pause();
  }, [isPlaying, song]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume / 100;
  }, [volume]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  if (!song) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 glass border-t border-border z-50">
      <audio
        ref={audioRef}
        src={song.audio_url}
        onTimeUpdate={() => setProgress(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onEnded={onNext}
      />
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        {/* Song info */}
        <div className="flex items-center gap-3 min-w-0 w-56">
          <div className="w-12 h-12 rounded-md bg-secondary overflow-hidden flex-shrink-0">
            {song.cover_url ? (
              <img src={song.cover_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className={`w-6 h-6 rounded-full border border-primary ${isPlaying ? "animate-spin-slow" : ""}`} />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-display font-semibold truncate">{song.title}</p>
            <p className="text-xs text-muted-foreground truncate">{song.artist}</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex-1 flex flex-col items-center gap-1">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="w-8 h-8" onClick={onPrev}>
              <SkipBack className="w-4 h-4" />
            </Button>
            <Button size="icon" className="w-10 h-10 rounded-full glow-primary" onClick={onTogglePlay}>
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </Button>
            <Button variant="ghost" size="icon" className="w-8 h-8" onClick={onNext}>
              <SkipForward className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex items-center gap-2 w-full max-w-md">
            <span className="text-xs text-muted-foreground w-10 text-right">{formatTime(progress)}</span>
            <Slider
              value={[progress]}
              max={duration || 1}
              step={0.1}
              onValueChange={([v]) => { if (audioRef.current) audioRef.current.currentTime = v; }}
              className="flex-1"
            />
            <span className="text-xs text-muted-foreground w-10">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Volume */}
        <div className="hidden md:flex items-center gap-2 w-36">
          <Volume2 className="w-4 h-4 text-muted-foreground" />
          <Slider value={[volume]} max={100} step={1} onValueChange={([v]) => setVolume(v)} />
        </div>
      </div>
    </div>
  );
}
