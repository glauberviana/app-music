import React from 'react';
import { Home, Library, Folder, Upload, Trash2, X } from 'lucide-react';

interface SidebarProps {
  rootFolders: string[];
  currentPath: string | null;
  onNavigate: (path: string | null) => void;
  onUploadClick: () => void;
  onClearLibrary: () => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  rootFolders, 
  currentPath, 
  onNavigate, 
  onUploadClick,
  onClearLibrary,
  isOpen,
  onClose
}) => {
  return (
    <>
      <div 
        className={`
            fixed inset-y-0 left-0 z-[60] w-64 bg-black flex flex-col h-[100dvh] border-r border-zinc-800 transition-transform duration-300 ease-in-out
            md:relative md:translate-x-0 md:h-full md:z-auto
            ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="p-6 flex justify-between items-center">
            <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-green-400 to-emerald-600 bg-clip-text text-transparent mb-1">
                GLAUBER
                </h1>
                <span className="text-xs text-zinc-400 tracking-widest">ATUALIZAÇÕES</span>
            </div>
            {/* Close button for mobile */}
            <button onClick={onClose} className="md:hidden text-zinc-400 hover:text-white">
                <X size={24} />
            </button>
        </div>

        <div className="px-4 mb-4">
            <button 
                onClick={() => onNavigate(null)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-md transition-colors ${currentPath === null ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-white hover:bg-zinc-900'}`}
            >
                <Home size={20} />
                Início
            </button>
            
            <button 
                onClick={onUploadClick}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-green-400 hover:text-green-300 hover:bg-zinc-900 rounded-md transition-colors mt-1"
            >
                <Upload size={20} />
                Upload Músicas
            </button>
        </div>

        <div className="px-6 py-2">
            <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2 flex items-center gap-2">
            <Library size={14} /> Raiz da Biblioteca
            </h2>
        </div>

        <div className="flex-1 overflow-y-auto px-4 custom-scrollbar">
            <div className="space-y-1">
            {rootFolders.length === 0 && (
                <p className="text-zinc-600 text-xs px-2 py-4 italic">Nenhuma pasta encontrada.</p>
            )}
            {rootFolders.map((folder) => {
                const isActive = currentPath === folder || (currentPath && currentPath.startsWith(folder + '/'));
                return (
                    <button
                    key={folder}
                    onClick={() => onNavigate(folder)}
                    className={`w-full flex items-center gap-3 px-4 py-2 text-sm text-left truncate rounded-md transition-colors ${
                        isActive
                        ? 'bg-zinc-800 text-green-500' 
                        : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                    }`}
                    >
                    <Folder size={16} />
                    <span className="truncate">{folder}</span>
                    </button>
                )
            })}
            </div>
        </div>
        
        <div className="p-4 border-t border-zinc-800">
            <button 
                type="button"
                onClick={onClearLibrary}
                className="flex items-center gap-2 text-xs text-zinc-500 hover:text-red-500 transition-colors w-full px-2 py-1"
            >
                <Trash2 size={14} />
                Limpar Tudo
            </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;