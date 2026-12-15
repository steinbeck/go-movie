import { useEffect, useState } from 'preact/hooks';
import { parseHash, type Route } from './router.ts';

let navigations = 0;

/** true if the browser history holds a view of this app that "Back" can return to */
export function hasInAppHistory(): boolean {
  return navigations > 0;
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => {
      navigations += 1;
      setRoute(parseHash(window.location.hash));
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
