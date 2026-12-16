import { useEffect } from 'react';

// Use the visitor's local date after hydration, even on statically built pages.
export function isHolidaySeason(date) {
  return date.getMonth() === 11 || (date.getMonth() === 0 && date.getDate() <= 5);
}

export function useHolidayTheme() {
  useEffect(() => {
    let timer;
    function update() {
      const now = new Date();
      document.documentElement.classList.toggle('holiday-season', isHolidaySeason(now));
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = window.setTimeout(update, midnight - now);
    }
    update();
    return () => {
      window.clearTimeout(timer);
      document.documentElement.classList.remove('holiday-season');
    };
  }, []);
}
