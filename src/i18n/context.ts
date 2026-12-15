import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import { DEFAULT_LANG, type Lang } from './lang.ts';
import { type Messages, messages } from './messages.ts';

export interface LangState {
  lang: Lang;
  t: Messages;
  setLang: (lang: Lang) => void;
}

export function langState(lang: Lang, setLang: (lang: Lang) => void = () => {}): LangState {
  return { lang, t: messages[lang], setLang };
}

export const LangContext = createContext<LangState>(langState(DEFAULT_LANG));

export function useLang(): LangState {
  return useContext(LangContext);
}
