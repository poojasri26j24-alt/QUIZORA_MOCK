import { useCallback, useEffect, useState } from 'react';

export function useQuizTimer(isRunning: boolean) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [isRunning]);

  const resetTimer = useCallback(() => {
    setElapsedSeconds(0);
  }, []);

  return { elapsedSeconds, resetTimer };
}
