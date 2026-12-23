import type { ReactNode } from 'react';
import { D, L, N, firstLessonOf, lessonNum, secOf } from '../utils/storage';
import type { UserProgress } from '../types/curriculum';

interface ModuleLessonSelectorProps {
  lessonIndex: number;
  progress?: UserProgress;
  onSelectLesson: (idx: number) => void;
}

export function ModuleLessonSelector({
  lessonIndex,
  progress,
  onSelectLesson,
}: ModuleLessonSelectorProps) {
  const safeIndex = lessonIndex >= 0 && lessonIndex < N ? lessonIndex : 0;
  const k = secOf(safeIndex);
  const lesson = L[safeIndex];
  const moduleLessons = L.map((item, idx) => ({ item, idx })).filter(
    ({ idx }) => secOf(idx) === k
  );

  return (
    <div className="mb-5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#526291] mr-1">
            Модуль:
          </span>
          {D.SEC.map((sec, modIdx) => {
            const active = modIdx === k;
            return (
              <button
                key={modIdx}
                type="button"
                title={sec[1]}
                onClick={() => onSelectLesson(firstLessonOf(modIdx))}
                className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white/85 text-[#0f1b4d] border-blue-200 hover:bg-white'
                }`}
              >
                {modIdx + 1}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#526291] mr-1">
            Сабақ:
          </span>
          {moduleLessons.map(({ item, idx }) => {
            const isCur = idx === safeIndex;
            const done = !!progress?.done[idx];
            return (
              <button
                key={idx}
                type="button"
                title={item.t}
                onClick={() => onSelectLesson(idx)}
                className={`px-3 py-1 rounded-full text-xs font-mono font-bold border transition-colors cursor-pointer ${
                  isCur
                    ? 'bg-[#c99142] text-white border-[#c99142]'
                    : done
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                      : 'bg-white/85 text-[#526291] border-blue-200 hover:bg-white'
                }`}
              >
                {done && !isCur ? `✓ ${lessonNum(idx)}` : lessonNum(idx)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Clean unboxed metadata strip identifying active module & lesson */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-[13px] text-[#526291] font-medium">
        <span className="font-bold text-[#0f1b4d]">
          {k + 1}-модуль · {D.SEC[k][1].split('.')[0]}
        </span>
        <span aria-hidden="true">/</span>
        <span className="text-[#0f1b4d]">
          {lessonNum(safeIndex)}. {lesson.t.replace(/\.$/, '')}
        </span>
      </div>
    </div>
  );
}

interface TwoZoneWorkspaceProps {
  stage: ReactNode;
  panelTitle?: string;
  lessonIndex: number;
  subsectionLabel: string;
  extraControls?: ReactNode;
  onNavigate?: (hash: string) => void;
  sectionKey?: 'lab' | 'tests' | 'guide' | 'schemes' | 'library';
}

export function TwoZoneWorkspace({
  stage,
  panelTitle = 'Басқару және түсіндірме панелі',
  lessonIndex,
  subsectionLabel,
  extraControls,
  onNavigate,
  sectionKey,
}: TwoZoneWorkspaceProps) {
  const safeIndex = lessonIndex >= 0 && lessonIndex < N ? lessonIndex : 0;
  const k = secOf(safeIndex);
  const lesson = L[safeIndex];
  const [termName, termDef] = lesson.tm.split('|');

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.65fr)_minmax(270px,1fr)] gap-6 items-start">
      {/* Zone 1: Primary Interactive Stage (Left / Top) */}
      <div className="min-w-0 space-y-5">{stage}</div>

      {/* Zone 2: Control & Explanation Panel (Right) */}
      <aside className="rounded-2xl border border-blue-200/80 bg-sky-50/75 p-4 sm:p-5 space-y-4 xl:sticky xl:top-[72px]">
        <div className="space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
            {k + 1}-модуль · {lessonNum(safeIndex)} сабақ
          </div>
          <h3 className="text-base font-extrabold text-[#0f1b4d] leading-snug">
            {panelTitle}
          </h3>
          <p className="text-xs text-[#526291] leading-relaxed">{subsectionLabel}</p>
        </div>

        <div className="pt-3 border-t border-blue-200/70 space-y-2 text-xs text-slate-700 leading-relaxed">
          <div>
            <span className="font-bold text-[#0f1b4d]">Сабақ мақсаты: </span>
            {lesson.g}
          </div>
          <div>
            <span className="font-bold text-[#0f1b4d]">{termName}: </span>
            {termDef}
          </div>
        </div>

        {extraControls && (
          <div className="pt-3 border-t border-blue-200/70 space-y-3">{extraControls}</div>
        )}

        <div className="pt-3 border-t border-blue-200/70 space-y-2">
          <div className="text-[11px] font-bold text-[#526291]">
            Сабақтық дербес модуль слоты · {lessonNum(safeIndex)}
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Бұл аймақ таңдалған {k + 1}-модульдің {lessonNum(safeIndex)} сабағымен
            синхрондалған. Осы сабақтың жеке интерактивті мазмұны келесі кезеңде қосылады.
          </p>
          {onNavigate && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate(`#/theory/${safeIndex}`)}
                className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-[11px] font-bold text-[#0f1b4d] hover:bg-blue-50 cursor-pointer"
              >
                Теория →
              </button>
              {sectionKey !== 'lab' && (
                <button
                  type="button"
                  onClick={() => onNavigate(`#/lab/${safeIndex}`)}
                  className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-[11px] font-bold text-[#0f1b4d] hover:bg-blue-50 cursor-pointer"
                >
                  Практикум →
                </button>
              )}
              {sectionKey !== 'schemes' && (
                <button
                  type="button"
                  onClick={() => onNavigate(`#/schemes/${safeIndex}`)}
                  className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-[11px] font-bold text-[#0f1b4d] hover:bg-blue-50 cursor-pointer"
                >
                  Диагностика →
                </button>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
