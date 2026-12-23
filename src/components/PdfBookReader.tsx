import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Download,
  ExternalLink,
  FileText,
  Home,
  Maximize2,
  Minimize2,
  Square,
  ZoomIn,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { MethodicalBookDoc } from '../data/libraryNormativeData';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

type ViewMode = 'single' | 'double';
type ZoomPreset = 75 | 100 | 125 | 150;

const READER_LABELS = {
  kk: {
    cover: 'Мұқаба',
    prevPage: 'Алдыңғы бет',
    nextPage: 'Келесі бет',
    pageOf: 'бет',
    singlePage: '1 бет',
    doublePage: '2 бет (кітап)',
    zoomLabel: 'Масштаб',
    fullscreen: 'Толық экран',
    exitFullscreen: 'Кішірейту',
    openNewTab: 'Жаңа қойындыда ашу',
    downloadPdf: 'PDF жүктеу',
    loadingDoc: 'Кітап беттері жүктелуде…',
    loadingPage: 'Бет дайындалуда…',
    errorLoad: 'PDF кітабын көрсету мүмкін болмады. Төмендегі сілтеме арқылы ашып көріңіз.',
    hintKeyboard: 'Пернетақта: ← → беттерді парақтау',
    coverCaption: 'Мұқаба беті',
    leftLabel: 'Сол жақ бет',
    rightLabel: 'Оң жақ бет',
    spreadPages: 'Беттер',
  },
  ru: {
    cover: 'Обложка',
    prevPage: 'Назад',
    nextPage: 'Вперёд',
    pageOf: 'стр.',
    singlePage: '1 стр.',
    doublePage: 'Разворот (2 стр.)',
    zoomLabel: 'Масштаб',
    fullscreen: 'На весь экран',
    exitFullscreen: 'Свернуть',
    openNewTab: 'Открыть в новой вкладке',
    downloadPdf: 'Скачать PDF',
    loadingDoc: 'Загрузка страниц книги…',
    loadingPage: 'Подготовка страницы…',
    errorLoad: 'Не удалось отобразить PDF-книгу. Откройте документ по ссылке ниже.',
    hintKeyboard: 'Клавиатура: ← → перелистывание страниц',
    coverCaption: 'Титульная страница',
    leftLabel: 'Левая страница',
    rightLabel: 'Правая страница',
    spreadPages: 'Страницы',
  },
  en: {
    cover: 'Cover',
    prevPage: 'Previous',
    nextPage: 'Next',
    pageOf: 'p.',
    singlePage: '1 page',
    doublePage: '2-page book',
    zoomLabel: 'Zoom',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit fullscreen',
    openNewTab: 'Open in new tab',
    downloadPdf: 'Download PDF',
    loadingDoc: 'Loading book pages…',
    loadingPage: 'Rendering page…',
    errorLoad: 'Unable to render this PDF book inline. Please open it using the link below.',
    hintKeyboard: 'Keyboard: ← → turn pages',
    coverCaption: 'Cover page',
    leftLabel: 'Left page',
    rightLabel: 'Right page',
    spreadPages: 'Pages',
  },
} as const;

const SINGLE_ZOOM_MAX_WIDTH: Record<ZoomPreset, string> = {
  75: 'max-w-md',
  100: 'max-w-xl',
  125: 'max-w-3xl',
  150: 'max-w-5xl',
};

const DOUBLE_ZOOM_MAX_WIDTH: Record<ZoomPreset, string> = {
  75: 'max-w-2xl',
  100: 'max-w-4xl',
  125: 'max-w-6xl',
  150: 'max-w-full',
};

interface PdfPageCanvasProps {
  pdfDoc: pdfjsLib.PDFDocumentProxy | null;
  pageNumber: number;
  loadingLabel: string;
  pageBadgeLabel: string;
}

