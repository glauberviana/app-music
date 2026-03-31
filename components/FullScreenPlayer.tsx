import React, { useEffect, useState } from 'react';
import { Song } from '../types';
import { Play, Pause, SkipBack, SkipForward, ChevronDown, Shuffle, Repeat } from 'lucide-react';

interface FullScreenPlayerProps {
  currentSong: Song;
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
}

const FullScreenPlayer: React.FC<FullScreenPlayerProps> = ({
  currentSong,
  isPlaying,
  onPlayPause,
  onNext,
  onPrev,
  onClose
}) => {
  const [coverUrl, setCoverUrl] = useState<string>('');

  useEffect(() => {
    if (currentSong.cover) {
        const url = URL.createObjectURL(currentSong.cover);
        setCoverUrl(url);
        return () => URL.revokeObjectURL(url);
    } else {
        setCoverUrl('');
    }
  }, [currentSong]);

  return (
    <div className="fixed inset-0 z-[60] bg-zinc-900 flex flex-col animate-slide-up">
      {/* Dynamic Background Blur */}
      <div className="absolute inset-0 overflow-hidden z-0 pointer-events-none">
         {coverUrl && (
             <div 
                className="absolute inset-0 bg-cover bg-center blur-3xl opacity-40 scale-110" 
                style={{ backgroundImage: `url(${coverUrl})` }}
             />
         )}
         <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/50 to-transparent" />
      </div>

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between p-6">
        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-white">
            <ChevronDown size={28} />
        </button>
        <div className="text-xs uppercase tracking-widest text-zinc-400">Tocando Agora</div>
        <div className="w-10"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-8 text-center">
        {/* Large Cover Art */}
        <div className="w-full max-w-sm aspect-square bg-zinc-800 rounded-lg shadow-2xl mb-12 flex items-center justify-center overflow-hidden relative group">
            {coverUrl ? (
                <img src={coverUrl} alt={currentSong.title} className="w-full h-full object-cover" />
            ) : (
                <div className="flex flex-col items-center text-zinc-600">
                    <span className="text-8xl">🎵</span>
                </div>
            )}
        </div>

        {/* Metadata */}
        <div className="mb-8 w-full max-w-lg">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 truncate">{currentSong.title}</h1>
            <h2 className="text-xl text-zinc-300 mb-1 truncate">{currentSong.artist}</h2>
            <h3 className="text-sm text-zinc-500 uppercase tracking-wide truncate">{currentSong.album}</h3>
        </div>

        {/* Big Controls */}
        <div className="flex items-center gap-10">
            <button className="text-zinc-400 hover:text-white transition-colors">
                <Shuffle size={24} />
            </button>

            <div className="flex items-center gap-8">
                <button onClick={onPrev} className="text-white hover:text-green-400 transition-colors">
                    <SkipBack size={40} fill="currentColor" />
                </button>
                <button 
                    onClick={onPlayPause}
                    className="w-20 h-20 bg-white rounded-full flex items-center justify-center hover:scale-105 transition-transform shadow-lg text-black"
                >
                    {isPlaying ? <Pause size={36} fill="black" /> : <Play size={36} fill="black" className="ml-2" />}
                </button>
                <button onClick={onNext} className="text-white hover:text-green-400 transition-colors">
                    <SkipForward size={40} fill="currentColor" />
                </button>
            </div>

             <button className="text-zinc-400 hover:text-white transition-colors">
                <Repeat size={24} />
            </button>
        </div>
      </div>
    </div>
  );
};

export default FullScreenPlayer;