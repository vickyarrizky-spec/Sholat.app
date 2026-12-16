import { useCallback, useEffect, useState } from "react";
import {
  cleanPetualanganSave,
  EMPTY_PETUALANGAN_SAVE,
  PETUALANGAN_KEY,
  type PetualanganSave,
} from "./sim/petualangan";
import { readProgress, updateProgress } from "@/lib/progress";

export function usePetualangan() {
  const [save, setSave] = useState<PetualanganSave>(() => EMPTY_PETUALANGAN_SAVE);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PETUALANGAN_KEY);
      const parsed = raw ? cleanPetualanganSave(JSON.parse(raw)) : cleanPetualanganSave(null);
      const progressName = readProgress().namaSiswa;
      if (!raw && progressName) {
        parsed.studentName = progressName;
      }
      setSave(parsed);
      setError(false);
    } catch {
      setError(true);
    }
    setReady(true);
  }, []);

  const update = useCallback((nextValue: PetualanganSave | ((prev: PetualanganSave) => PetualanganSave)) => {
    setSave((prev) => {
      const candidate = typeof nextValue === "function" ? nextValue(prev) : nextValue;
      const clean = cleanPetualanganSave(candidate);
      try {
        localStorage.setItem(PETUALANGAN_KEY, JSON.stringify(clean));
        if (clean.studentName && clean.studentName !== readProgress().namaSiswa) {
          updateProgress((p) => ({ ...p, namaSiswa: clean.studentName }));
        }
        setError(false);
      } catch {
        setError(true);
      }
      return clean;
    });
  }, []);

  return { save, update, ready, error };
}
