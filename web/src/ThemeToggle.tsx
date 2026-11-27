import { useSyncExternalStore } from 'react';
import { Symbol } from './Symbol';
import { t } from './i18n';

type Theme = 'light' | 'dark';
const storageKey = 'kocbenefits.theme';
const eventName = 'kocbenefits:theme';
let themeTransition: ViewTransition | undefined;
let requestedTheme: Theme;

function savedTheme(): Theme {
  try {
    return localStorage.getItem(storageKey) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function applyTheme(theme: Theme, animate = false) {
  const root = document.documentElement;
  requestedTheme = theme;
  const commit = () => {
    root.dataset.theme = requestedTheme;
    window.dispatchEvent(new Event(eventName));
  };
  // Finish a running reveal before applying a newer preference.
  if (themeTransition) {
    themeTransition.skipTransition();
    commit();
    return;
  }
  if (
    !animate ||
    matchMedia('(prefers-reduced-motion: reduce)').matches ||
    typeof document.startViewTransition !== 'function'
  ) {
    commit();
    return;
  }
  root.classList.add('theme-transition');
  // Reveal two fully legible snapshots; never interpolate text against its background.
  themeTransition = document.startViewTransition(commit);
  // Skipping during rapid toggles rejects ready, while the theme still commits.
  void themeTransition.ready.catch(() => {});
  void themeTransition.finished
    .catch(() => {})
    .finally(() => {
      root.classList.remove('theme-transition');
      themeTransition = undefined;
    });
}

// Apply before React paints the first screen; storage failure never blocks login.
applyTheme(savedTheme());

function subscribe(onChange: () => void) {
  const storage = (event: StorageEvent) => {
    if (event.key === storageKey || event.key === null) {
      applyTheme(savedTheme(), true);
    }
  };
  window.addEventListener(eventName, onChange);
  window.addEventListener('storage', storage);
  return () => {
    window.removeEventListener(eventName, onChange);
    window.removeEventListener('storage', storage);
  };
}

function chooseTheme(next: Theme) {
  try {
    localStorage.setItem(storageKey, next);
  } catch {
    // The preference still works for this page when storage is unavailable.
  }
  applyTheme(next, true);
}
function useDark() {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme === 'dark',
  );
}

export function ThemeToggle() {
  const dark = useDark();
  function toggle() {
    chooseTheme(requestedTheme === 'dark' ? 'light' : 'dark');
  }
  return (
    <button
      className="theme-toggle"
      type="button"
      aria-label={t('Karanlık tema')}
      aria-pressed={dark}
      title={dark ? t('Aydınlık temaya geç') : t('Karanlık temaya geç')}
      onClick={toggle}
    >
      <Symbol name={dark ? 'sun' : 'moon'} />
      <span>{dark ? t('Aydınlık') : t('Karanlık')}</span>
    </button>
  );
}

/** Labelled light/dark choice for settings pages; saved on this device. */
export function ThemeSetting() {
  const dark = useDark();
  return (
    <fieldset className="language-setting">
      <legend>{t('Tema')}</legend>
      <div className="language-options">
        {(['light', 'dark'] as const).map((value) => (
          <label key={value}>
            <input
              type="radio"
              name="interface-theme"
              value={value}
              checked={dark === (value === 'dark')}
              onChange={() => chooseTheme(value)}
            />
            {value === 'dark' ? t('Karanlık') : t('Aydınlık')}
          </label>
        ))}
      </div>
      <p>{t('Tema tercihin bu cihazda saklanır.')}</p>
    </fieldset>
  );
}
