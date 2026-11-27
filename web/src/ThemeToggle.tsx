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

export function ThemeToggle() {
  const dark = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme === 'dark',
  );
  function toggle() {
    const next = requestedTheme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(storageKey, next);
    } catch {
      // The preference still works for this page when storage is unavailable.
    }
    applyTheme(next, true);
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
