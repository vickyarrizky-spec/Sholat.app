import { useEffect, useState, useCallback } from "react";
import { cleanRealmSave, REALM_KEY, type RealmSave } from "./sim/realms";
export function useRealms() {
  const [save, setSave] = useState<RealmSave>(() => cleanRealmSave(null));
  const [ready, setReady] = useState(false), [error, setError] = useState(false);
  useEffect(() => { try { setSave(cleanRealmSave(JSON.parse(localStorage.getItem(REALM_KEY) || "null"))); } catch { setError(true); } setReady(true); }, []);
  const update = useCallback((value: RealmSave) => { const next = cleanRealmSave(value); setSave(next); try { localStorage.setItem(REALM_KEY, JSON.stringify(next)); setError(false); } catch { setError(true); } }, []);
  return { save, update, ready, error };
}