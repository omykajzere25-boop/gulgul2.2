import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Loader2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { SUPPORTED_LANGS, type AppLang } from '../i18n/staticDict';

const TRIGGER_WORD: Record<AppLang, string> = {
  kk: 'Тіл',
  ru: 'Язык',
  en: 'Language',
};

export function LanguageSwitcher() {
  const { lang, setLang, translating, translationError } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const activeMeta = SUPPORTED_LANGS.find((item) => item.code === lang) || SUPPORTED_LANGS[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0" data-no-translate="true">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`tk-btn whitespace-nowrap ${
          open ? 'border-blue-400 bg-white ring-2 ring-blue-200' : ''
        }`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${TRIGGER_WORD[lang]}: ${activeMeta.nativeLabel}`}
        title={translationError || `${TRIGGER_WORD[lang]}: ${activeMeta.nativeLabel}`}
      >
        {translating ? (
          <Loader2 className="w-4 h-4 shrink-0 text-blue-600 animate-spin" />
        ) : (
          <Globe className="w-4 h-4 shrink-0 text-blue-600" />
        )}
        <span className="font-bold">{TRIGGER_WORD[lang]}</span>
        <span className="text-[11px] font-extrabold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded-md leading-none">
          {activeMeta.shortLabel}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 text-slate-500 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={TRIGGER_WORD[lang]}
          className="absolute right-0 mt-2 w-48 rounded-2xl bg-white border border-blue-100 shadow-[0_18px_40px_-14px_rgba(15,27,77,0.3)] p-1.5 z-50"
        >
          {SUPPORTED_LANGS.map((item) => {
            const isSelected = item.code === lang;
            return (
              <button
                key={item.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  setLang(item.code);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white'
                    : 'text-[#0f1b4d] hover:bg-blue-50'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`text-[11px] font-extrabold px-1.5 py-0.5 rounded-md leading-none ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.shortLabel}
                  </span>
                  <span>{item.nativeLabel}</span>
                </span>
                {isSelected && <Check className="w-4 h-4 shrink-0" />}
              </button>
            );
          })}

          {translationError && (
            <div className="mt-1 px-2.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-800 leading-snug">
              {translationError}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
