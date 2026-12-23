import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { domTranslator, type TranslationStatus } from './domTranslator';
import { SUPPORTED_LANGS, type AppLang } from './staticDict';

const LANG_STORAGE_KEY = 'informatika-app-lang-v1';

function loadInitialLang(): AppLang {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'kk' || saved === 'ru' || saved === 'en') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'kk';
}

interface LanguageContextValue {
  lang: AppLang;
  setLang: (next: AppLang) => void;
  translating: boolean;
  translationError: string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'kk',
  setLang: () => undefined,
  translating: false,
  translationError: '',
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLang>(() => loadInitialLang());
  const [status, setStatus] = useState<TranslationStatus>({
    translating: false,
    pendingCount: 0,
    error: '',
  });

  useEffect(() => {
    domTranslator.setStatusListener(setStatus);
    domTranslator.start(lang);
    return () => {
      domTranslator.setStatusListener(null);
      domTranslator.stop();
    };
    // Run once on mount; language switches go through setLang
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLang = useCallback((next: AppLang) => {
    if (!SUPPORTED_LANGS.some((item) => item.code === next)) return;
    setLangState(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
    domTranslator.setLanguage(next);
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      translating: status.translating,
      translationError: status.error,
    }),
    [lang, setLang, status.translating, status.error]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