const PdfPageCanvas: React.FC<PdfPageCanvasProps> = ({
  pdfDoc,
  pageNumber,
  loadingLabel,
  pageBadgeLabel,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rendering, setRendering] = useState(true);
  const [pageError, setPageError] = useState(false);

  useEffect(() => {
    if (!pdfDoc || pageNumber < 1 || pageNumber > pdfDoc.numPages) {
      return;
    }

    let cancelled = false;
    let activeRenderTask: pdfjsLib.RenderTask | null = null;
    setRendering(true);
    setPageError(false);

    const renderPage = async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const renderScale = Math.max(dpr * 1.35, 1.6);
        const viewport = page.getViewport({ scale: renderScale });

        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);

        activeRenderTask = page.render({
          canvasContext: ctx,
          canvas,
          viewport,
        });

        await activeRenderTask.promise;
        if (!cancelled) {
          setRendering(false);
        }
      } catch (err) {
        const errorName =
          err && typeof err === 'object' && 'name' in err
            ? String((err as { name?: unknown }).name)
            : '';
        if (errorName === 'RenderingCancelledException' || cancelled) {
          return;
        }
        setPageError(true);
        setRendering(false);
      }
    };

    void renderPage();

    return () => {
      cancelled = true;
      if (activeRenderTask) {
        try {
          activeRenderTask.cancel();
        } catch {
          // Ignore cancellation cleanup errors
        }
      }
    };
  }, [pdfDoc, pageNumber]);

  return (
    <div className="relative bg-white rounded-xl border border-slate-200/90 shadow-md overflow-hidden">
      {rendering && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/90 px-4 py-12 text-center">
          <div className="w-8 h-8 rounded-full border-2 border-blue-200 border-t-blue-600 animate-spin mb-2" />
          <span className="text-xs font-semibold text-slate-600">{loadingLabel}</span>
        </div>
      )}

      {pageError && (
        <div className="px-4 py-12 text-center text-xs font-semibold text-rose-700 bg-rose-50">
          {pageBadgeLabel} — #{pageNumber}
        </div>
      )}

      <canvas
        ref={canvasRef}
        aria-label={`${pageBadgeLabel} ${pageNumber}`}
        className="w-full h-auto block bg-white"
      />

      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-50/95 border-t border-slate-200/80 text-[11px] font-semibold text-slate-500 tabular-nums">
        <span>{pageBadgeLabel}</span>
        <span>{pageNumber}</span>
      </div>
    </div>
  );
};

interface PdfBookReaderProps {
  book: MethodicalBookDoc;
  className?: string;
}

