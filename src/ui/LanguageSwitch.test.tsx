// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/preact';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LangContext, langState } from '../i18n/context.ts';
import { LanguageSwitch } from './LanguageSwitch.tsx';

afterEach(cleanup);

describe('LanguageSwitch', () => {
  it('marks the current language and switches on click', () => {
    const setLang = vi.fn();
    render(
      <LangContext.Provider value={langState('en', setLang)}>
        <LanguageSwitch />
      </LangContext.Provider>,
    );
    const group = screen.getByRole('group', { name: 'Language' });
    expect(group).toBeTruthy();
    expect(screen.getByRole('button', { name: 'English' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'Deutsch' }).getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(screen.getByRole('button', { name: 'Deutsch' }));
    expect(setLang).toHaveBeenCalledWith('de');
  });
});
