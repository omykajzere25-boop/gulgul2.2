import { useEffect, useState } from 'react';
import { D, L, MODULE_PALETTE, N, firstLessonOf, getLevelName, totalTaskCount } from '../utils/storage';
import type { UserProgress, UserSession } from '../types/curriculum';
import { ModuleHoverSvg } from './ModuleHoverSvg';

interface HomePageProps {
  user: UserSession;
  progress: UserProgress;
  isCloudUser: boolean;
  onSwitchLocalProfile: (code: string) => void;
  onOpenGoogleLogin: () => void;
  onNavigate: (hash: string) => void;
}

export function HomePage({
  user,
  progress,
  isCloudUser,
  onSwitchLocalProfile,
  onOpenGoogleLogin,
  onNavigate,
}: HomePageProps) {
  const [profileCode, setProfileCode] = useState(user.group || 'О01');

  useEffect(() => {
    setProfileCode(user.group || 'О01');
  }, [user.group]);

  const doneCount = Object.keys(progress.done).length;
  const pct = Math.round((doneCount / N) * 100);
  const answeredCount = Object.keys(progress.ans).filter((k) => !k.startsWith('-1:')).length;
  const testPassedCount = Object.values(progress.st).filter((v) => v >= 70).length;
  const totalTasks = totalTaskCount();
  const nextIdx = L.findIndex((_, i) => !progress.done[i]);
  const startLessonIdx = nextIdx < 0 ? 0 : nextIdx;
  const isTeacher = user.role === 't';

  const pathSteps: { title: string; desc: string; hash: string }[] = [
    {
      title: '1. Интерактивті теориялық материал',
      desc: `${doneCount}/${N} сабақ меңгерілді · 3D модельдер мен глоссарий`,
      hash: `#/theory/${startLessonIdx}`,
    },
    {
      title: '2. Мультимедиялық практикалық тапсырмалар',
      desc: 'Виртуалды зертхана, симуляторлар және тренажерлер',
      hash: `#/lab/${startLessonIdx}`,
    },
    {
      title: '3. Интерактивті тесттер және бақылау құралдары',
      desc: `${testPassedCount}/${N} сабақ тесті · ${answeredCount}/${totalTasks} жауап`,
      hash: `#/tests/${startLessonIdx}`,
    },
    {
      title: '4. Электрондық әдістемелік ұсынымдар',
      desc: 'Оқытушы мен білім алушы нұсқаулықтары, чек-парақтар',
      hash: '#/guide',
    },
    {
      title: '5. Цифрлық диагностикалық және аналитикалық құралдар',
      desc: '3D бөлшектеу/құрастыру, электр/гидравликалық сұлбалар, сенсорлар',
      hash: `#/schemes/${startLessonIdx}`,
    },
    {
      title: '6. Электрондық кітапхана және ресурстарға сілтемелер',
      desc: 'ҚР Заңы, Оқу-ағарту министрінің бұйрықтары (adilet.zan.kz) және 2026 ж. әдістемелік нұсқаулықтар',
      hash: '#/library',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Original Cosmic Aurora Hero Card + Local Profile Switcher */}
      <section className="tk-hero">
        <div className="aurora-cosmic-card relative overflow-hidden rounded-[28px] p-6 sm:p-9 text-white border border-white/35 shadow-[0_28px_70px_-22px_rgba(29,78,216,0.45)] flex flex-col justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 w-72 h-72 rounded-full bg-white/15 blur-2xl"
          />
          <div className="relative z-10">
            <div className="text-[11px] font-bold tracking-[0.2em] uppercase text-cyan-200 mb-2">
              ОҚУ · ТӘЖІРИБЕ · ӨЗІН-ӨЗІ ТЕКСЕРУ
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-[1.16] text-white">
              «DigitalPed Lab: Информатикалық практикум» атты интерактивті мультимедиялық оқыту кешені
            </h1>
            <p className="mt-3 text-sm sm:text-base text-white/95 max-w-2xl leading-relaxed font-medium">
              01140700 Информатика мамандығы бойынша «Информатиканың теориялық негіздері» пәнінен
            </p>

            <div className="flex flex-wrap gap-2.5 my-5">
              <button
                type="button"
                className="px-5 py-2.5 rounded-full bg-white text-[#0f1b4d] font-extrabold text-sm shadow-lg hover:bg-blue-50 transition-colors cursor-pointer"
                onClick={() => onNavigate('#/tests/diag')}
              >
                Кіріспе диагностикадан бастау
              </button>
              <button
                type="button"
                className="px-4 py-2.5 rounded-full bg-white/15 border border-white/30 text-white font-bold text-sm hover:bg-white/25 transition-colors cursor-pointer"
                onClick={() => onNavigate(`#/theory/${startLessonIdx}`)}
              >
                {doneCount > 0 ? 'Оқуды жалғастыру →' : 'Теорияны ашу →'}
              </button>
              <button
                type="button"
                className="px-4 py-2.5 rounded-full bg-white/15 border border-white/30 text-white font-bold text-sm hover:bg-white/25 transition-colors cursor-pointer"
                onClick={() => onNavigate(`#/lab/${startLessonIdx}`)}
              >
                Практикумды ашу →
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="tk-tag">{D.SEC.length} электрондық модуль</span>
              <span className="tk-tag">{N} толық сабақ</span>
              <span className="tk-tag">5 интерактивті ойын</span>
              <span className="tk-tag">{totalTasks} тапсырма</span>
            </div>
          </div>
        </div>

        {/* Frosted White Profile Card */}
        <div className="tk-card flex flex-col justify-between gap-4">
          <div>
            <h2 className="tk-h2">Сіздің оқу профиліңіз</h2>
            <p className="text-sm text-[#526291] mb-3">
              {isCloudUser
                ? isTeacher
                  ? 'Сіз оқытушы режимінде Google аккаунтымен кірдіңіз.'
                  : 'Google аккаунтымен байланған — барлық нәтиже бұлтта сақталады.'
                : 'Google аккаунтсыз кіру белсенді. Оқу кодын (мысалы, О01) енгізіңіз — деректер осы браузерде сақталады.'}
            </p>

            {!isCloudUser && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onSwitchLocalProfile(profileCode);
                }}
                className="flex gap-2 mb-3"
              >
                <input
                  type="text"
                  maxLength={16}
                  value={profileCode}
                  onChange={(e) => setProfileCode(e.target.value)}
                  placeholder="Мысалы: О01"
                  aria-label="Оқу профилінің коды"
                  className="tk-input flex-1 min-w-0"
                />
                <button type="submit" className="tk-btn tk-btn-primary shrink-0">
                  Ашу
                </button>
              </form>
            )}

            <div className="rounded-2xl bg-blue-50/80 border border-blue-100 p-4 space-y-1.5 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-[#526291]">Рөлі:</span>
                <strong className="text-[#0f1b4d] text-right">
                  {isTeacher ? 'Оқытушы' : 'Оқушы'}
                </strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#526291]">Аты-жөні:</span>
                <strong className="text-[#0f1b4d] text-right">{user.name}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#526291]">Тобы:</span>
                <strong className="text-[#0f1b4d] text-right">{user.group || 'О01'}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#526291]">Режим:</span>
                <strong className="text-blue-700 text-right">
                  {isCloudUser ? 'Google бұлттық' : 'Жергілікті профиль'}
                </strong>
              </div>
              {!isTeacher && (
                <>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#526291]">Деңгей / XP:</span>
                    <strong className="text-violet-700 tabular-nums">
                      {getLevelName(progress.pts)} · {progress.pts} XP
                    </strong>
                  </div>
                  <div className="pt-2">
                    <div className="flex justify-between text-xs font-semibold text-[#526291] mb-1 tabular-nums">
                      <span>Курс прогресі</span>
                      <span className="text-blue-700 font-bold">
                        {doneCount}/{N} ({pct}%)
                      </span>
                    </div>
                    <div className="tk-bar !my-0">
                      <span style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {isTeacher ? (
              <button
                type="button"
                className="tk-btn tk-btn-primary flex-1"
                onClick={() => onNavigate('#/teacher')}
              >
                Оқытушы кабинеті · Жұмыстар мен бағалар →
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="tk-btn flex-1"
                  onClick={() => onNavigate('#/progress')}
                >
                  Тапсырған жұмыстар мен бағаларым →
                </button>
                <button
                  type="button"
                  className="tk-btn"
                  onClick={() => onNavigate(`#/tests/${startLessonIdx}`)}
                >
                  Тесттер
                </button>
              </>
            )}
            {!isCloudUser && (
              <button
                type="button"
                className="tk-btn tk-btn-primary"
                onClick={onOpenGoogleLogin}
                title="Оқушы немесе Оқытушы болып Google аккаунтымен кіру"
              >
                Оқушы / Оқытушы · Google
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 6-Section Learning Path */}
      <section>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0f1b4d]">
          Оқу жолы. <span className="text-blue-600">6 бөлім.</span>
        </h2>
        <p className="text-[#526291] text-sm sm:text-base mt-1 mb-2">
          Интерактивті теория, практикалық тапсырмалар, тесттер, әдістемелік ұсынымдар,
          диагностика және электрондық кітапхана жүйелі түрде құрылымдалған.
        </p>

        <div className="tk-path">
          {pathSteps.map((step) => (
            <a
              key={step.title}
              href={step.hash}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(step.hash);
              }}
            >
              <span>{step.title}</span>
              <small>{step.desc}</small>
            </a>
          ))}
        </div>
      </section>

      {/* Original Colorful 10 Modules Grid */}
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0f1b4d]">
            Он модуль. <span className="text-blue-600">Қауіпсіздіктен желіге дейін.</span>
          </h2>
          <button
            type="button"
            className="tk-btn text-xs"
            onClick={() => onNavigate(`#/theory/${startLessonIdx}`)}
          >
            Барлық 30 сабақ →
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-5">
          {D.SEC.map((sec, k) => {
            const firstIdx = firstLessonOf(k);
            const count = D.CNT[k];
            let doneInSec = 0;
            for (let j = 0; j < count; j++) {
              if (progress.done[firstIdx + j]) doneInSec++;
            }
            const pal = MODULE_PALETTE[k % MODULE_PALETTE.length];

            return (
              <a
                key={k}
                href={`#/theory/${firstIdx}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`#/theory/${firstIdx}`);
                }}
                className="group bg-white rounded-[26px] p-2.5 border border-blue-100/90 transition-all duration-300 hover:-translate-y-1.5 flex flex-col no-underline"
                style={{
                  boxShadow: `0 20px 38px -24px ${pal.glow}`,
                }}
              >
                <div
                  className="relative aspect-[5/4] rounded-[18px] overflow-hidden grid place-items-center"
                  style={{
                    background: `linear-gradient(135deg, ${pal.from}, ${pal.to})`,
                  }}
                >
                  <div className="absolute -right-6 -top-8 w-28 h-28 rounded-full bg-white/25 pointer-events-none" />
                  <div className="absolute -left-5 -bottom-9 w-24 h-24 rounded-full bg-white/20 pointer-events-none" />
                  <div className="relative z-0 w-14 h-14 rounded-2xl bg-white/35 border border-white/75 backdrop-blur-sm grid place-items-center text-3xl shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                    <span>{sec[0]}</span>
                  </div>
                  <ModuleHoverSvg moduleIndex={k} accentColor={pal.accent} />
                </div>

                <div className="px-2 pt-3 pb-2 flex-1 flex flex-col">
                  <div className="text-[11px] font-bold tracking-wide text-slate-400 uppercase mb-1">
                    {k + 1}-модуль · {count} сабақ
                  </div>
                  <h3 className="text-sm font-bold text-[#0f1b4d] leading-snug line-clamp-2 mb-3">
                    {sec[1].split('.')[0]}
                  </h3>
                  <div className="mt-auto">
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${(doneInSec / count) * 100}%`,
                          background: `linear-gradient(90deg, ${pal.from}, ${pal.to})`,
                        }}
                      />
                    </div>
                    <div
                      className="mt-1.5 text-xs font-bold tabular-nums"
                      style={{ color: pal.accent }}
                    >
                      {doneInSec} / {count} аяқталды
                    </div>
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* Two Summary Info Cards */}
      <section className="tk-two">
        <div className="tk-card">
          <h2 className="tk-h2">Нені түсіндіре аласыз</h2>
          <ul className="list-disc pl-5 space-y-2 text-[#475569] text-sm sm:text-base">
            <li>Цифрлық қауіпсіздік, жасанды интеллект және Қазақстандағы цифрландыру негіздерін.</li>
            <li>Бұлтты технологиялармен, медиа және 3D модельдеу құралдарымен жұмыс істеуді.</li>
            <li>Алгоритмдеу, Python, Scratch блоктары және кодтағы қателерді жөндеуді.</li>
            <li>IT стартап жобалау және компьютерлік желілердің жұмыс принципін.</li>
          </ul>
        </div>

        <div className="tk-card flex flex-col justify-between gap-4">
          <div>
            <h2 className="tk-h2">Тәжірибелік бағыт</h2>
            <p className="text-[#475569] text-sm sm:text-base mb-3">
              Платформадағы барлық 30 сабақ толық дәріспен, қазақша дыбыстаумен, виртуалды
              зертханамен, 5 түрлі тапсырмамен және 10 сұрақтық тексерумен қамтылған.
            </p>
            <p className="text-xs text-[#64748b]">
              Интерактивті 3D модельдеу мен зертханалар браузерде тікелей жұмыс істейді. Оқу
              прогресі жергілікті профильде (немесе қаласаңыз Google аккаунтымен бұлтта) сақталады.
            </p>
          </div>
          <div>
            <a
              href="#/guide"
              className="text-blue-700 font-bold underline underline-offset-4 text-sm"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#/guide');
              }}
            >
              Сабақты қалай өткізуге болады →
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
