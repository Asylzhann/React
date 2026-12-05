import { useState, useCallback } from "react";

// Like useState, but the value is also saved in this browser (localStorage). Used for guest preferences.
// All localStorage access of the app is here, never inside a component.
const PREFIX = "pawmatch:";

export function usePersistedState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(PREFIX + key);
      return saved === null ? initial : JSON.parse(saved);
    } catch (error) {
      return initial;
    }
  });

  const update = useCallback(
    (next) => {
      setValue(next);
      try {
        localStorage.setItem(PREFIX + key, JSON.stringify(next));
      } catch (error) {
        // storage is blocked or full: the value still works until the page is closed
      }
    },
    [key]
  );

  return [value, update];
}
