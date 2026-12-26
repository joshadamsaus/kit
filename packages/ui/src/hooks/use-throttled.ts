import { useEffect, useRef, useState } from "react";

/**
 * useThrottle Hook
 * * Returns a value that only updates at most once every `interval` milliseconds.
 * * @param {any} value - The value to throttle
 * @param {number} interval - The wait time in milliseconds
 * @returns {any} - The throttled value
 */
export function useThrottled(value: string, interval = 500) {
  const [throttledValue, setThrottledValue] = useState(value);
  // Set in the effect, not here: Next.js can't prerender a component that reads the clock.
  const lastUpdated = useRef(0);

  useEffect(() => {
    const now = Date.now();
    const timeSinceLastUpdate = now - lastUpdated.current;

    if (timeSinceLastUpdate >= interval) {
      // If enough time has passed since the last update, update immediately (Leading Edge)
      setThrottledValue(value);
      lastUpdated.current = now;
    } else {
      // Otherwise, schedule an update for the end of the current interval (Trailing Edge)
      const timerId = setTimeout(() => {
        setThrottledValue(value);
        lastUpdated.current = Date.now();
      }, interval - timeSinceLastUpdate);

      // Cleanup the timer if the value changes again before the timer fires
      return () => clearTimeout(timerId);
    }
    return () => {};
  }, [value, interval]);

  return throttledValue;
}
