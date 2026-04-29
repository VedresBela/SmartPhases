import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Scroll to top of the window
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.documentElement.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.body.scrollTo({ top: 0, left: 0, behavior: "instant" });
    
    // Also scroll any custom scrollable containers if needed
    requestAnimationFrame(() => {
      const scrollableContainers = document.querySelectorAll('.custom-scrollbar, .overflow-y-auto');
      scrollableContainers.forEach(container => {
        container.scrollTop = 0;
      });
      window.scrollTo(0, 0);
    });
  }, [pathname]);

  return null;
}
