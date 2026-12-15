import { describe, expect, it } from 'vitest';
import { commandForKey } from './shortcuts.ts';

describe('commandForKey', () => {
  it('maps the keys', () => {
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

  it('does nothing while an input field or slider has focus', () => {
    expect(commandForKey({ key: 'ArrowRight', targetTag: 'INPUT' })).toBeNull();
    expect(commandForKey({ key: ' ', targetTag: 'select' })).toBeNull();
    expect(commandForKey({ key: 'm', editable: true })).toBeNull();
  });

  it('does nothing for system shortcuts', () => {
    expect(commandForKey({ key: 'ArrowLeft', meta: true })).toBeNull();
    expect(commandForKey({ key: 'l', ctrl: true })).toBeNull();
  });
});
