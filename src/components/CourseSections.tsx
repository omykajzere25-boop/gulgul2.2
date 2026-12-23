import { useMemo, useState } from 'react';
import { D, L, lessonNum } from '../utils/storage';
import type {
  UserProgress,
  UserSession,
  WorkAnswerItem,
  WorkSubmitPayload,
} from '../types/curriculum';
import { DigitalDiagnosticsPage } from './DigitalDiagnosticsPage';
import { LibraryResourcesPage } from './LibraryResourcesPage';
import { MethodicalGuidePage } from './MethodicalGuidePage';
import { PracticalTasksPage } from './PracticalTasksPage';
import { TestsControlNewPage } from './TestsControlNewPage';
import { TheoryMaterialPage } from './TheoryMaterialPage';

function CourseHeading({
  eyebrow,
  title,
  desc,
  user,
}: {
  eyebrow: string;
  title: string;
  desc?: string;
  user: UserSession;
}) {
  return (
    <div className="mb-6">
      <div className="tk-screen-title">
        <div>
          <div className="tk-eyebrow">{eyebrow}</div>
          <h1 className="tk-h1 !mb-2">{title}</h1>
        </div>
        <span className="tk-chip">
          {user.role === 't' ? 'Оқытушы' : 'Профиль'}: {user.group || user.name}
        </span>
      </div>
      {desc && <p className="tk-lead">{desc}</p>}
    </div>
  );
}

/* ==================== 1. ИНТЕРАКТИВТІ ТЕОРИЯЛЫҚ МАТЕРИАЛ (#/theory) ==================== */
export function TheorySectionPage({
  lessonIndex,
  user,
  progress,
  onNavigate,
  onAward,
  onSubmitWork,
}: {
  lessonIndex: number;
  user: UserSession;
  progress: UserProgress;
  onNavigate: (hash: string) => void;
  onAward: (lessonIndex: number, key: string, xp: number) => void;
  onSelfTestComplete?: (
    lessonIndex: number,
    pct: number,
    passed: boolean,
    details?: WorkAnswerItem[]
  ) => void;
  onSaveCreative?: (lessonIndex: number, text: string) => void;
  onSubmitWork?: (payload: WorkSubmitPayload) => void;
}) {
  return (
    <TheoryMaterialPage
      lessonIndex={lessonIndex}
      user={user}
      progress={progress}
      onNavigate={onNavigate}
      onAward={onAward}
      onSubmitWork={onSubmitWork}
    />
  );
}

/* ==================== 2. МУЛЬТИМЕДИЯЛЫҚ ПРАКТИКАЛЫҚ ТАПСЫРМАЛАР (#/lab/:idx) ==================== */
export function LabSectionPage({
  lessonIndex,
  user,
  progress,
  onNavigate,
  onAward,
  onSubmitWork,
}: {
  lessonIndex: number;
  user: UserSession;
  progress: UserProgress;
  onNavigate: (hash: string) => void;
  onAward: (lessonIndex: number, key: string, xp: number) => void;
  onSubmitWork?: (payload: WorkSubmitPayload) => void;
}) {
  return (
    <PracticalTasksPage
      lessonIndex={lessonIndex}
      user={user}
      progress={progress}
      onNavigate={onNavigate}
      onAward={onAward}
      onSubmitWork={onSubmitWork}
    />
  );
}

/* ==================== 3. ИНТЕРАКТИВТІ ТЕСТТЕР ЖӘНЕ БАҚЫЛАУ ҚҰРАЛДАРЫ (#/tests/:idx | #/tests/diag) ==================== */
export function TestsControlPage({
  lessonIndex,
  mode,
  user,
  progress,
  onNavigate,
  onAward,
  onSelfTestComplete,
  onSubmitWork,
}: {
  lessonIndex: number;
  mode: 'diag' | 'lesson';
  user: UserSession;
  progress: UserProgress;
  onNavigate: (hash: string) => void;
  onAward: (lessonIndex: number, key: string, xp: number) => void;
  onSelfTestComplete: (
    lessonIndex: number,
    pct: number,
    passed: boolean,
    details?: WorkAnswerItem[]
  ) => void;
  onSubmitWork?: (payload: WorkSubmitPayload) => void;
}) {
  return (
    <TestsControlNewPage
      lessonIndex={lessonIndex}
      mode={mode}
      user={user}
      progress={progress}
      onNavigate={onNavigate}
      onAward={onAward}
      onSelfTestComplete={onSelfTestComplete}
      onSubmitWork={onSubmitWork}
    />
  );
}

