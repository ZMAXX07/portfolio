import { useEffect, useState } from 'react';

export function useLocalTime(timeZone: string): string {
  const format = () =>
    new Intl.DateTimeFormat('en-IN', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());

  const [time, setTime] = useState<string>(() => (typeof window === 'undefined' ? '--:--:--' : format()));

  useEffect(() => {
    const id = window.setInterval(() => setTime(format()), 1000);
    return () => window.clearInterval(id);
  }, [timeZone]);

  return time;
}
