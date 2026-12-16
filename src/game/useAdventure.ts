import { useCallback, useEffect, useState } from "react";
import { cleanSave, EMPTY_ADVENTURE, type AdventureSave } from "./sim/adventure";
const KEY = "salat3d-adventure-v1";
export function useAdventure() {
  const [save, setSave] = useState<AdventureSave>(EMPTY_ADVENTURE);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    const sync = () => { try { setSave(cleanSave(JSON.parse(localStorage.getItem(KEY) || "null"))); } catch { setStorageError(true); } };
    sync(); setReady(true);
    window.addEventListener("salat3d-adventure", sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener("salat3d-adventure", sync); window.removeEventListener("storage", sync); };
  }, []);
  const update = useCallback((next: AdventureSave) => {
    const clean = cleanSave(next); setSave(clean);
    try { localStorage.setItem(KEY, JSON.stringify(clean)); window.dispatchEvent(new Event("salat3d-adventure")); setStorageError(false); } catch { setStorageError(true); }
  }, []);
  return { save, update, ready, storageError };
}