export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  file: Blob; // Reverted to Blob for local IndexedDB storage
  cover?: Blob; // Reverted to Blob
  folder: string; 
  path: string; 
  dateAdded: number;
}

export interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  queue: Song[];
  volume: number;
  progress: number;
  duration: number;
}

// Helper to extract metadata from file paths
export const parseMetadataFromPath = (file: File): { artist: string; album: string; title: string; folder: string; path: string } => {
  const fullPath = file.webkitRelativePath || file.name;
  const pathParts = fullPath.split('/');
  
  let path = "Upload Geral";
  if (pathParts.length > 1) {
    path = pathParts.slice(0, -1).join('/');
  }

  let folder = "Upload Geral";
  if (pathParts.length > 1) {
    folder = pathParts[0];
  }

  let artist = 'Desconhecido';
  let album = 'Single';
  let title = file.name.replace(/\.[^/.]+$/, ""); 

  if (pathParts.length >= 3) {
    artist = pathParts[pathParts.length - 3];
    album = pathParts[pathParts.length - 2];
    title = pathParts[pathParts.length - 1].replace(/\.[^/.]+$/, "");
  } else if (pathParts.length === 2) {
    artist = pathParts[0];
    title = pathParts[1].replace(/\.[^/.]+$/, "");
  }

  return { artist, album, title, folder, path };
};