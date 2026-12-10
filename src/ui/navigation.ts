import { hrefFor } from './router.ts';

export function goToGame(id: string): void {
  window.location.hash = hrefFor({ name: 'game', id });
}
