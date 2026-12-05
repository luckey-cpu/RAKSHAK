'use client';

import React, { createContext, useContext, useEffect, useSyncExternalStore } from 'react';
import { Language } from '@/lib/types';
import { translations, getTranslation } from '@/lib/translations';

interface AccessibilitySettings {
  contrast: 'normal' | 'high';
  fontSize: 'normal' | 'large' | 'xlarge';
}

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  accessibility: AccessibilitySettings;
  setContrast: (contrast: 'normal' | 'high') => void;
  setFontSize: (size: 'normal' | 'large' | 'xlarge') => void;
  t: (key: keyof typeof translations['en']) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const DEFAULT_ACCESSIBILITY: AccessibilitySettings = {
  contrast: 'normal',
  fontSize: 'normal'
};

let cachedLangRaw: string | null = null;
let cachedLang: Language = 'en';
let cachedContrastRaw: string | null = null;
let cachedFontRaw: string | null = null;
let cachedAccessibility: AccessibilitySettings = DEFAULT_ACCESSIBILITY;

function subscribePrefs(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener('rakshak-prefs', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('rakshak-prefs', callback);
  };
}

function getLangSnapshot(): Language {
  try {
    const raw = localStorage.getItem('rakshak_lang');
    if (raw !== cachedLangRaw) {
      cachedLangRaw = raw;
      cachedLang = raw && ['en', 'hi', 'hinglish'].includes(raw) ? (raw as Language) : 'en';
    }
    return cachedLang;
  } catch {
    return 'en';
  }
}

function getLangServerSnapshot(): Language {
  return 'en';
}

function getAccessibilitySnapshot(): AccessibilitySettings {
  try {
    const cRaw = localStorage.getItem('rakshak_contrast');
    const fRaw = localStorage.getItem('rakshak_font');
    if (cRaw !== cachedContrastRaw || fRaw !== cachedFontRaw) {
      cachedContrastRaw = cRaw;
      cachedFontRaw = fRaw;
      cachedAccessibility = {
        contrast: cRaw === 'high' ? 'high' : 'normal',
        fontSize: fRaw === 'large' || fRaw === 'xlarge' ? fRaw : 'normal'
      };
    }
    return cachedAccessibility;
  } catch {
    return DEFAULT_ACCESSIBILITY;
  }
}

function getAccessibilityServerSnapshot(): AccessibilitySettings {
  return DEFAULT_ACCESSIBILITY;
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const language = useSyncExternalStore(subscribePrefs, getLangSnapshot, getLangServerSnapshot);
  const accessibility = useSyncExternalStore(
    subscribePrefs,
    getAccessibilitySnapshot,
    getAccessibilityServerSnapshot
  );

  // Sync accessibility classes onto <html> (external DOM system)
  useEffect(() => {
    if (accessibility.contrast === 'high') {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }

    document.documentElement.classList.remove('font-size-large', 'font-size-xlarge');
    if (accessibility.fontSize === 'large') {
      document.documentElement.classList.add('font-size-large');
    } else if (accessibility.fontSize === 'xlarge') {
      document.documentElement.classList.add('font-size-xlarge');
    }
  }, [accessibility]);

  const setLanguage = (lang: Language) => {
    try {
      localStorage.setItem('rakshak_lang', lang);
      window.dispatchEvent(new Event('rakshak-prefs'));
    } catch {}
  };

  const setContrast = (contrast: 'normal' | 'high') => {
    try {
      localStorage.setItem('rakshak_contrast', contrast);
      window.dispatchEvent(new Event('rakshak-prefs'));
    } catch {}
  };

  const setFontSize = (fontSize: 'normal' | 'large' | 'xlarge') => {
    try {
      localStorage.setItem('rakshak_font', fontSize);
      window.dispatchEvent(new Event('rakshak-prefs'));
    } catch {}
  };

  const t = (key: keyof typeof translations['en']): string => {
    const dict = getTranslation(language);
    return dict[key] || translations.en[key] || String(key);
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        accessibility,
        setContrast,
        setFontSize,
        t
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
