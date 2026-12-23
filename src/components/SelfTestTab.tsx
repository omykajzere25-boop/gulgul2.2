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
import type { WorkAnswerItem } from '../types/curriculum';
import { D, shuffle } from '../utils/storage';
import { launchConfetti } from '../utils/confetti';

interface SelfTestTabProps {
  lessonIndex: number;
  onComplete: (pct: number, passed: boolean, details?: WorkAnswerItem[]) => void;
  onGoSummary: () => void;
}

interface QuizQuestion {
  q: string;
  o: string[];
  c: number;
  levelLabel?: string;
  explanation?: string;
}

export function SelfTestTab({ lessonIndex, onComplete, onGoSummary }: SelfTestTabProps) {
  const [attempt, setAttempt] = useState(0);

  const questions: QuizQuestion[] = useMemo(() => {
    if (lessonIndex === 0 || lessonIndex === 2 || lessonIndex === 3 || lessonIndex === 4 || lessonIndex === 6 || lessonIndex === 7 || lessonIndex === 8 || lessonIndex === 9 || lessonIndex === 10 || lessonIndex === 11 || lessonIndex === 12 || lessonIndex === 13 || lessonIndex === 14 || lessonIndex === 15 || lessonIndex === 19 || lessonIndex === 22 || lessonIndex === 25 || lessonIndex === 28) {
      const src =
        lessonIndex === 0
          ? LESSON11_TEST_QUESTIONS
          : lessonIndex === 2
            ? LESSON21_TEST_QUESTIONS
            : lessonIndex === 3
              ? LESSON22_TEST_QUESTIONS
              : lessonIndex === 4
                ? LESSON23_TEST_QUESTIONS
                : lessonIndex === 6
                  ? LESSON32_TEST_QUESTIONS
                  : lessonIndex === 7
                    ? LESSON33_TEST_QUESTIONS
                    : lessonIndex === 8
                      ? LESSON34_TEST_QUESTIONS
                      : lessonIndex === 9
                        ? LESSON41_TEST_QUESTIONS
                : lessonIndex === 10
                  ? LESSON42_TEST_QUESTIONS
                  : lessonIndex === 11
                    ? LESSON51_TEST_QUESTIONS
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
                            : LESSON102_TEST_QUESTIONS;
      return src.map((item) => ({
        q: item.q,
        o: item.o,
        c: item.c,
        levelLabel: item.levelLabel,
        explanation: item.explanation,
      }));
    }
    const T = D.TK[lessonIndex];
    const pool: QuizQuestion[] = T.t.map((q) => ({ q: q[0], o: q[1], c: q[2] }));
    T.f.forEach((q) =>
      pool.push({ q: 'Дұрыс па? ' + q[0], o: ['Дұрыс', 'Бұрыс'], c: q[1] ? 0 : 1 })
    );
    T.e.forEach((q) => {
      const o = shuffle([q[0], q[1]]);
      pool.push({ q: 'Қатесіз сөйлемді таңдаңыз', o, c: o.indexOf(q[1]) });
    });
    return shuffle(pool).slice(0, 10);
  }, [lessonIndex, attempt]);

  const [step, setStep] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const answerLogRef = useRef<WorkAnswerItem[]>([]);

  if (step >= questions.length) {
    const pct = Math.round((correct / questions.length) * 100);
    const passed = pct >= 70;
    return (
      <div className="bg-white rounded-3xl p-8 border border-blue-100 text-center space-y-4 shadow-[0_14px_34px_-22px_rgba(37,99,235,0.28)]">
        <div className="text-5xl font-extrabold text-[#0f1b4d] tabular-nums">{pct}%</div>
        <p className="text-base text-slate-600">
          {correct} / {questions.length} дұрыс.{' '}
          {passed
            ? 'Тамаша нәтиже! Сабақ меңгерілді.'
            : 'Сабақты меңгеру үшін кемінде 70% керек. Теорияны қайта оқып, қайталаңыз.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              answerLogRef.current = [];
              setAttempt((a) => a + 1);
              setStep(0);
              setCorrect(0);
              setPicked(null);
            }}
            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-sm cursor-pointer"
          >
            Қайта тапсыру
          </button>
          <button
            type="button"
            onClick={onGoSummary}
            className="px-6 py-2.5 rounded-full border border-blue-200 text-[#0f1b4d] font-bold text-sm hover:bg-blue-50 cursor-pointer"
          >
            Түйінге өту
          </button>
        </div>
      </div>
    );
  }

  const cur = questions[step];
  const advanceStep = (nextCorrect: number) => {
    const nextStep = step + 1;
    setPicked(null);
    setStep(nextStep);
    if (nextStep >= questions.length) {
      const finalPct = Math.round((nextCorrect / questions.length) * 100);
      const passed = finalPct >= 70;
      if (passed) launchConfetti();
      onComplete(finalPct, passed, [...answerLogRef.current]);
    }
  };

  const handleSelect = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    const isOk = idx === cur.c;
    const nextCorrect = isOk ? correct + 1 : correct;
    if (isOk) setCorrect(nextCorrect);

    answerLogRef.current = [
      ...answerLogRef.current.slice(0, step),
      {
        q: cur.q,
        a: cur.o[idx] ?? String(idx),
        c: cur.o[cur.c] ?? String(cur.c),
        ok: isOk,
        xp: isOk ? 5 : 0,
      },
    ];

    if (!cur.explanation) {
      window.setTimeout(() => {
        advanceStep(nextCorrect);
      }, 850);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-blue-100 shadow-[0_14px_34px_-22px_rgba(37,99,235,0.28)] space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold tabular-nums">
        <div className="flex items-center gap-2">
          <span className="text-[#0f1b4d]">
            {step + 1} / {questions.length}
          </span>
          {cur.levelLabel && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
              {cur.levelLabel}
            </span>
          )}
        </div>
        <span className="text-slate-500">Дұрыс: {correct}</span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-cyan-400 to-blue-600 transition-all duration-300"
          style={{ width: `${(step / questions.length) * 100}%` }}
        />
      </div>
      <h3 className="text-lg font-bold text-[#0f1b4d] pt-1">{cur.q}</h3>
      <div className="space-y-2.5">
        {cur.o.map((opt, idx) => {
          const isPicked = picked === idx;
          const isRight = idx === cur.c;
          return (
            <button
              key={idx}
              type="button"
              disabled={picked !== null}
              onClick={() => handleSelect(idx)}
              className={`w-full text-left px-4 py-3 rounded-xl border-2 font-mono text-sm transition-colors cursor-pointer ${
                picked !== null
                  ? isRight
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                    : isPicked
                      ? 'border-rose-500 bg-rose-50 text-rose-900'
                      : 'border-slate-200 bg-white'
                  : 'border-slate-200 bg-white hover:border-blue-400'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {picked !== null && cur.explanation && (
        <div className="space-y-3 pt-1">
          <div className={`tk-feedback text-sm ${picked === cur.c ? 'good' : 'bad'}`}>
            <b>{picked === cur.c ? 'Дұрыс!' : 'Қате.'}</b> {cur.explanation}
          </div>
          <button
            type="button"
            onClick={() => advanceStep(correct)}
            className="tk-btn tk-btn-primary text-xs"
          >
            {step + 1 < questions.length ? 'Келесі сұрақ →' : 'Нәтижені көру'}
          </button>
        </div>
      )}
    </div>
  );
}
