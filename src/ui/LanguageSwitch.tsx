import { useLang } from '../i18n/context.ts';
import { LANGS, type Lang } from '../i18n/lang.ts';

// Each language is named in itself, so it can be found without understanding the current one
const NAMES: Record<Lang, string> = { en: 'English', de: 'Deutsch' };

export function LanguageSwitch() {
  const { lang, setLang, t } = useLang();
  return (
    <div class="lang-switch" role="group" aria-label={t.language}>
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          class={l === lang ? 'on' : ''}
          aria-pressed={l === lang}
          aria-label={NAMES[l]}
          title={NAMES[l]}
          onClick={() => setLang(l)}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
