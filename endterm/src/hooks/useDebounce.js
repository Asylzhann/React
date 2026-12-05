import { useState, useEffect } from "react";

// Returns `value`, but only after it has stopped changing for `delay` milliseconds.
export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // a new value cancels the waiting timer
  }, [value, delay]);
  return debounced;
}
