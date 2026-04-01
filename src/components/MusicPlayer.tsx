import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

const TRACKS = [
  { title: "SECTOR_1_AUDIO", artist: "AI_GEN_ALPHA", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { title: "SECTOR_2_AUDIO", artist: "AI_GEN_BETA", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { title: "SECTOR_3_AUDIO", artist: "AI_GEN_GAMMA", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(e => console.error("Playback failed:", e));
    } else if (audioRef.current) {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleEnded = () => {
    nextTrack();
  };

  return (
    <div className="bg-black jarring-border-alt p-6 w-full max-w-md mx-auto screen-tear">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onEnded={handleEnded}
      />
      
      <div className="flex flex-col items-center mb-6 border-b-4 border-[#00ffff] pb-6">
        <div className="w-full text-center bg-[#ff00ff] text-black font-mono py-2 mb-6 text-xl">
          [AUDIO_STREAM_ACTIVE]
        </div>
        <h3 
          className="text-3xl font-mono text-[#00ffff] glitch-text inline-block text-center"
          data-text={currentTrack.title}
        >
          {currentTrack.title}
        </h3>
        <p className="text-[#ff00ff] text-xl mt-4">AUTHORITY: {currentTrack.artist}</p>
      </div>

      <div className="flex items-center justify-center space-x-8 mb-8">
        <button 
          onClick={prevTrack}
          className="text-[#00ffff] hover:text-[#ff00ff] hover:scale-110 transition-none"
        >
          <SkipBack size={36} />
        </button>
        
        <button 
          onClick={togglePlay}
          className="bg-[#00ffff] text-black hover:bg-[#ff00ff] p-4 border-4 border-black transition-none"
        >
          {isPlaying ? <Pause size={36} /> : <Play size={36} className="ml-1" />}
        </button>
        
        <button 
          onClick={nextTrack}
          className="text-[#00ffff] hover:text-[#ff00ff] hover:scale-110 transition-none"
        >
          <SkipForward size={36} />
        </button>
      </div>

      <div className="flex items-center space-x-4 text-[#ff00ff] bg-[#050505] p-3 border-2 border-[#00ffff]">
        <button onClick={() => setIsMuted(!isMuted)} className="hover:text-[#00ffff]">
          {isMuted || volume === 0 ? <VolumeX size={28} /> : <Volume2 size={28} />}
        </button>
        <input 
          type="range" 
          min="0" 
          max="1" 
          step="0.01" 
          value={isMuted ? 0 : volume}
          onChange={(e) => {
            setVolume(parseFloat(e.target.value));
            setIsMuted(false);
          }}
          className="w-full h-3 bg-black border-2 border-[#ff00ff] appearance-none cursor-pointer accent-[#00ffff]"
        />
      </div>
    </div>
  );
}
