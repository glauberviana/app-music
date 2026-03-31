import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Repeat, Shuffle, ChevronUp, Maximize2 } from 'lucide-react';
import { Song } from '../types';

interface PlayerControlProps {
  currentSong: Song | null;
  isPlaying: boolean;
  volume: number;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onVolumeChange: (vol: number) => void;
  onEnded: () => void;
  onExpand: () => void;
}

const formatTime = (seconds: number) => {
  if (!seconds || isNaN(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const PlayerControl: React.FC<PlayerControlProps> = ({
  currentSong,
  isPlaying,
  volume,
  onPlayPause,
  onNext,
  onPrev,
  onVolumeChange,
  onEnded,
  onExpand
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [coverUrl, setCoverUrl] = useState<string>('');

  // Handle song source changes (Blobs)
  useEffect(() => {
    if (currentSong && audioRef.current) {
        const url = URL.createObjectURL(currentSong.file);
        audioRef.current.src = url;
        audioRef.current.load();
        if (isPlaying) {
            audioRef.current.play().catch(e => console.error("Playback error:", e));
        }
        
        // Setup cover
        let cUrl = '';
        if (currentSong.cover) {
            cUrl = URL.createObjectURL(currentSong.cover);
            setCoverUrl(cUrl);
        } else {
            setCoverUrl('');
        }

        return () => {
            URL.revokeObjectURL(url);
            if (cUrl) URL.revokeObjectURL(cUrl);
        };
    }
  }, [currentSong]); 

  // Handle play/pause toggle
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => {});
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  // Handle volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setProgress(audioRef.current.currentTime);
      setDuration(audioRef.current.duration || 0);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setProgress(time);
    }
  };

  return (
    <div className="h-16 md:h-24 bg-zinc-900 border-t border-zinc-800 flex items-center justify-between px-4 z-50 fixed bottom-0 w-full md:relative">
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onEnded={onEnded}
      />
      
      {/* Current Song Info */}
      <div 
        className="flex items-center flex-1 md:flex-none md:w-1/3 gap-3 md:gap-4 cursor-pointer group"
        onClick={onExpand}
        title="Expandir para tela cheia"
      >
        {currentSong ? (
          <>
             <div className="relative w-10 h-10 md:w-14 md:h-14 bg-zinc-800 rounded shadow flex items-center justify-center text-zinc-500 overflow-hidden flex-shrink-0">
                {coverUrl ? (
                    <img src={coverUrl} alt="Capa" className="w-full h-full object-cover" />
                ) : (
                    <span className="text-xl md:text-2xl">🎵</span>
                )}
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <ChevronUp size={20} className="text-white"/>
                </div>
             </div>
             <div className="overflow-hidden min-w-0">
               <h4 className="text-sm font-semibold text-white truncate group-hover:underline">{currentSong.title}</h4>
               <p className="text-xs text-zinc-400 truncate">{currentSong.artist}</p>
             </div>
          </>
        ) : (
          <div className="text-xs text-zinc-500">Nenhuma música selecionada</div>
        )}
      </div>

      {/* Main Controls - Desktop */}
      <div className="hidden md:flex flex-col items-center w-1/3">
        <div className="flex items-center gap-6 mb-2">
          <button className="text-zinc-400 hover:text-white transition-colors"><Shuffle size={16} /></button>
          <button onClick={onPrev} className="text-zinc-200 hover:text-white transition-colors">
            <SkipBack size={20} fill="currentColor" />
          </button>
          <button 
            onClick={(e) => {
                e.stopPropagation();
                onPlayPause();
            }}
            className="w-8 h-8 flex items-center justify-center bg-white rounded-full hover:scale-105 transition-transform text-black"
          >
            {isPlaying ? <Pause size={20} fill="black" /> : <Play size={20} fill="black" className="ml-1"/>}
          </button>
          <button onClick={onNext} className="text-zinc-200 hover:text-white transition-colors">
            <SkipForward size={20} fill="currentColor" />
          </button>
          <button className="text-zinc-400 hover:text-white transition-colors"><Repeat size={16} /></button>
        </div>
        
        <div className="flex items-center w-full gap-2 text-xs text-zinc-400 font-mono">
          <span>{formatTime(progress)}</span>
          <input
            type="range"
            min="0"
            max={duration || 100}
            value={progress}
            onChange={handleSeek}
            onClick={(e) => e.stopPropagation()}
            className="w-full h-1 bg-zinc-600 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full hover:[&::-webkit-slider-thumb]:bg-green-500"
          />
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Mobile Play Button */}
      <div className="md:hidden flex items-center gap-3">
        <button 
            onClick={(e) => {
                e.stopPropagation();
                onPlayPause();
            }}
            className="w-10 h-10 flex items-center justify-center bg-white rounded-full text-black"
        >
            {isPlaying ? <Pause size={20} fill="black" /> : <Play size={20} fill="black" className="ml-1"/>}
        </button>
      </div>

      {/* Volume - Desktop */}
      <div className="hidden md:flex items-center justify-end w-1/3 gap-2">
        <button onClick={() => onVolumeChange(volume === 0 ? 1 : 0)} className="text-zinc-400 hover:text-white">
          {volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
        <input 
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
          className="w-24 h-1 bg-zinc-600 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full hover:[&::-webkit-slider-thumb]:bg-green-500"
        />
        <button onClick={onExpand} className="ml-2 text-zinc-400 hover:text-white"><Maximize2 size={18} /></button>
      </div>
    </div>
  );
};

export default PlayerControl;