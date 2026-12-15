import { useLang } from '../i18n/context.ts';
import { LanguageSwitch } from './LanguageSwitch.tsx';

export function TopBar() {
  const { t } = useLang();
  return (
    <nav class="topbar" aria-label={t.navigation}>
      <a class="brand-small" href="#/">Go-Movie</a>
      <div class="topbar-links">
        <a href="#/all">{t.allGamesTitle}</a>
        <a href="#/about">{t.about}</a>
        <LanguageSwitch />
      </div>
    </nav>
  );
}
