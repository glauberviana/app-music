import React, { useEffect, useState, useRef, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import MainContent from './components/MainContent';
import PlayerControl from './components/PlayerControl';
import FullScreenPlayer from './components/FullScreenPlayer';
import { Song, parseMetadataFromPath } from './types';
import { v4 as uuidv4 } from 'uuid';
import { saveSong, getAllSongs, deleteSong, clearAllSongs } from './services/db';

declare const jsmediatags: any;

const readTags = (file: File): Promise<any> => {
    return new Promise((resolve) => {
        if (typeof jsmediatags === 'undefined') {
            console.warn("jsmediatags library not loaded");
            resolve(null);
            return;
        }

        jsmediatags.read(file, {
            onSuccess: (tag: any) => resolve(tag),
            onError: (error: any) => {
                console.warn("Error reading tags:", error);
                resolve(null);
            }
        });
    });
};

const App: React.FC = () => {
  const [songs, setSongs] = useState<Song[]>([]);
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [currentPath, setCurrentPath] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadLibrary();
  }, []);

  const loadLibrary = async () => {
    try {
      const loadedSongs = await getAllSongs();
      setSongs(loadedSongs);
    } catch (err) {
      console.error("Failed to load library", err);
    }
  };

  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
    setIsSidebarOpen(false);
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setIsLoading(true);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.type.startsWith('audio/')) {
        const pathMeta = parseMetadataFromPath(file);
        
        let title = pathMeta.title; 
        let artist = pathMeta.artist;
        let album = pathMeta.album;
        let folder = pathMeta.folder; 
        let path = pathMeta.path; 
        let coverBlob: Blob | undefined = undefined;

        try {
            const tags = await readTags(file);
            if (tags && tags.tags) {
                if (tags.tags.artist) artist = tags.tags.artist;
                if (tags.tags.album) album = tags.tags.album;
                
                if (tags.tags.picture) {
                    const { data, format } = tags.tags.picture;
                    if (data && format) {
                        const byteArray = new Uint8Array(data);
                        coverBlob = new Blob([byteArray], { type: format });
                    }
                }
            }
        } catch (e) {
            console.warn("Tag reading failed, using path fallback", e);
        }

        const newSong: Song = {
            id: uuidv4(),
            title,
            artist,
            album,
            file,
            cover: coverBlob,
            folder,
            path,
            dateAdded: Date.now()
        };

        await saveSong(newSong);
      }
    }

    await loadLibrary();
    setIsLoading(false);
    
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDelete = async (id: string) => {
    await deleteSong(id);
    if (currentSong?.id === id) {
      setCurrentSong(null);
      setIsPlaying(false);
      setIsFullScreen(false);
    }
    await loadLibrary();
  };

  const handleClearLibrary = async () => {
    if (window.confirm('Tem certeza que deseja apagar TODAS as músicas?')) {
      setSongs([]);
      setCurrentSong(null);
      setIsPlaying(false);
      setIsFullScreen(false);
      setCurrentPath(null);
      try {
        await clearAllSongs();
      } catch (error) {
        console.error("Error clearing library:", error);
      }
      loadLibrary();
    }
    setIsSidebarOpen(false);
  };

  const handlePlay = (song: Song) => {
    if (currentSong?.id === song.id) {
      setIsPlaying(!isPlaying);
    } else {
      setCurrentSong(song);
      setIsPlaying(true);
    }
  };

  const handleNavigate = (path: string | null) => {
      setCurrentPath(path);
      setIsSidebarOpen(false);
  }

  const currentQueue = useMemo(() => {
    if (!currentSong) return songs;
    const folderPath = currentSong.path;
    let queue = songs.filter(s => s.path === folderPath);
    return queue.sort((a, b) => {
        const numA = parseInt(a.title.match(/^(\d+)/)?.[0] || "999999");
        const numB = parseInt(b.title.match(/^(\d+)/)?.[0] || "999999");
        if (numA !== numB) return numA - numB;
        return a.title.localeCompare(b.title, undefined, { numeric: true });
    });
  }, [songs, currentSong]);

  const handleNext = () => {
    if (!currentSong || currentQueue.length === 0) return;
    const currentIndex = currentQueue.findIndex(s => s.id === currentSong.id);
    if (currentIndex >= 0 && currentIndex < currentQueue.length - 1) {
      setCurrentSong(currentQueue[currentIndex + 1]);
      setIsPlaying(true);
    } else {
      setCurrentSong(currentQueue[0]);
      setIsPlaying(true);
    }
  };

  const handlePrev = () => {
    if (!currentSong || currentQueue.length === 0) return;
    const currentIndex = currentQueue.findIndex(s => s.id === currentSong.id);
    if (currentIndex > 0) {
      setCurrentSong(currentQueue[currentIndex - 1]);
      setIsPlaying(true);
    } else {
      setCurrentSong(currentQueue[0]);
      setIsPlaying(true);
    }
  };

  const rootFolders = useMemo(() => {
    const list = Array.from(new Set(songs.map(s => s.folder || "Upload Geral")));
    return list.sort();
  }, [songs]);

  return (
    <div className="flex flex-col h-screen bg-black text-white font-sans relative overflow-hidden">
      <div className="flex flex-1 overflow-hidden relative">
        
        {isSidebarOpen && (
            <div 
                className="fixed inset-0 bg-black/50 z-[55] md:hidden"
                onClick={() => setIsSidebarOpen(false)}
            />
        )}

        <Sidebar 
          rootFolders={rootFolders} 
          currentPath={currentPath} 
          onNavigate={handleNavigate}
          onUploadClick={handleUploadClick}
          onClearLibrary={handleClearLibrary}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        <MainContent 
          songs={songs}
          currentSong={currentSong}
          isPlaying={isPlaying}
          currentPath={currentPath}
          onNavigate={handleNavigate}
          onPlay={handlePlay}
          onDelete={handleDelete}
          onToggleMenu={() => setIsSidebarOpen(!isSidebarOpen)}
        />
      </div>
      
      <PlayerControl 
        currentSong={currentSong}
        isPlaying={isPlaying}
        volume={volume}
        onPlayPause={() => setIsPlaying(!isPlaying)}
        onNext={handleNext}
        onPrev={handlePrev}
        onVolumeChange={setVolume}
        onEnded={handleNext}
        onExpand={() => currentSong && setIsFullScreen(true)}
      />

      {isFullScreen && currentSong && (
        <FullScreenPlayer 
            currentSong={currentSong}
            isPlaying={isPlaying}
            onPlayPause={() => setIsPlaying(!isPlaying)}
            onNext={handleNext}
            onPrev={handlePrev}
            onClose={() => setIsFullScreen(false)}
        />
      )}

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        multiple
        accept="audio/*"
        // @ts-ignore
        webkitdirectory="" 
        directory=""
      />

      {isLoading && (
        <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-[100]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500 mb-4"></div>
          <p className="text-white font-medium">Processando arquivos...</p>
        </div>
      )}
    </div>
  );
};

export default App;