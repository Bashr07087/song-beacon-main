import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { LogIn, LogOut, Plus, Music2 } from "lucide-react";
import { toast } from "sonner";
import AuthModal from "@/components/AuthModal";
import UploadModal from "@/components/UploadModal";
import SongCard from "@/components/SongCard";
import AudioPlayer from "@/components/AudioPlayer";
import heroBg from "@/assets/hero-bg.jpg";
import mariamSaba from "@/assets/mariam-saba.jpg";
import type { User } from "@supabase/supabase-js";

interface Song {
  id: string;
  title: string;
  artist: string;
  cover_url: string | null;
  audio_url: string;
}

export default function Index() {
  const [user, setUser] = useState<User | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showUpload, setShowUpload] = useState(false);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    supabase.auth.getSession().then(({ data: { session } }) => setUser(session?.user ?? null));
    return () => subscription.unsubscribe();
  }, []);

  const fetchSongs = useCallback(async () => {
    const { data } = await supabase.from("songs").select("id, title, artist, cover_url, audio_url").order("created_at", { ascending: false });
    if (data) setSongs(data);
  }, []);

  useEffect(() => { fetchSongs(); }, [fetchSongs]);

  const currentSong = currentIndex >= 0 ? songs[currentIndex] : null;

  const playSong = (index: number) => {
    if (currentIndex === index) {
      setIsPlaying(!isPlaying);
    } else {
      setCurrentIndex(index);
      setIsPlaying(true);
    }
  };

  const handleNext = () => {
    if (songs.length === 0) return;
    const next = (currentIndex + 1) % songs.length;
    setCurrentIndex(next);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    if (songs.length === 0) return;
    const prev = currentIndex <= 0 ? songs.length - 1 : currentIndex - 1;
    setCurrentIndex(prev);
    setIsPlaying(true);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <header className="relative h-[50vh] min-h-[360px] overflow-hidden flex items-center">
        <img src={heroBg} alt="" className="absolute inset-0 w-full h-full object-cover opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/30 to-background" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 w-full">
          <div className="flex flex-col items-center mb-6">
            <img src={mariamSaba} alt="Mariam Saba" className="w-20 h-20 rounded-full object-cover border-2 border-primary shadow-lg mb-2" />
            <span className="font-display text-xl font-bold">🎵 Mariam Saba – Official App</span>
          </div>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              {user ? (
                <>
                  <Button variant="outline" size="sm" className="gap-2" onClick={() => setShowUpload(true)}>
                    <Plus className="w-4 h-4" /> Upload
                  </Button>
                  <Button variant="ghost" size="icon" onClick={handleLogout}>
                    <LogOut className="w-4 h-4" />
                  </Button>
                </>
              ) : (
                <Button variant="outline" size="sm" className="gap-2" onClick={() => setShowAuth(true)}>
                  <LogIn className="w-4 h-4" /> Sign In
                </Button>
              )}
            </div>
          </div>
          <h1 className="text-5xl md:text-6xl font-display font-bold">
            <span className="text-gradient">Drop Your Sound</span>
          </h1>
          <p className="mt-3 text-lg text-muted-foreground max-w-lg">
            Upload your tracks, share your music with the world, and discover new vibes.
          </p>
          {!user && (
            <Button className="mt-6 glow-primary" onClick={() => setShowAuth(true)}>
              Get Started
            </Button>
          )}
        </div>
      </header>

      {/* Song Grid */}
      <main className="max-w-7xl mx-auto px-6 py-12 pb-32">
        <h2 className="font-display text-2xl font-bold mb-6">Latest Drops</h2>
        {songs.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <Music2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No tracks yet. Be the first to drop a sound!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {songs.map((song, i) => (
              <SongCard
                key={song.id}
                song={song}
                isPlaying={currentIndex === i && isPlaying}
                onPlay={() => playSong(i)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Player */}
      <AudioPlayer
        song={currentSong}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying(!isPlaying)}
        onNext={handleNext}
        onPrev={handlePrev}
      />

      {/* Modals */}
      <AuthModal open={showAuth} onOpenChange={setShowAuth} />
      {user && (
        <UploadModal
          open={showUpload}
          onOpenChange={setShowUpload}
          onUploaded={fetchSongs}
          userId={user.id}
        />
      )}
    </div>
  );
}
