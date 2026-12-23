import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Code2, FileCode2, Info, RotateCcw, Upload } from 'lucide-react';

interface Module1HtmlSlotProps {
  slotKey: string;
  lessonNumLabel: string;
  slotTitle: string;
  xpReward: number;
  alreadyAwarded: boolean;
  canAward: boolean;
  onCompleteXp: (xp?: number) => void;
}

const STORAGE_PREFIX = 'digitalped_m1_html_';

export function Module1HtmlSlot({
  slotKey,
  lessonNumLabel,
  slotTitle,
  xpReward,
  alreadyAwarded,
  canAward,
  onCompleteXp,
}: Module1HtmlSlotProps) {
  const storageId = `${STORAGE_PREFIX}${slotKey}`;
  const [htmlCode, setHtmlCode] = useState<string>(() => {
    try {
      return localStorage.getItem(storageId) || '';
    } catch {
      return '';
    }
  });
  const [fileName, setFileName] = useState<string>('');
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [draftCode, setDraftCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [completedMsg, setCompletedMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      setHtmlCode(localStorage.getItem(storageId) || '');
      setFileName('');
      setShowPasteBox(false);
      setDraftCode('');
      setErrorMsg('');
      setCompletedMsg('');
    } catch {
      setHtmlCode('');
    }
  }, [storageId]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (!htmlCode) return;
      const data = event.data;
      if (!data || typeof data !== 'object') return;
      const msgType = 'type' in data ? String((data as { type?: unknown }).type || '') : '';
      const isDone =
        msgType === 'digitalped-xp' ||
        msgType === 'xp' ||
        msgType === 'complete' ||
        (data as { completed?: unknown }).completed === true;

      if (isDone) {
        const rawXp = (data as { xp?: unknown }).xp;
        const awarded =
          typeof rawXp === 'number' && Number.isFinite(rawXp) && rawXp > 0 && rawXp <= 100
            ? Math.round(rawXp)
            : xpReward;
        onCompleteXp(awarded);
        setCompletedMsg(`HTML слотынан +${awarded} XP сәтті есептелді!`);
      }
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [htmlCode, onCompleteXp, xpReward]);

  const persistHtml = (code: string, label?: string) => {
    const trimmed = code.trim();
    if (!trimmed) {
      setErrorMsg('HTML коды бос. Дұрыс .html файлын немесе кодты таңдаңыз.');
      return;
    }
    if (/gemini\.google\.com\/share/i.test(trimmed) && !/<canvas|<svg|document\.createElement/i.test(trimmed)) {
      setErrorMsg(
        'Бұл файл Gemini бөлісу бетінің қабығы (WIZ shell) сияқты. Gemini Canvas ішінен нақты HTML кодын көшіріп немесе экспорттап жүктеңіз.'
      );
      return;
    }
    try {
      localStorage.setItem(storageId, trimmed);
      setHtmlCode(trimmed);
      if (label) setFileName(label);
      setErrorMsg('');
      setShowPasteBox(false);
    } catch {
      setErrorMsg('Файл көлемі тым үлкен — браузер жадына сыймады.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      persistHtml(content, file.name);
    };
    reader.onerror = () => {
      setErrorMsg('Файлды оқу кезінде қате шықты.');
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleClearSlot = () => {
    try {
      localStorage.removeItem(storageId);
    } catch {
      // Ignore storage errors
    }
    setHtmlCode('');
    setFileName('');
    setErrorMsg('');
    setCompletedMsg('');
  };

  return (
    <div className="rounded-2xl border border-blue-200/90 bg-white overflow-hidden">
      {/* Header Toolbar */}
      <div className="px-4 py-3.5 bg-slate-50 border-b border-blue-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 grid place-items-center shrink-0">
            <FileCode2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-blue-700 uppercase tracking-wide">
              Сабақ {lessonNumLabel} · Оқшауланған HTML слот
            </div>
            <div className="text-sm font-bold text-[#0f1b4d] truncate">{slotTitle}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".html,.htm,text/html"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="tk-btn tk-btn-primary text-xs !py-2 !px-3"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>.html файл жүктеу</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setDraftCode(htmlCode);
              setShowPasteBox((v) => !v);
            }}
            className="tk-btn text-xs !py-2 !px-3"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>HTML код қою</span>
          </button>
          {htmlCode && (
            <button
              type="button"
              onClick={handleClearSlot}
              className="tk-btn text-xs !py-2 !px-3"
              title="Жүктелген HTML-ді тазалау"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Тазалау</span>
            </button>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="mx-4 mt-3 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
          {errorMsg}
        </div>
      )}

      {showPasteBox && (
        <div className="p-4 bg-blue-50/50 border-b border-blue-100 space-y-2.5">
          <label className="block text-xs font-bold text-[#0f1b4d]">
            Оқытушы берген дербес HTML кодын осында қойыңыз:
          </label>
          <textarea
            rows={6}
            value={draftCode}
            onChange={(e) => setDraftCode(e.target.value)}
            placeholder="<!DOCTYPE html><html>...</html>"
            className="w-full rounded-xl border border-blue-200 bg-white p-3 font-mono text-xs text-slate-800"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => persistHtml(draftCode, 'Қойылған HTML код')}
              className="tk-btn tk-btn-primary text-xs !py-2 !px-4"
            >
              Слотқа қосу
            </button>
            <button
              type="button"
              onClick={() => setShowPasteBox(false)}
              className="tk-btn text-xs !py-2 !px-4"
            >
              Жабу
            </button>
          </div>
        </div>
      )}

      {htmlCode ? (
        <div className="p-3 sm:p-4 space-y-3 bg-slate-50/40">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 px-1">
            <span>
              Қосылған файл: <strong className="text-[#0f1b4d]">{fileName || 'Сақталған HTML модуль'}</strong> ·{' '}
              <code>sandbox=&quot;allow-scripts&quot;</code> оқшаулауы қосулы
            </span>
            {(alreadyAwarded || completedMsg) && (
              <span className="inline-flex items-center gap-1 text-emerald-700 font-extrabold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{completedMsg || `+${xpReward} XP есептелді`}</span>
              </span>
            )}
          </div>

          <iframe
            srcDoc={htmlCode}
            sandbox="allow-scripts"
            title={slotTitle}
            className="w-full h-[500px] sm:h-[560px] rounded-xl border border-blue-200 bg-white shadow-inner"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-slate-500">
              Интерактив ішінде аяқталғанда XP автоматты түрде немесе төмендегі батырма арқылы беріледі.
            </p>
            <button
              type="button"
              disabled={!canAward || alreadyAwarded}
              onClick={() => {
                onCompleteXp(xpReward);
                setCompletedMsg(`+${xpReward} XP есептелді!`);
              }}
              className="tk-btn tk-btn-primary text-xs !py-2 !px-4 disabled:opacity-55"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {alreadyAwarded
                  ? `Аяқталды (+${xpReward} XP)`
                  : `HTML тапсырмасын аяқтау (+${xpReward} XP)`}
              </span>
            </button>
          </div>
        </div>
      ) : (
        <div className="p-6 sm:p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 text-sky-600 grid place-items-center mx-auto">
            <Info className="w-6 h-6" />
          </div>
          <div className="max-w-xl mx-auto space-y-2">
            <h3 className="text-base font-extrabold text-[#0f1b4d]">
              {lessonNumLabel}-сабаққа арналған оқшауланған HTML слоты дайын
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Gemini сілтемесінен бетті «Save Page As» ретінде сақтағанда ішінде Canvas коды болмайды.
              Мұғалім жіберген дербес <code>.html</code> файлын (немесе Canvas ішінен көшірілген HTML кодын)
              жоғарыдағы батырма арқылы осында жүктеңіз — ол <code>sandbox=&quot;allow-scripts&quot;</code> ішінде
              қауіпсіз ашылады.
            </p>
            <p className="text-xs font-semibold text-blue-700">
              Қазір сабақты өткізу үшін «Кіріктірілген интерактивті стенд» қойындысын бірден пайдалана аласыз.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
