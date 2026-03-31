import React, { useMemo, useState } from 'react';
import { Song } from '../types';
import { Clock3, Play, Trash2, Search, Folder, ChevronRight, ArrowLeft, Menu } from 'lucide-react';

interface MainContentProps {
  songs: Song[];
  currentSong: Song | null;
  isPlaying: boolean;
  currentPath: string | null;
  onNavigate: (path: string | null) => void;
  onPlay: (song: Song) => void;
  onDelete: (id: string) => void;
  onToggleMenu: () => void;
}

const MainContent: React.FC<MainContentProps> = ({
  songs,
  currentSong,
  isPlaying,
  currentPath,
  onNavigate,
  onPlay,
  onDelete,
  onToggleMenu
}) => {
  const [searchTerm, setSearchTerm] = useState("");

  const { visibleSongs, subFolders } = useMemo(() => {
    let relevantSongs = songs;

    if (searchTerm) {
        const lower = searchTerm.toLowerCase();
        const found = relevantSongs.filter(s => 
          s.title.toLowerCase().includes(lower) || 
          s.artist.toLowerCase().includes(lower) || 
          s.album.toLowerCase().includes(lower)
        );
        return { visibleSongs: found, subFolders: [] };
    }

    if (currentPath) {
        relevantSongs = relevantSongs.filter(s => s.path.startsWith(currentPath));
    }

    const subFolderSet = new Set<string>();
    const directSongs: Song[] = [];

    relevantSongs.forEach(song => {
        if (song.path === currentPath) {
            directSongs.push(song);
        } else {
            const relativePath = currentPath 
                ? song.path.substring(currentPath.length + 1) 
                : song.path;
            
            const parts = relativePath.split('/');
            if (parts.length > 0 && parts[0]) {
                subFolderSet.add(parts[0]);
            }
        }
    });

    directSongs.sort((a, b) => {
        const numA = parseInt(a.title.match(/^(\d+)/)?.[0] || "999999");
        const numB = parseInt(b.title.match(/^(\d+)/)?.[0] || "999999");
        if (numA !== numB) return numA - numB;
        return a.title.localeCompare(b.title, undefined, { numeric: true });
    });

    const sortedFolders = Array.from(subFolderSet).sort();

    return { visibleSongs: directSongs, subFolders: sortedFolders };
  }, [songs, currentPath, searchTerm]);

  const greeting = "GLAUBER ATUALIZAÇÕES";

  const breadcrumbs = useMemo(() => {
    if (!currentPath) return [];
    const parts = currentPath.split('/');
    return parts.map((part, index) => ({
        name: part,
        fullPath: parts.slice(0, index + 1).join('/')
    }));
  }, [currentPath]);

  return (
    <div className="flex-1 bg-zinc-950 overflow-y-auto relative custom-scrollbar pb-32 md:pb-24">
      <div className="absolute top-0 left-0 w-full h-80 bg-gradient-to-b from-emerald-900/40 to-zinc-950 pointer-events-none" />

      <div className="relative p-4 md:p-8 z-10">
        
        <div className="flex flex-col gap-4 mb-6">
            <div className="flex justify-between items-center gap-2">
                <div className="flex items-center gap-2 md:gap-4 flex-1">
                    <button 
                        onClick={onToggleMenu}
                        className="w-10 h-10 flex items-center justify-center md:hidden text-zinc-300 hover:text-white"
                    >
                        <Menu size={24} />
                    </button>

                    {currentPath && (
                        <button 
                            onClick={() => {
                                const parts = currentPath.split('/');
                                parts.pop();
                                onNavigate(parts.length > 0 ? parts.join('/') : null);
                            }}
                            className="w-8 h-8 rounded-full bg-black/50 flex items-center justify-center hover:bg-black/80 transition-colors text-white flex-shrink-0"
                            title="Voltar"
                        >
                            <ArrowLeft size={18} />
                        </button>
                    )}

                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                        <input 
                        type="text" 
                        placeholder="Buscar..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 bg-zinc-800 rounded-full text-sm text-white focus:outline-none focus:ring-2 focus:ring-white w-full border border-transparent focus:border-transparent transition-all"
                        />
                    </div>
                </div>
            </div>

            {!searchTerm && (
                <div className="flex items-center gap-2 text-sm text-zinc-400 flex-wrap px-1">
                    <button 
                        onClick={() => onNavigate(null)}
                        className={`hover:text-white transition-colors ${!currentPath ? 'text-white font-bold' : ''}`}
                    >
                        Início
                    </button>
                    {breadcrumbs.map((crumb) => (
                        <React.Fragment key={crumb.fullPath}>
                            <ChevronRight size={14} />
                            <button 
                                onClick={() => onNavigate(crumb.fullPath)}
                                className={`hover:text-white transition-colors ${currentPath === crumb.fullPath ? 'text-white font-bold' : ''}`}
                            >
                                {crumb.name}
                            </button>
                        </React.Fragment>
                    ))}
                </div>
            )}
        </div>

        {!searchTerm && !currentPath && (
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 px-1">{greeting}</h2>
        )}
        
        {searchTerm && (
            <h2 className="text-xl font-bold text-white mb-6 px-1">Resultados para "{searchTerm}"</h2>
        )}

        {!searchTerm && subFolders.length > 0 && (
            <div className="mb-8">
                <h3 className="text-zinc-400 text-sm font-bold uppercase tracking-wider mb-4 px-1">Pastas</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {subFolders.map(folderName => (
                        <div 
                            key={folderName}
                            onClick={() => onNavigate(currentPath ? `${currentPath}/${folderName}` : folderName)}
                            className="bg-zinc-900/50 hover:bg-zinc-800 p-4 rounded-lg cursor-pointer transition-colors group flex flex-col items-center justify-center text-center gap-3 aspect-square border border-transparent hover:border-zinc-700"
                        >
                            <Folder size={48} className="text-yellow-500 fill-yellow-500/20 group-hover:scale-110 transition-transform" />
                            <span className="font-medium text-white line-clamp-2 break-words text-sm md:text-base">{folderName}</span>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {visibleSongs.length > 0 && (
          <div>
            {!searchTerm && (
                <div className="flex items-center gap-4 mb-6 px-1">
                    <button 
                    onClick={() => onPlay(visibleSongs[0])}
                    className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-green-500 flex items-center justify-center hover:scale-105 transition-transform shadow-lg hover:bg-green-400 text-black"
                    >
                    <Play size={24} fill="black" className="ml-1" />
                    </button>
                    <div className="text-zinc-400 text-sm font-medium">
                        {visibleSongs.length} músicas
                    </div>
                </div>
            )}

            <div className="hidden md:grid grid-cols-[auto_1fr_1fr_auto_auto] gap-4 px-4 py-2 border-b border-zinc-800 text-sm text-zinc-400 uppercase tracking-wider sticky top-0 bg-zinc-950 z-20">
                <span className="w-8 text-center">#</span>
                <span>Título</span>
                <span>Artista</span>
                <span className="flex justify-end"><Clock3 size={16} /></span>
                <span className="w-8"></span>
            </div>

            <div className="mt-2 md:mt-4 space-y-1">
                {visibleSongs.map((song, index) => {
                  const isCurrent = currentSong?.id === song.id;
                  return (
                    <div 
                      key={song.id}
                      className={`group grid md:grid-cols-[auto_1fr_1fr_auto_auto] grid-cols-[1fr_auto] gap-4 px-4 py-3 rounded-md hover:bg-white/10 transition-colors items-center cursor-pointer ${isCurrent ? 'bg-white/10' : ''}`}
                      onClick={() => onPlay(song)} 
                      onDoubleClick={() => onPlay(song)}
                    >
                      <div className="hidden md:flex w-8 text-center items-center justify-center">
                        {isCurrent && isPlaying ? (
                            <span className="text-green-500 animate-pulse text-xs">Tocando</span>
                        ) : (
                            <span className="text-zinc-400 group-hover:hidden">{index + 1}</span>
                        )}
                        <button 
                            onClick={(e) => { e.stopPropagation(); onPlay(song); }}
                            className={`hidden group-hover:block ${isCurrent ? 'text-green-500' : 'text-white'}`}
                        >
                            <Play size={16} fill="currentColor" />
                        </button>
                      </div>
                      
                      <div className="flex flex-col min-w-0">
                        <span className={`text-base font-medium truncate ${isCurrent ? 'text-green-500' : 'text-white'}`}>
                            {song.title}
                        </span>
                        <span className="text-sm text-zinc-500 truncate md:hidden">
                            {song.artist}
                        </span>
                      </div>
                      
                      <div className="hidden md:block text-sm text-zinc-400 truncate">
                        {song.artist}
                      </div>
                      
                      <div className="hidden md:block text-sm text-zinc-400 text-right font-mono">
                        --:--
                      </div>

                       <div className="w-8 flex justify-end">
                            <button 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if(window.confirm(`Excluir "${song.title}"?`)) {
                                            onDelete(song.id);
                                        }
                                    }}
                                    className="text-zinc-600 hover:text-red-500 opacity-100 md:opacity-0 group-hover:opacity-100 transition-all p-2"
                                    title="Excluir música"
                                >
                                <Trash2 size={16} />
                            </button>
                       </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {subFolders.length === 0 && visibleSongs.length === 0 && !searchTerm && (
            <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
                <p className="text-lg">Esta pasta está vazia.</p>
                <p className="text-sm">Faça upload de pastas com músicas.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default MainContent;