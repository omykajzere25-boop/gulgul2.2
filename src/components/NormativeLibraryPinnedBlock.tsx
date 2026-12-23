import { useMemo, useState } from 'react';
import {
  BookOpen,
  BookOpenCheck,
  Download,
  ExternalLink,
  FileText,
  Scale,
  Search,
} from 'lucide-react';
import {
  ALTYNSARIN_2026_BOOKS,
  NORMATIVE_LEGAL_DOCS,
  NORMATIVE_UI_TEXT,
  type MethodicalBookDoc,
  type NormativeLegalDoc,
} from '../data/libraryNormativeData';
import { useLanguage } from '../i18n/LanguageContext';
import { SpeakButton } from './AudioTheoryPlayer';
import { PdfBookReader } from './PdfBookReader';

type NormativeMode = 'legal' | 'guides';

interface NormativeLibraryPinnedBlockProps {
  searchQuery?: string;
  onResetSearch?: () => void;
}

function matchesQuery(textParts: Array<string | undefined>, q: string): boolean {
  if (!q) return true;
  const hay = textParts.filter(Boolean).join(' ').toLowerCase();
  return hay.includes(q);
}

export function NormativeLibraryPinnedBlock({
  searchQuery = '',
  onResetSearch,
}: NormativeLibraryPinnedBlockProps) {
  const { lang } = useLanguage();
  const ui = NORMATIVE_UI_TEXT[lang];

  const [mode, setMode] = useState<NormativeMode>('guides');
  const [selectedBookId, setSelectedBookId] = useState<'1-4' | '5-9' | '10-11'>('1-4');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const activeBook = useMemo(
    () =>
      ALTYNSARIN_2026_BOOKS.find((b) => b.id === selectedBookId) ??
      ALTYNSARIN_2026_BOOKS[0],
    [selectedBookId]
  );

  const filteredLegalDocs = useMemo(() => {
    if (!normalizedQuery) return NORMATIVE_LEGAL_DOCS;
    return NORMATIVE_LEGAL_DOCS.filter((doc: NormativeLegalDoc) =>
      matchesQuery(
        [
          doc.actNumber,
          doc.regNumber,
          doc.title.kk,
          doc.title.ru,
          doc.title.en,
          doc.summary.kk,
          doc.summary.ru,
          doc.summary.en,
          doc.docType[lang],
          ...doc.keyProvisions[lang],
          doc.relatedCourses[lang],
        ],
        normalizedQuery
      )
    );
  }, [lang, normalizedQuery]);

  const filteredBooks = useMemo(() => {
    if (!normalizedQuery) return ALTYNSARIN_2026_BOOKS;
    return ALTYNSARIN_2026_BOOKS.filter((b: MethodicalBookDoc) =>
      matchesQuery(
        [b.gradesLabel.kk, b.gradesLabel.ru, b.gradesLabel.en, b.bookTitle.kk, b.bookTitle.ru, b.bookTitle.en, b.publisherMeta.kk],
        normalizedQuery
      )
    );
  }, [normalizedQuery]);

  return (
    <section aria-label={ui.pinnedTitle} className="space-y-5">
      {/* Header */}
      <div className="space-y-1.5">
        <div className="text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-blue-700">
          {ui.pinnedKicker}
        </div>
        <h2 className="text-lg sm:text-xl font-extrabold text-[#0f1b4d] leading-snug text-balance">
          {ui.pinnedTitle}
        </h2>
        <p className="text-xs sm:text-sm text-[#526291] leading-relaxed max-w-3xl">
          {ui.pinnedSubtitle}
        </p>
      </div>

      <div className="space-y-5 pt-2 border-t border-blue-100/90">
        {/* Active search notice */}
        {normalizedQuery && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200/80 bg-sky-50/60 px-3.5 py-2 text-xs text-[#0f1b4d]">
            <div className="inline-flex items-center gap-2 min-w-0">
              <Search className="w-3.5 h-3.5 text-blue-700 shrink-0" />
              <span className="font-semibold text-[#526291]">{ui.searchActiveNote}</span>
              <span className="font-bold text-[#0f1b4d] truncate">«{searchQuery.trim()}»</span>
            </div>
            {onResetSearch && (
              <button
                type="button"
                onClick={onResetSearch}
                className="text-blue-700 font-bold hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                {ui.resetFilters}
              </button>
            )}
          </div>
        )}

        {/* Mode Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('guides')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              mode === 'guides'
                ? 'bg-[#0f1b4d] border-[#0f1b4d] text-white'
                : 'bg-white border-blue-200 text-[#0f1b4d] hover:border-blue-300'
            }`}
          >
            <BookOpenCheck className="w-4 h-4 shrink-0" />
            <span>{ui.tabGuides}</span>
            <span className="font-mono tabular-nums opacity-80">(3)</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('legal')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              mode === 'legal'
                ? 'bg-[#0f1b4d] border-[#0f1b4d] text-white'
                : 'bg-white border-blue-200 text-[#0f1b4d] hover:border-blue-300'
            }`}
          >
            <Scale className="w-4 h-4 shrink-0" />
            <span>{ui.tabLegal}</span>
            <span className="font-mono tabular-nums opacity-80">
              ({filteredLegalDocs.length})
            </span>
          </button>
        </div>

        {/* MODE 1: METHODICAL BOOKS READER (Altynsarin 2026 Handbooks) */}
        {mode === 'guides' && (
          <div className="space-y-4">
            {/* Grade Span Book Selector Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {filteredBooks.map((book) => {
                const isActive = book.id === selectedBookId;
                return (
                  <button
                    key={book.id}
                    type="button"
                    onClick={() => setSelectedBookId(book.id)}
                    className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                      isActive
                        ? 'bg-gradient-to-br from-blue-900 to-[#0f1b4d] text-white border-blue-900 shadow-md ring-2 ring-blue-500/30'
                        : 'bg-white border-blue-200/85 text-[#0f1b4d] hover:border-blue-300 hover:bg-sky-50/40 shadow-sm'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${
                            isActive ? 'bg-blue-700/80 text-white' : 'bg-sky-100 text-blue-800'
                          }`}
                        >
                          {book.gradesLabel[lang]}
                        </span>
                        <span
                          className={`text-[11px] font-mono tabular-nums ${
                            isActive ? 'text-blue-200' : 'text-[#526291]'
                          }`}
                        >
                          {book.pagesCount} {ui.pagesUnit}
                        </span>
                      </div>

                      <h3
                        className={`text-xs sm:text-sm font-extrabold leading-snug line-clamp-2 ${
                          isActive ? 'text-white' : 'text-[#0f1b4d]'
                        }`}
                      >
                        {book.bookTitle[lang]}
                      </h3>
                    </div>

                    <div
                      className={`pt-2.5 border-t flex items-center justify-between text-xs font-bold ${
                        isActive ? 'border-blue-700/60 text-blue-200' : 'border-blue-100 text-blue-700'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" />
                        {isActive ? ui.activeBookBadge : ui.selectBookHint.slice(0, 24) + '…'}
                      </span>
                      <span className="font-mono text-[11px] opacity-80">PDF</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Book Page-by-Page Reader */}
            <PdfBookReader key={activeBook.id} book={activeBook} />
          </div>
        )}

        {/* MODE 2: OFFICIAL LEGAL ACTS (adilet.zan.kz) */}
        {mode === 'legal' && (
          <div className="space-y-3">
            {filteredLegalDocs.length === 0 ? (
              <div className="rounded-xl border border-blue-100 bg-white p-5 text-sm text-slate-600 flex flex-wrap items-center justify-between gap-3">
                <span>{ui.noMatches}</span>
                {onResetSearch && (
                  <button
                    type="button"
                    onClick={onResetSearch}
                    className="px-3 py-1.5 rounded-lg border border-blue-200 text-xs font-bold text-blue-700 hover:bg-blue-50 cursor-pointer whitespace-nowrap"
                  >
                    {ui.resetFilters}
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {filteredLegalDocs.map((doc) => {
                  const speechPayload = [
                    doc.title[lang],
                    doc.summary[lang],
                    ...doc.keyProvisions[lang],
                  ].join('. ');

                  return (
                    <article
                      key={doc.id}
                      className="rounded-2xl border border-blue-200/85 bg-white p-5 flex flex-col justify-between gap-4 shadow-sm"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-[11px] font-bold text-blue-700 leading-snug">
                            <span>{doc.docType[lang]}</span>
                            <span className="mx-1.5 text-slate-300">·</span>
                            <span className="font-mono tabular-nums">{doc.actNumber}</span>
                            {doc.regNumber && (
                              <>
                                <span className="mx-1.5 text-slate-300">·</span>
                                <span className="font-mono text-[#526291]">
                                  {doc.regNumber}
                                </span>
                              </>
                            )}
                            <div className="text-[#526291] font-semibold mt-0.5 tabular-nums">
                              {doc.adoptedDate[lang]} · {doc.issuer[lang]}
                            </div>
                          </div>

                          <SpeakButton
                            id={`norm-legal-${doc.id}-${lang}`}
                            label={doc.title[lang]}
                            text={speechPayload}
                            variant="term"
                          />
                        </div>

                        <h3 className="text-sm sm:text-[15px] font-extrabold text-[#0f1b4d] leading-snug text-balance">
                          {doc.title[lang]}
                        </h3>

                        <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                          {doc.summary[lang]}
                        </p>

                        <div className="space-y-1.5 pt-1">
                          <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#526291]">
                            {ui.keyProvisionsHeading}
                          </div>
                          <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 leading-relaxed">
                            {doc.keyProvisions[lang].map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-blue-100 space-y-2.5">
                        <div className="text-[11px] text-[#526291] leading-snug">
                          <span className="font-extrabold text-[#0f1b4d]">{ui.appliesTo} </span>
                          <span>{doc.relatedCourses[lang]}</span>
                        </div>

                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-between w-full px-3.5 py-2 rounded-xl border border-blue-200 bg-sky-50/70 text-xs font-extrabold text-blue-800 hover:bg-blue-100/70 hover:border-blue-300 transition-colors"
                        >
                          <span className="truncate">{ui.openAdilet}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0 ml-2" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