export const PdfBookReader: React.FC<PdfBookReaderProps> = ({ book, className = '' }) => {
  const { lang } = useLanguage();
  const labels = READER_LABELS[lang];

  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState<number>(book.pagesCount);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageInput, setPageInput] = useState<string>('1');
  const [viewMode, setViewMode] = useState<ViewMode>('double');
  const [zoom, setZoom] = useState<ZoomPreset>(100);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [loadingDoc, setLoadingDoc] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<boolean>(false);

  // Load PDF document whenever pdfUrl changes
  useEffect(() => {
    let cancelled = false;
    const loadingTask = pdfjsLib.getDocument({ url: book.pdfUrl });

    setLoadingDoc(true);
    setLoadError(false);
    setPdfDoc(null);
    setCurrentPage(1);
    setPageInput('1');
    setNumPages(book.pagesCount);

    loadingTask.promise
      .then((doc) => {
        if (cancelled) {
          return;
        }
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setLoadingDoc(false);
      })
      .catch(() => {
        if (cancelled) return;
        setLoadError(true);
        setLoadingDoc(false);
      });

    return () => {
      cancelled = true;
      try {
        void loadingTask.destroy();
      } catch {
        // Ignore task cleanup errors
      }
    };
  }, [book.pdfUrl, book.pagesCount]);

  // Keep page input synchronized with currentPage
  useEffect(() => {
    setPageInput(String(currentPage));
  }, [currentPage]);

  const goToPage = (target: number) => {
    const clamped = Math.max(1, Math.min(numPages, target));
    setCurrentPage(clamped);
  };

  const handlePrev = () => {
    if (currentPage <= 1) return;
    if (viewMode === 'double' && typeof window !== 'undefined' && window.innerWidth >= 768) {
      if (currentPage === 2 || currentPage === 3) {
        goToPage(1);
      } else {
        const leftPage = currentPage % 2 === 0 ? currentPage : currentPage - 1;
        goToPage(Math.max(1, leftPage - 2));
      }
      return;
    }
    goToPage(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage >= numPages) return;
    if (viewMode === 'double' && typeof window !== 'undefined' && window.innerWidth >= 768) {
      if (currentPage === 1) {
        goToPage(Math.min(numPages, 2));
      } else {
        const leftPage = currentPage % 2 === 0 ? currentPage : currentPage - 1;
        goToPage(Math.min(numPages, leftPage + 2));
      }
      return;
    }
    goToPage(currentPage + 1);
  };

  // Keyboard shortcuts (ArrowLeft / ArrowRight + Escape for fullscreen)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        return;
      }

      if (e.key === 'Escape' && isFullscreen) {
        e.preventDefault();
        setIsFullscreen(false);
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handlePageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number.parseInt(pageInput.trim(), 10);
    if (!Number.isNaN(parsed)) {
      goToPage(parsed);
    } else {
      setPageInput(String(currentPage));
    }
  };

  // Compute displayed pages for spread mode
  const isCoverSpread = currentPage === 1 || viewMode === 'single';
  const leftSpreadPage =
    currentPage === 1
      ? 1
      : currentPage % 2 === 0
      ? currentPage
      : currentPage - 1;
  const rightSpreadPage =
    viewMode === 'double' && currentPage > 1 && leftSpreadPage + 1 <= numPages
      ? leftSpreadPage + 1
      : null;

  const pageRangeDisplay =
    viewMode === 'double' && currentPage > 1 && rightSpreadPage !== null
      ? `${leftSpreadPage}–${rightSpreadPage} / ${numPages}`
      : `${currentPage} / ${numPages}`;

  const containerSizeClass =
    isCoverSpread
      ? SINGLE_ZOOM_MAX_WIDTH[zoom]
      : DOUBLE_ZOOM_MAX_WIDTH[zoom];

  const readerBody = (
    <div
      className={`rounded-2xl border border-blue-200/85 bg-white shadow-sm overflow-hidden flex flex-col ${
        isFullscreen ? 'h-full w-full max-w-7xl mx-auto' : ''
      } ${className}`}
    >
      {/* Book Reader Header / Controls */}
      <div className="px-4 py-3 sm:px-5 bg-sky-50/75 border-b border-blue-200/75 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-blue-700">
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>{book.gradesLabel[lang]}</span>
            </div>
            <h4 className="mt-0.5 text-sm sm:text-base font-extrabold text-[#0f1b4d] leading-snug">
              {book.bookTitle[lang]}
            </h4>
            <p className="text-xs text-[#526291]">
              {book.publisherMeta[lang]} ·{' '}
              <span className="tabular-nums font-semibold">
                {numPages} {labels.pageOf}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={book.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-blue-200 text-xs font-bold text-[#0f1b4d] hover:bg-blue-50 hover:border-blue-400 transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5 text-blue-700" />
              {labels.openNewTab}
            </a>

            <a
              href={book.pdfUrl}
              download
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-blue-200 text-xs font-bold text-[#0f1b4d] hover:bg-blue-50 hover:border-blue-400 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-blue-700" />
              {labels.downloadPdf}
            </a>

            <button
              type="button"
              onClick={() => setIsFullscreen((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap shrink-0 ${
                isFullscreen
                  ? 'bg-blue-700 text-white border-blue-700'
                  : 'bg-white text-[#0f1b4d] border-blue-200 hover:bg-blue-50'
              }`}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" />
                  {labels.exitFullscreen}
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5 text-blue-700" />
                  {labels.fullscreen}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Navigation, Page Jump, View Mode, Zoom */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-blue-200/60">
          {/* Page navigation cluster */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => goToPage(1)}
              disabled={currentPage <= 1}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border border-blue-200 bg-white text-[#0f1b4d] hover:bg-blue-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
            >
              <Home className="w-3.5 h-3.5 text-blue-700" />
              {labels.cover}
            </button>

            <button
              type="button"
              onClick={handlePrev}
              disabled={currentPage <= 1}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border border-blue-200 bg-white text-[#0f1b4d] hover:bg-blue-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="w-3.5 h-3.5 text-blue-700" />
              {labels.prevPage}
            </button>

            <form onSubmit={handlePageSubmit} className="inline-flex items-center gap-1.5">
              <input
                type="number"
                min={1}
                max={numPages}
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                onBlur={() => {
                  const parsed = Number.parseInt(pageInput.trim(), 10);
                  if (!Number.isNaN(parsed)) {
                    goToPage(parsed);
                  } else {
                    setPageInput(String(currentPage));
                  }
                }}
                aria-label={labels.spreadPages}
                className="w-14 px-2 py-1 rounded-lg border border-blue-200 bg-white text-center text-xs font-bold text-[#0f1b4d] tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-xs font-bold text-[#526291] tabular-nums whitespace-nowrap">
                / {numPages} {labels.pageOf}
              </span>
            </form>

            <button
              type="button"
              onClick={handleNext}
              disabled={currentPage >= numPages}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border border-blue-200 bg-white text-[#0f1b4d] hover:bg-blue-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
            >
              {labels.nextPage}
              <ChevronRight className="w-3.5 h-3.5 text-blue-700" />
            </button>
          </div>

          {/* Layout toggle (1 page vs 2-page spread) & Zoom presets */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden md:inline-flex items-center rounded-xl bg-white border border-blue-200 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('single')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'single'
                    ? 'bg-blue-700 text-white'
                    : 'text-[#0f1b4d] hover:bg-sky-50'
                }`}
              >
                <Square className="w-3 h-3" />
                {labels.singlePage}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('double')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'double'
                    ? 'bg-blue-700 text-white'
                    : 'text-[#0f1b4d] hover:bg-sky-50'
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" />
                {labels.doublePage}
              </button>
            </div>

            <div className="inline-flex items-center gap-1 rounded-xl bg-white border border-blue-200 px-1.5 py-0.5">
              <ZoomIn className="w-3.5 h-3.5 text-blue-700 ml-1 shrink-0" />
              {([75, 100, 125, 150] as ZoomPreset[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setZoom(preset)}
                  className={`px-2 py-1 rounded-lg text-xs font-bold tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                    zoom === preset
                      ? 'bg-blue-700 text-white'
                      : 'text-[#0f1b4d] hover:bg-sky-50'
                  }`}
                >
                  {preset}%
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Book Paper Viewport */}
      <div
        className={`bg-slate-100/80 p-3 sm:p-5 overflow-auto ${
          isFullscreen ? 'flex-1' : 'min-h-[420px]'
        }`}
      >
        {loadingDoc ? (
          <div className="max-w-xl mx-auto rounded-2xl bg-white border border-slate-200 p-10 text-center shadow-sm">
            <div className="w-10 h-10 rounded-full border-2 border-blue-200 border-t-blue-600 animate-spin mx-auto mb-3" />
            <p className="text-sm font-bold text-[#0f1b4d]">{labels.loadingDoc}</p>
            <p className="text-xs text-[#526291] mt-1">{book.bookTitle[lang]}</p>
          </div>
        ) : loadError || !pdfDoc ? (
          <div className="max-w-lg mx-auto rounded-2xl bg-white border border-rose-200 p-8 text-center shadow-sm space-y-3">
            <FileText className="w-8 h-8 text-rose-600 mx-auto" />
            <p className="text-sm font-bold text-rose-900">{labels.errorLoad}</p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <a
                href={book.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {labels.openNewTab}
              </a>
              <a
                href={book.pdfUrl}
                download
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-[#0f1b4d] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                {labels.downloadPdf}
              </a>
            </div>
          </div>
        ) : (
          <div className={`mx-auto transition-all ${containerSizeClass}`}>
            {viewMode === 'double' && currentPage > 1 ? (
              <>
                {/* Desktop 2-page open book spread */}
                <div className="hidden md:grid md:grid-cols-2 gap-0.5 bg-slate-300/70 p-1.5 rounded-2xl shadow-inner border border-slate-300/80">
                  <PdfPageCanvas
                    pdfDoc={pdfDoc}
                    pageNumber={leftSpreadPage}
                    loadingLabel={labels.loadingPage}
                    pageBadgeLabel={labels.leftLabel}
                  />
                  {rightSpreadPage !== null ? (
                    <PdfPageCanvas
                      pdfDoc={pdfDoc}
                      pageNumber={rightSpreadPage}
                      loadingLabel={labels.loadingPage}
                      pageBadgeLabel={labels.rightLabel}
                    />
                  ) : (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 flex items-center justify-center p-8 text-xs font-semibold text-slate-400">
                      {book.publisherMeta[lang]}
                    </div>
                  )}
                </div>

                {/* Mobile fallback single page view */}
                <div className="md:hidden">
                  <PdfPageCanvas
                    pdfDoc={pdfDoc}
                    pageNumber={currentPage}
                    loadingLabel={labels.loadingPage}
                    pageBadgeLabel={labels.spreadPages}
                  />
                </div>
              </>
            ) : (
              <div className="rounded-2xl bg-slate-200/70 p-1.5 shadow-inner border border-slate-300/80">
                <PdfPageCanvas
                  pdfDoc={pdfDoc}
                  pageNumber={currentPage}
                  loadingLabel={labels.loadingPage}
                  pageBadgeLabel={
                    currentPage === 1 ? labels.coverCaption : labels.spreadPages
                  }
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Book Reader Status & Prev/Next Bar */}
      <div className="px-4 py-2.5 sm:px-5 bg-white border-t border-blue-200/75 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-[#526291] font-medium hidden sm:inline">
          {labels.hintKeyboard}
        </span>

        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentPage <= 1}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-blue-200 bg-white font-bold text-[#0f1b4d] hover:bg-blue-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="w-3.5 h-3.5 text-blue-700" />
            {labels.prevPage}
          </button>

          <span className="px-2.5 py-1 font-extrabold text-[#0f1b4d] tabular-nums whitespace-nowrap">
            {pageRangeDisplay} {labels.pageOf}
          </span>

          <button
            type="button"
            onClick={handleNext}
            disabled={currentPage >= numPages}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-blue-200 bg-white font-bold text-[#0f1b4d] hover:bg-blue-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            {labels.nextPage}
            <ChevronRight className="w-3.5 h-3.5 text-blue-700" />
          </button>
        </div>
      </div>
    </div>
  );

  if (isFullscreen) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={book.bookTitle[lang]}
        className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm p-2 sm:p-5 flex flex-col"
      >
        {readerBody}
      </div>
    );
  }

  return readerBody;
};
