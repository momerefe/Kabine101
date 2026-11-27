import { useState } from 'react';
import { setLanguage, t, useLanguage, type Language } from './i18n';

/** Compact switch shown next to the theme toggle on every screen. */
export function LanguageToggle() {
  const language = useLanguage();
  const next: Language = language === 'tr' ? 'en' : 'tr';
  return (
    <button
      className="theme-toggle language-toggle"
      type="button"
      lang={next}
      aria-label={next === 'en' ? 'Switch to English' : 'Türkçeye geç'}
      title={next === 'en' ? 'Switch to English' : 'Türkçeye geç'}
      onClick={() => void setLanguage(next)}
    >
      {/* Plain text: the theme toggle hides its <span> label on phones. */}
      {next === 'en' ? 'EN' : 'TR'}
    </button>
  );
}

/** Account setting: a labelled choice that also reports save failures. */
export function LanguageSetting() {
  const language = useLanguage();
  const [failed, setFailed] = useState(false);
  return (
    <fieldset className="language-setting">
      <legend>{t('Arayüz dili')}</legend>
      <div className="language-options">
        {(['tr', 'en'] as const).map((value) => (
          <label key={value} lang={value}>
            <input
              type="radio"
              name="interface-language"
              value={value}
              checked={language === value}
              onChange={async () =>
                setFailed(!(await setLanguage(value, true)))
              }
            />
            {value === 'tr' ? 'Türkçe' : 'English'}
          </label>
        ))}
      </div>
      <p>
        {t(
          'Dil tercihin bu hesapta saklanır ve diğer cihazlarda da kullanılır.',
        )}
      </p>
      {failed && (
        <p className="form-error" role="alert">
          {t(
            'Dil tercihi kaydedilemedi. Bağlantını kontrol edip yeniden dene.',
          )}
        </p>
      )}
    </fieldset>
  );
}
