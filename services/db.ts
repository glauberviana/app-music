import { Song } from '../types';

const DB_NAME = 'GlauberMusicDB';
const STORE_NAME = 'songs';
const DB_VERSION = 3;

export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = (event) => {
      console.error("IndexedDB error:", event);
      reject("Could not open database");
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      
      let objectStore;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        objectStore = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        objectStore.createIndex('artist', 'artist', { unique: false });
        objectStore.createIndex('dateAdded', 'dateAdded', { unique: false });
      } else {
        const transaction = (event.target as IDBOpenDBRequest).transaction!;
        objectStore = transaction.objectStore(STORE_NAME);
      }

      if (!objectStore.indexNames.contains('folder')) {
          objectStore.createIndex('folder', 'folder', { unique: false });
      }
      if (!objectStore.indexNames.contains('path')) {
          objectStore.createIndex('path', 'path', { unique: false });
      }
    };

    request.onsuccess = (event) => {
      resolve((event.target as IDBOpenDBRequest).result);
    };
  });
};

export const saveSong = async (song: Song): Promise<void> => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(song);

    transaction.oncomplete = () => {
        db.close();
        resolve();
    };
    transaction.onerror = (event) => {
        console.error("Error saving:", event);
        db.close();
        reject("Error saving song");
    };
  });
};

export const getAllSongs = async (): Promise<Song[]> => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      const songs = request.result as Song[];
      db.close(); 
      resolve(songs.sort((a, b) => b.dateAdded - a.dateAdded));
    };
    request.onerror = (event) => {
        console.error("Error fetching:", event);
        db.close();
        reject("Error fetching songs");
    };
  });
};

export const deleteSong = async (id: string): Promise<void> => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);

    transaction.oncomplete = () => {
        db.close();
        resolve();
    };
    transaction.onerror = () => {
        db.close();
        reject("Error deleting song");
    };
  });
};

// RELIABLE WIPE: Uses clear() instead of deleteDatabase
export const clearAllSongs = async (): Promise<void> => {
    const db = await initDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        
        // clear() removes all records from the object store
        const request = store.clear();

        transaction.oncomplete = () => {
            console.log("Database storage cleared successfully");
            db.close();
            resolve();
        };

        transaction.onerror = (event) => {
            console.error("Error clearing database:", event);
            db.close();
            reject("Could not clear database");
        };
    });
};