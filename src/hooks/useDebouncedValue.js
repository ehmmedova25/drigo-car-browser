import { useEffect, useState } from 'react';

// Returns `value`, but only after it has stopped changing for `delayMs`.
export function useDebouncedValue(value, delayMs) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timerId = setTimeout(() => setDebounced(value), delayMs);
    // If `value` changes again before the timer fires, this cleanup
    // cancels the stale timer so only the latest keystroke survives.
    return () => clearTimeout(timerId);
  }, [value, delayMs]);

  return debounced;
}
