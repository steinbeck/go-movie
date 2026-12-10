export type Route =
  | { name: 'home' }
  | { name: 'all' }
  | { name: 'about' }
  | { name: 'collection'; id: string }
  | { name: 'game'; id: string };

export function parseHash(hash: string): Route {
  const [head, ...rest] = hash.replace(/^#\/?/, '').split('/');
  let id: string;
  try {
    id = decodeURIComponent(rest.join('/'));
  } catch {
    return { name: 'home' };
  }
  switch (head) {
    case 'all':
      return { name: 'all' };
    case 'about':
      return { name: 'about' };
    case 'c':
      return id ? { name: 'collection', id } : { name: 'home' };
    case 'g':
      return id ? { name: 'game', id } : { name: 'home' };
    default:
      return { name: 'home' };
  }
}

export function hrefFor(route: Route): string {
  switch (route.name) {
    case 'home':
      return '#/';
    case 'all':
      return '#/all';
    case 'about':
      return '#/about';
    case 'collection':
      return `#/c/${encodeURIComponent(route.id)}`;
    case 'game':
      return `#/g/${encodeURIComponent(route.id)}`;
  }
}
