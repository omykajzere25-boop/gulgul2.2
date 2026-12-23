import { useMemo, useRef, useState } from 'react';
import { LESSON11_TEST_QUESTIONS } from '../data/lesson11Content';
import { LESSON21_TEST_QUESTIONS } from '../data/lesson21Content';
import { LESSON22_TEST_QUESTIONS } from '../data/lesson22Content';
import { LESSON32_TEST_QUESTIONS } from '../data/lesson32Content';
import { LESSON42_TEST_QUESTIONS } from '../data/lesson42Content';
import { LESSON52_TEST_QUESTIONS } from '../data/lesson52Content';
import { LESSON62_TEST_QUESTIONS } from '../data/lesson62Content';
import { LESSON72_TEST_QUESTIONS } from '../data/lesson72Content';
import { LESSON82_TEST_QUESTIONS } from '../data/lesson82Content';
import { LESSON92_TEST_QUESTIONS } from '../data/lesson92Content';
import { LESSON102_TEST_QUESTIONS } from '../data/lesson102Content';
import { LESSON23_TEST_QUESTIONS } from '../data/lesson23Content';
import { LESSON33_TEST_QUESTIONS } from '../data/lesson33Content';
import { LESSON34_TEST_QUESTIONS } from '../data/lesson34Content';
import { LESSON41_TEST_QUESTIONS } from '../data/lesson41Content';
import { LESSON51_TEST_QUESTIONS } from '../data/lesson51Content';
import { LESSON53_TEST_QUESTIONS } from '../data/lesson53Content';
import { LESSON61_TEST_QUESTIONS } from '../data/lesson61Content';
import { D, L, lessonNum, lessonTaskCount, makeWorkId, shuffle } from '../utils/storage';
import type { UserProgress, WorkAnswerItem, WorkSubmitPayload } from '../types/curriculum';

export type TaskCategory = 'all' | 't' | 'f' | 'e' | 'g' | 'm';

interface TasksTabProps {
  lessonIndex: number;
  progress: UserProgress;
  onAward: (key: string, xp: number) => void;
  onSubmitWork?: (payload: WorkSubmitPayload) => void;
  filter?: TaskCategory;
  levelFilter?: 'all' | 0 | 1 | 2;
}

