import { describe, expect, it } from 'vitest';
import { commandForKey } from './shortcuts.ts';

describe('commandForKey', () => {
  it('ordnet die Tasten zu', () => {
    expect(commandForKey({ key: ' ' })).toBe('toggle');
    expect(commandForKey({ key: 'ArrowRight' })).toBe('next');
    expect(commandForKey({ key: 'ArrowLeft' })).toBe('prev');
    expect(commandForKey({ key: 'Home' })).toBe('start');
    expect(commandForKey({ key: 'End' })).toBe('end');
    expect(commandForKey({ key: '+' })).toBe('faster');
    expect(commandForKey({ key: '-' })).toBe('slower');
    expect(commandForKey({ key: 'L' })).toBe('loop');
    expect(commandForKey({ key: 'm' })).toBe('sound');
    expect(commandForKey({ key: 'x' })).toBeNull();
  });

  it('greift nicht, solange ein Eingabefeld oder Regler den Fokus hat', () => {
    expect(commandForKey({ key: 'ArrowRight', targetTag: 'INPUT' })).toBeNull();
    expect(commandForKey({ key: ' ', targetTag: 'select' })).toBeNull();
    expect(commandForKey({ key: 'm', editable: true })).toBeNull();
  });

  it('greift nicht bei Tastenkürzeln des Systems', () => {
    expect(commandForKey({ key: 'ArrowLeft', meta: true })).toBeNull();
    expect(commandForKey({ key: 'l', ctrl: true })).toBeNull();
  });
});
