import { useCallback, useState } from 'react';
import { CodeLanguage } from '../utils/codeLanguages';
import { parsePreference, Preferences, serializePreference } from '../utils/preferences';

const KEY = 'palindrome-preferences';
function readPreferences(): Preferences {
  try { return parsePreference(localStorage.getItem(KEY)); } catch { return parsePreference(null); }
}

export function usePreferences() {
  const [preferences, setPreferences] = useState(readPreferences);
  const update = useCallback((next: Partial<Preferences>) => {
    setPreferences(current => {
      const value = { ...current, ...next };
      try { localStorage.setItem(KEY, serializePreference(value)); } catch { /* storage is optional */ }
      return value;
    });
  }, []);
  return { preferences, setSpeed: (speed: number) => update({ speed }), setLanguage: (language: CodeLanguage) => update({ language }) };
}