/* ==================== 4. ЭЛЕКТРОНДЫҚ ӘДІСТЕМЕЛІК ҰСЫНЫМДАР (#/guide/:idx) ==================== */
export function CourseGuidePage({
  lessonIndex,
  user,
  progress,
  onNavigate,
  onNotify,
}: {
  lessonIndex: number;
  user: UserSession;
  progress: UserProgress;
  onNavigate: (hash: string) => void;
  onNotify: (msg: string) => void;
}) {
  return (
    <MethodicalGuidePage
      lessonIndex={lessonIndex}
      user={user}
      progress={progress}
      onNavigate={onNavigate}
      onNotify={onNotify}
    />
  );
}

/* ==================== 5. ЦИФРЛЫҚ ДИАГНОСТИКАЛЫҚ ЖӘНЕ АНАЛИТИКАЛЫҚ ҚҰРАЛДАР (#/schemes/:idx) ==================== */
export function DiagnosticsTasksPage({
  lessonIndex,
  user,
  progress,
  onNavigate,
  onAward,
  onSubmitWork,
}: {
  lessonIndex: number;
  user: UserSession;
  progress: UserProgress;
  onNavigate: (hash: string) => void;
  onAward: (lessonIndex: number, key: string, xp: number) => void;
  onSubmitWork?: (payload: WorkSubmitPayload) => void;
}) {
  return (
    <DigitalDiagnosticsPage
      lessonIndex={lessonIndex}
      user={user}
      progress={progress}
      onNavigate={onNavigate}
      onAward={onAward}
      onSubmitWork={onSubmitWork}
    />
  );
}

/* ==================== 6. ЭЛЕКТРОНДЫҚ КІТАПХАНА ЖӘНЕ РЕСУРСТАРҒА СІЛТЕМЕЛЕР (#/library/:idx) ==================== */
export function LibraryGlossaryPage({
  lessonIndex,
  user,
  progress,
  onNavigate,
}: {
  lessonIndex: number;
  user: UserSession;
  progress: UserProgress;
  onNavigate: (hash: string) => void;
}) {
  return (
    <LibraryResourcesPage
      lessonIndex={lessonIndex}
      user={user}
      progress={progress}
      onNavigate={onNavigate}
    />
  );
}

/* ==================== ІЗДЕУ (#/search) ==================== */
export function SearchCoursePage({
  user,
  onNavigate,
}: {
  user: UserSession;
  onNavigate: (hash: string) => void;
}) {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const out: { type: string; title: string; text: string; hash?: string; url?: string }[] = [];

    L.forEach((lesson, i) => {
      out.push({
        type: 'Сабақ',
        title: `${lessonNum(i)} ${lesson.t}`,
        text: lesson.th || lesson.g,
        hash: `#/theory/${i}`,
      });
      const [tm, df] = lesson.tm.split('|');
      out.push({ type: 'Термин', title: tm, text: df, hash: `#/theory/${i}` });
      D.TK[i]?.m.forEach(([t, d]) =>
        out.push({ type: 'Термин', title: t, text: d, hash: `#/theory/${i}` })
      );
    });

    out.push({
      type: 'Бөлім',
      title: 'Электрондық кітапхана · НҚА және 2026 ж. әдістемелік нұсқаулықтар',
      text: 'ЖИ туралы Заң, МЖМБС № 348, кәсіптік стандарттар № 31 және 1–11-сынып әдістемелік нұсқаулықтары',
      hash: '#/library',
    });
    out.push({
      type: 'Бөлім',
      title: 'Оқытушы материалдары мен әдістемелік нұсқаулық',
      text: 'Рубрикалар, критерийлер, сценарий және PDF бланкілер',
      hash: '#/guide',
    });

    if (!q) return out.slice(0, 24);
    return out
      .filter((x) => (x.title + ' ' + x.text).toLowerCase().includes(q))
      .slice(0, 40);
  }, [query]);

  return (
    <div className="space-y-5">
      <CourseHeading
        eyebrow="Навигация және көмек"
        title="Іздеу және глоссарий"
        desc="Кез келген сабақты, терминді немесе кітапхана дереккөзін табыңыз."
        user={user}
      />

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Мысалы: алгоритм, Python, бұлт, қауіпсіздік…"
        className="tk-input w-full max-w-xl"
      />

      <div className="tk-grid-3">
        {results.length === 0 ? (
          <div className="tk-card text-slate-500">Ештеңе табылмады. Басқа сөзбен іздеп көріңіз.</div>
        ) : (
          results.map((item, idx) => (
            <div key={idx} className="tk-card !p-4 flex flex-col gap-2">
              <span className="text-xs font-bold text-blue-700 uppercase">{item.type}</span>
              <div className="font-bold text-[#0f1b4d] leading-snug">{item.title}</div>
              <p className="text-xs text-slate-500 line-clamp-3">{item.text}</p>
              <div className="mt-auto pt-2">
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-violet-700 underline"
                  >
                    Ашу →
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => item.hash && onNavigate(item.hash)}
                    className="text-xs font-bold text-blue-700 underline cursor-pointer"
                  >
                    Сабаққа өту →
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