export function TasksTab({
  lessonIndex,
  progress,
  onAward,
  onSubmitWork,
  filter = 'all',
  levelFilter = 'all',
}: TasksTabProps) {
  const lesson = L[lessonIndex];
  const T = D.TK[lessonIndex];
  const total = lessonTaskCount(lessonIndex);
  const show = (cat: Exclude<TaskCategory, 'all'>) => filter === 'all' || filter === cat;
  const showLv = (lv: 0 | 1 | 2) => levelFilter === 'all' || levelFilter === lv;

  // Build stable shuffled options for error-spotting & matching
  const errorItems = useMemo(
    () =>
      T.e.map(([wrong, right]) => {
        const opts = shuffle([wrong, right]);
        return { opts, correctIdx: opts.indexOf(right) };
      }),
    [lessonIndex, T.e]
  );

  const matchDefs = useMemo(() => shuffle(T.m.map((x) => x[1])), [lessonIndex, T.m]);

  const [selected, setSelected] = useState<Record<string, number>>({});
  const [gaps, setGaps] = useState<Record<string, string>>({});
  const [matchSel, setMatchSel] = useState<Record<number, string>>({});
  const [hints, setHints] = useState<Record<string, boolean>>({});
  const [checked, setChecked] = useState<Record<string, { ok: boolean; msg: string }>>({});
  const itemRecordsRef = useRef<Record<string, WorkAnswerItem>>({});

  const emitTasksSubmission = (key: string, entry: WorkAnswerItem) => {
    itemRecordsRef.current = { ...itemRecordsRef.current, [key]: entry };
    const existingItems = progress.works?.[makeWorkId(lessonIndex, 'tasks')]?.items || [];
    const mergedByQ = new Map<string, WorkAnswerItem>();
    existingItems.forEach((it) => mergedByQ.set(it.q, it));
    Object.values(itemRecordsRef.current).forEach((it) => mergedByQ.set(it.q, it));

    const items = Array.from(mergedByQ.values());
    const okCount = items.filter((it) => it.ok).length;
    const pct = items.length > 0 ? Math.round((okCount / items.length) * 100) : 0;
    const totalXp = items.reduce((sum, it) => sum + (it.xp || 0), 0);

    onSubmitWork?.({
      lessonIndex,
      workKey: 'tasks',
      workType: 'task',
      workTitle: `${lessonNum(lessonIndex)} · Деңгейлік тапсырмалар`,
      summaryAnswer: `${okCount} / ${items.length} тапсырма дұрыс (${pct}%)`,
      items,
      score: pct,
      earnedXp: totalXp,
    });
  };

  const checkChoice = (
    key: string,
    correctIdx: number,
    xp: number,
    questionText: string,
    options: string[]
  ) => {
    const picked = selected[key];
    if (picked === undefined) return;
    const ok = picked === correctIdx;
    setChecked((prev) => ({
      ...prev,
      [key]: {
        ok,
        msg: ok ? 'Дұрыс! Тамаша.' : 'Қате. Нұсқауды ашып, қайталап көріңіз.',
      },
    }));
    emitTasksSubmission(key, {
      q: questionText,
      a: options[picked] ?? String(picked),
      c: options[correctIdx] ?? String(correctIdx),
      ok,
      xp: ok ? xp : 0,
    });
    if (ok) onAward(key, xp);
  };

  const checkGap = (key: string, expected: string, xp: number, promptText: string) => {
    const rawVal = (gaps[key] || '').trim();
    const ok = rawVal.toLowerCase() === expected.toLowerCase();
    setChecked((prev) => ({
      ...prev,
      [key]: {
        ok,
        msg: ok ? 'Дұрыс! Тамаша.' : 'Қате. Нұсқауды ашып, қайталап көріңіз.',
      },
    }));
    emitTasksSubmission(key, {
      q: promptText,
      a: rawVal || '—',
      c: expected,
      ok,
      xp: ok ? xp : 0,
    });
    if (ok) onAward(key, xp);
  };

  const checkMatch = () => {
    let okCount = 0;
    const pairSummary: string[] = [];
    T.m.forEach((pair, idx) => {
      const pickedDef = matchSel[idx] || 'Таңдалмаған';
      if (pickedDef === pair[1]) okCount++;
      pairSummary.push(`${pair[0]} → ${pickedDef}`);
    });
    const ok = okCount === T.m.length;
    setChecked((prev) => ({
      ...prev,
      m: {
        ok,
        msg: ok ? 'Дұрыс! Тамаша.' : 'Қызыл жолдарды қайта қараңыз.',
      },
    }));
    emitTasksSubmission('m', {
      q: 'Терминдерді анықтамаларымен сәйкестендіру',
      a: `${okCount}/${T.m.length} сәйкес: ${pairSummary.slice(0, 3).join('; ')}`,
      c: `${T.m.length}/${T.m.length} толық сәйкестік`,
      ok,
      xp: ok ? 40 : 0,
    });
    if (ok) onAward('m', 40);
  };

  const levelBadge = (lv: 0 | 1 | 2) => {
    const labels = ['1-деңгей (Жеңіл)', '2-деңгей (Орташа)', '3-деңгей (Күрделі)'];
    const styles = [
      'bg-emerald-100 text-emerald-800',
      'bg-amber-100 text-amber-800',
      'bg-rose-100 text-rose-800',
    ];
    return (
      <span className={`px-3 py-0.5 rounded-full text-xs font-bold ${styles[lv]}`}>
        {labels[lv]}
      </span>
    );
  };

  const renderCard = (
    key: string,
    lv: 0 | 1 | 2,
    xp: number,
    title: string,
    body: React.ReactNode,
    canCheck: boolean,
    onCheck: () => void
  ) => {
    const isAwarded = !!progress.ans[`${lessonIndex}:${key}`];
    const st = checked[key];
    return (
      <div
        key={key}
        className={`rounded-3xl p-5 sm:p-6 border transition-colors ${
          isAwarded
            ? 'border-emerald-300 bg-gradient-to-b from-white to-emerald-50/70'
            : 'border-blue-100 bg-white shadow-[0_12px_30px_-20px_rgba(37,99,235,0.22)]'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2.5 mb-3">
          {levelBadge(lv)}
          <span className="text-xs font-bold text-slate-500 tabular-nums">+{xp} XP</span>
          <button
            type="button"
            onClick={() => setHints((h) => ({ ...h, [key]: !h[key] }))}
            className="ml-auto text-xs font-bold text-amber-600 hover:text-amber-700 cursor-pointer"
          >
            Нұсқау
          </button>
        </div>

        <h4 className="text-base font-bold text-[#0f1b4d] mb-3">{title}</h4>

        {hints[key] && (
          <div className="mb-3 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-sm text-amber-950">
            {lesson.g} Теорияның осы бөлімін қайта оқып көріңіз.
          </div>
        )}

        {body}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!canCheck}
            onClick={onCheck}
            className="px-5 py-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-bold shadow disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 cursor-pointer"
          >
            Тексеру
          </button>
          {isAwarded && (
            <span className="text-xs font-bold text-emerald-700">✔ Орындалды</span>
          )}
        </div>

        {st && (
          <div
            className={`mt-2.5 text-sm font-semibold ${
              st.ok ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {st.msg}
          </div>
        )}
      </div>
    );
  };

  const customLeveled =
    lessonIndex === 0
      ? LESSON11_TEST_QUESTIONS
      : lessonIndex === 2
        ? LESSON21_TEST_QUESTIONS
        : lessonIndex === 3
          ? LESSON22_TEST_QUESTIONS
          : lessonIndex === 6
            ? LESSON32_TEST_QUESTIONS
            : lessonIndex === 10
              ? LESSON42_TEST_QUESTIONS
              : lessonIndex === 12
                ? LESSON52_TEST_QUESTIONS
                : lessonIndex === 13
                  ? LESSON53_TEST_QUESTIONS
                  : lessonIndex === 14
                    ? LESSON61_TEST_QUESTIONS
                : lessonIndex === 15
                  ? LESSON62_TEST_QUESTIONS
                  : lessonIndex === 19
                    ? LESSON72_TEST_QUESTIONS
                    : lessonIndex === 22
                      ? LESSON82_TEST_QUESTIONS
                      : lessonIndex === 25
                        ? LESSON92_TEST_QUESTIONS
                        : lessonIndex === 28
                          ? LESSON102_TEST_QUESTIONS
                          : lessonIndex === 4
                            ? LESSON23_TEST_QUESTIONS
                            : lessonIndex === 7
                              ? LESSON33_TEST_QUESTIONS
                              : lessonIndex === 8
                                ? LESSON34_TEST_QUESTIONS
                                : lessonIndex === 9
                                  ? LESSON41_TEST_QUESTIONS
                                  : lessonIndex === 11
                                    ? LESSON51_TEST_QUESTIONS
                                    : null;

  if (customLeveled) {
    const visibleItems = customLeveled.filter((item) => showLv(item.level));
    return (
      <div className="space-y-4">
        {filter === 'all' && (
          <p className="text-sm text-slate-600">
            {customLeveled.length} деңгейлік тест сұрағы (Жеңіл → Орта → Күрделі). Дұрыс жауап XP береді.
          </p>
        )}
        {visibleItems.map((item) => {
          const key = `lt_${item.id}`;
          const xp = [10, 20, 30][item.level];
          const isDone = !!progress.ans[`${lessonIndex}:${key}`];
          const st = checked[key];
          return renderCard(
            key,
            item.level,
            xp,
            `${item.id}-сұрақ. ${item.q}`,
            <div className="space-y-2">
              {item.o.map((opt, j) => {
                const isSel = selected[key] === j;
                const showOk = st && !st.ok && j === item.c;
                const showRightSel = st?.ok && isSel;
                const showWrongSel = st && !st.ok && isSel;
                return (
                  <button
                    key={j}
                    type="button"
                    disabled={isDone}
                    onClick={() => setSelected((prev) => ({ ...prev, [key]: j }))}
                    className={`w-full text-left px-4 py-2.5 rounded-xl border-2 text-sm flex items-center gap-3 transition-colors cursor-pointer ${
                      showRightSel || showOk
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                        : showWrongSel
                          ? 'border-rose-500 bg-rose-50 text-rose-900'
                          : isSel
                            ? 'border-blue-600 bg-blue-50 text-blue-950'
                            : 'border-slate-200 bg-white hover:border-blue-300'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full border-2 shrink-0 ${
                        isSel ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
                      }`}
                    />
                    <span>{opt}</span>
                  </button>
                );
              })}
              {st && (
                <div className={`text-xs rounded-xl px-3 py-2 border mt-2 ${st.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-950'}`}>
                  <b>Түсіндірме:</b> {item.explanation}
                </div>
              )}
            </div>,
            selected[key] !== undefined,
            () => checkChoice(key, item.c, xp, item.q, item.o)
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {filter === 'all' && (
        <p className="text-sm text-slate-600">
          {total} тапсырма. Дұрыс жауап XP береді, қате болса, нұсқауды ашыңыз.
        </p>
      )}

      {/* Multiple Choice */}
      {show('t') && T.t.map((q, k) => {
        const key = `t${k}`;
        const lv = (k < 3 ? 0 : k < 6 ? 1 : 2) as 0 | 1 | 2;
        if (!showLv(lv)) return null;
        const xp = [10, 20, 30][lv];
        const isDone = !!progress.ans[`${lessonIndex}:${key}`];
        const st = checked[key];

        return renderCard(
          key,
          lv,
          xp,
          `${k + 1}-сұрақ. ${q[0]}`,
          <div className="space-y-2">
            {q[1].map((opt, j) => {
              const isSel = selected[key] === j;
              const showOk = st && !st.ok && j === q[2];
              const showRightSel = st?.ok && isSel;
              const showWrongSel = st && !st.ok && isSel;
              return (
                <button
                  key={j}
                  type="button"
                  disabled={isDone}
                  onClick={() => setSelected((prev) => ({ ...prev, [key]: j }))}
                  className={`w-full text-left px-4 py-2.5 rounded-xl border-2 font-mono text-sm flex items-center gap-3 transition-colors cursor-pointer ${
                    showRightSel || showOk
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                      : showWrongSel
                        ? 'border-rose-500 bg-rose-50 text-rose-900'
                        : isSel
                          ? 'border-blue-600 bg-blue-50 text-blue-950'
                          : 'border-slate-200 bg-white hover:border-blue-300'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full border-2 shrink-0 ${
                      isSel ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
                    }`}
                  />
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>,
          selected[key] !== undefined,
          () => checkChoice(key, q[2], xp, q[0], q[1])
        );
      })}

      {/* True/False */}
      {show('f') && showLv(0) && T.f.map((q, k) => {
        const key = `f${k}`;
        const correctIdx = q[1] ? 0 : 1;
        const isDone = !!progress.ans[`${lessonIndex}:${key}`];
        const st = checked[key];

        return renderCard(
          key,
          0,
          10,
          `Дұрыс па, бұрыс па? ${q[0]}`,
          <div className="space-y-2">
            {['Дұрыс', 'Бұрыс'].map((opt, j) => {
              const isSel = selected[key] === j;
              const showOk = st && !st.ok && j === correctIdx;
              const showRightSel = st?.ok && isSel;
              const showWrongSel = st && !st.ok && isSel;
              return (
                <button
                  key={j}
                  type="button"
                  disabled={isDone}
                  onClick={() => setSelected((prev) => ({ ...prev, [key]: j }))}
                  className={`w-full text-left px-4 py-2.5 rounded-xl border-2 font-mono text-sm flex items-center gap-3 transition-colors cursor-pointer ${
                    showRightSel || showOk
                      ? 'border-emerald-500 bg-emerald-50'
                      : showWrongSel
                        ? 'border-rose-500 bg-rose-50'
                        : isSel
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-slate-200 bg-white hover:border-blue-300'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full border-2 shrink-0 ${
                      isSel ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
                    }`}
                  />
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>,
          selected[key] !== undefined,
          () => checkChoice(key, correctIdx, 10, `Дұрыс па, бұрыс па? ${q[0]}`, ['Дұрыс', 'Бұрыс'])
        );
      })}

      {/* Error Spotting */}
      {show('e') && showLv(1) && errorItems.map((item, k) => {
        const key = `e${k}`;
        const isDone = !!progress.ans[`${lessonIndex}:${key}`];
        const st = checked[key];

        return renderCard(
          key,
          1,
          20,
          'Қатесіз сөйлемді таңдаңыз',
          <div className="space-y-2">
            {item.opts.map((opt, j) => {
              const isSel = selected[key] === j;
              const showOk = st && !st.ok && j === item.correctIdx;
              const showRightSel = st?.ok && isSel;
              const showWrongSel = st && !st.ok && isSel;
              return (
                <button
                  key={j}
                  type="button"
                  disabled={isDone}
                  onClick={() => setSelected((prev) => ({ ...prev, [key]: j }))}
                  className={`w-full text-left px-4 py-2.5 rounded-xl border-2 font-mono text-sm flex items-center gap-3 transition-colors cursor-pointer ${
                    showRightSel || showOk
                      ? 'border-emerald-500 bg-emerald-50'
                      : showWrongSel
                        ? 'border-rose-500 bg-rose-50'
                        : isSel
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-slate-200 bg-white hover:border-blue-300'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full border-2 shrink-0 ${
                      isSel ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
                    }`}
                  />
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>,
          selected[key] !== undefined,
          () => checkChoice(key, item.correctIdx, 20, 'Қатесіз сөйлемді таңдаңыз', item.opts)
        );
      })}

      {/* Fill in the blank */}
      {show('g') && showLv(1) && T.g.map((q, k) => {
        const key = `g${k}`;
        return renderCard(
          key,
          1,
          20,
          `Сөзді қойыңыз: ${q[0]}`,
          <input
            type="text"
            value={gaps[key] || ''}
            onChange={(e) => setGaps((prev) => ({ ...prev, [key]: e.target.value }))}
            placeholder="жауап"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-mono text-sm focus:border-blue-500"
          />,
          true,
          () => checkGap(key, q[1], 20, `Сөзді қойыңыз: ${q[0]}`)
        );
      })}

      {/* Match Definitions */}
      {show('m') && showLv(2) && renderCard(
        'm',
        2,
        40,
        'Терминдерді анықтамаларымен сәйкестендіріңіз',
        <div className="space-y-2.5">
          {T.m.map((pair, k) => {
            const val = matchSel[k] || '';
            const st = checked.m;
            const isMatch = val === pair[1];
            return (
              <div key={k} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <b className="sm:col-span-5 font-mono text-sm text-[#0f1b4d]">{pair[0]}</b>
                <select
                  value={val}
                  onChange={(e) => setMatchSel((prev) => ({ ...prev, [k]: e.target.value }))}
                  className={`sm:col-span-7 px-3 py-2 rounded-xl border-2 text-sm bg-white ${
                    st
                      ? isMatch
                        ? 'border-emerald-500'
                        : 'border-rose-500'
                      : 'border-slate-200'
                  }`}
                >
                  <option value="">Таңдаңыз</option>
                  {matchDefs.map((def, dIdx) => (
                    <option key={dIdx} value={def}>
                      {def}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>,
        true,
        checkMatch
      )}
    </div>
  );
}
