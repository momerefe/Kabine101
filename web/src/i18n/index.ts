import { useSyncExternalStore } from 'react';
import { api } from '../api/client';
import { adminTools } from './en/admin-tools';
import { auth } from './en/auth';
import { common } from './en/common';
import { management } from './en/management';
import { server } from './en/server';
import { student } from './en/student';

// Turkish is the source language: the Turkish text itself is the lookup key,
// so an untranslated string still shows correctly in Turkish.
export type Language = 'tr' | 'en';
const english: Record<string, string> = {
  ...server,
  ...common,
  ...auth,
  ...management,
  ...adminTools,
  ...student,
};
const storageKey = 'kocbenefits.language';
const eventName = 'kocbenefits:language';

function saved(): Language {
  try {
    return localStorage.getItem(storageKey) === 'en' ? 'en' : 'tr';
  } catch {
    return 'tr';
  }
}
let current: Language = saved();
document.documentElement.lang = current;

// The API joins several publish problems into one message:
// "Yayımlanamadı: <issue>; <issue>". Each issue is translated on its own.
const publishPrefix = 'Yayımlanamadı: ';
function joinedPublishIssues(text: string) {
  if (!text.startsWith(publishPrefix)) return undefined;
  const issues = text.slice(publishPrefix.length).split('; ');
  if (issues.some((issue) => english[issue] === undefined)) return undefined;
  return `${english['Yayımlanamadı']} ${issues.map((issue) => english[issue]).join('; ')}`;
}

const missing = new Set<string>();
/** Translates Turkish source text; `{name}` placeholders are filled from vars. */
export function t(text: string, vars?: Record<string, string | number>) {
  let out = text;
  if (current === 'en') {
    const hit = english[text] ?? joinedPublishIssues(text);
    if (hit === undefined) {
      if (import.meta.env.DEV && text.trim() && !missing.has(text)) {
        missing.add(text);
        (window as { __missingTranslations?: string[] }).__missingTranslations =
          [...missing];
      }
    } else out = hit;
  }
  return fill(out, vars);
}
function fill(text: string, vars?: Record<string, string | number>) {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  );
}
/**
 * Like t(), for a Turkish word whose English depends on where it is used.
 * The dictionary key is "context::text"; Turkish output is the text itself.
 */
export function tc(
  context: string,
  text: string,
  vars?: Record<string, string | number>,
) {
  const key = `${context}::${text}`;
  return current === 'en' && english[key] !== undefined
    ? fill(english[key], vars)
    : t(text, vars);
}
/** BCP 47 locale for Intl date and number formatting. */
export function locale() {
  return current === 'en' ? 'en-GB' : 'tr-TR';
}
export function getLanguage() {
  return current;
}

function apply(next: Language) {
  if (next === current) return;
  current = next;
  document.documentElement.lang = next;
  try {
    localStorage.setItem(storageKey, next);
  } catch {
    // The choice still applies to this page when storage is unavailable.
  }
  window.dispatchEvent(new Event(eventName));
}

// A signed-in account carries its own preference so it follows the user.
let account: { id: string; csrf: string } | null = null;
let adoptedFor: string | null = null;
// A choice made while signed out is the newest preference and wins at the next
// sign-in, even after the browser was closed in between.
const pendingKey = 'kocbenefits.language.pending';
function choiceSignedOut(value?: boolean) {
  try {
    if (value === undefined) return localStorage.getItem(pendingKey) === '1';
    if (value) localStorage.setItem(pendingKey, '1');
    else localStorage.removeItem(pendingKey);
  } catch {
    // Without storage the account preference simply applies at sign-in.
  }
  return false;
}

async function persist(next: Language, csrf: string) {
  const { error } = await api.POST('/api/auth/language', {
    credentials: 'same-origin',
    params: { header: { 'X-CSRF-Token': csrf } },
    body: { language: next },
  });
  return !error;
}
export function syncAccountLanguage(
  user: { id: string; language: Language } | null | undefined,
  csrf: string | undefined,
) {
  account = user && csrf ? { id: user.id, csrf } : null;
  if (!user || !csrf) {
    adoptedFor = null;
    return;
  }
  if (adoptedFor === user.id) return;
  adoptedFor = user.id;
  if (choiceSignedOut()) {
    choiceSignedOut(false);
    if (user.language !== current) void persist(current, csrf);
  } else apply(user.language);
}
/**
 * Applies a language. Signed in, the account is updated too; with `confirm`,
 * the switch waits for the save and is skipped when saving fails.
 */
export async function setLanguage(next: Language, confirm = false) {
  if (!account) {
    choiceSignedOut(true);
    apply(next);
    return true;
  }
  if (!confirm) {
    apply(next);
    return persist(next, account.csrf);
  }
  const ok = await persist(next, account.csrf);
  if (ok) apply(next);
  return ok;
}

function subscribe(onChange: () => void) {
  const storage = (event: StorageEvent) => {
    if (event.key === storageKey || event.key === null) apply(saved());
  };
  window.addEventListener(eventName, onChange);
  window.addEventListener('storage', storage);
  return () => {
    window.removeEventListener(eventName, onChange);
    window.removeEventListener('storage', storage);
  };
}
export function useLanguage() {
  return useSyncExternalStore(subscribe, getLanguage);
}
