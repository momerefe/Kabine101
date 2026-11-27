// Shared interface words (language switcher and helpers).
// Keys are the exact Turkish source text; values are the English translation.
export const common: Record<string, string> = {
  Dil: 'Language',
  // Prefix of joined publish problems from the API (see i18n/index.ts).
  Yayımlanamadı: "Couldn't publish:",
  Türkçe: 'Turkish',
  İngilizce: 'English',
  'Arayüz dili': 'Interface language',
  'Dil tercihin bu hesapta saklanır ve diğer cihazlarda da kullanılır.':
    'Your language preference is saved to this account and used on your other devices too.',
  'Dil tercihi kaydedilemedi. Bağlantını kontrol edip yeniden dene.':
    'Your language preference could not be saved. Check your connection and try again.',
};
