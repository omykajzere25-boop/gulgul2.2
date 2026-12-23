import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Flame, KeyRound, MailWarning, RotateCcw, ShieldCheck, Zap } from 'lucide-react';

export interface Module1SimState11 {
  glareFixed: boolean;
  overloadFixed: boolean;
  wetHandsFixed: boolean;
  postureFixed: boolean;
  eyeBreakDone: boolean;
  emergencyHandled: boolean;
  log: string[];
}

export interface Module1SimState12 {
  caseDecisions: Record<number, 'safe' | 'phishing'>;
  activeCaseIdx: number;
  passwordInput: string;
  twoFaVerified: boolean;
  twoFaCodeInput: string;
}

export const INITIAL_SIM_11: Module1SimState11 = {
  glareFixed: false,
  overloadFixed: false,
  wetHandsFixed: false,
  postureFixed: false,
  eyeBreakDone: false,
  emergencyHandled: false,
  log: ['Компьютер кабинетіндегі 6 қауіп-қатерді тексеріп, жойыңыз.'],
};

export const INITIAL_SIM_12: Module1SimState12 = {
  caseDecisions: {},
  activeCaseIdx: 0,
  passwordInput: '',
  twoFaVerified: false,
  twoFaCodeInput: '',
};

interface PhishingCase {
  id: number;
  sender: string;
  subject: string;
  url: string;
  body: string;
  correct: 'safe' | 'phishing';
  clue: string;
}

export const PHISHING_CASES: PhishingCase[] = [
  {
    id: 0,
    sender: 'security@kasp1-verify-kz.xyz',
    subject: 'ШҰҒЫЛ! Картаңыз 10 минутта бұғатталады!',
    url: 'http://kasp1-verify-kz.xyz/login',
    body: 'Құрметті клиент, дереу PIN-код пен SMS-кодты енгізіп растаңыз, әйтпесе шотыңыз жабылады.',
    correct: 'phishing',
    clue: 'Домен жалған (kasp1 орнына цифр 1, .xyz, HTTP), шұғыл қысым және PIN/SMS сұралуда.',
  },
  {
    id: 1,
    sender: 'noreply@edu.college.edu.kz',
    subject: 'Информатика пәнінен 1-модуль материалдары',
    url: 'https://portal.college.edu.kz/course/1',
    body: '1.1 және 1.2 сабақтарының дәріс конспектісі ресми оқу порталына жүктелді.',
    correct: 'safe',
    clue: 'Ресми .edu.kz домені, HTTPS хаттамасы және құпия сөз немесе карта деректері сұралмайды.',
  },
  {
    id: 2,
    sender: 'prize-winner@bonus-giveaway.top',
    subject: 'Сіз жаңа смартфон ұтып алдыңыз!',
    url: 'https://bit.ly/claim-gift-now99',
    body: 'Жүлдені алу үшін ЖСН мен банк картасының CVV кодын төмендегі формаға жазыңыз.',
    correct: 'phishing',
    clue: 'Күмәнді .top домені, қысқартылған сілтеме және ЖСН мен CVV сұрайтын алаяқтық.',
  },
  {
    id: 3,
    sender: 'curator@mektep-info.kz',
    subject: 'Сынып сағатының кестесі өзгерді',
    url: 'https://mektep-info.kz/schedule',
    body: 'Ертең сағат 10:00-де 204-кабинетте ашық сабақ өтеді. Құралдарыңызды дайындаңыз.',
    correct: 'safe',
    clue: 'Құпия ақпарат сұрамайды, ресми мектеп домені және HTTPS қорғанысы бар.',
  },
];

export function evaluatePassword(pwd: string) {
  const lenOk = pwd.length >= 12;
  const upperOk = /[A-ZА-ЯӘҒҚҢӨҰҮҺІ]/.test(pwd);
  const digitOk = /\d/.test(pwd);
  const symbolOk = /[^A-Za-zА-Яа-яӘәҒғҚқҢңӨөҰұҮүҺһІі0-9\s]/.test(pwd);
  const count = [lenOk, upperOk, digitOk, symbolOk].filter(Boolean).length;
  return { lenOk, upperOk, digitOk, symbolOk, count, isStrong: count === 4 };
}

export function Module1SimStage11({
  state,
  onChange,
}: {
  state: Module1SimState11;
  onChange: (next: Module1SimState11) => void;
}) {
  const fixedCount = [
    state.glareFixed,
    state.overloadFixed,
    state.wetHandsFixed,
    state.postureFixed,
    state.eyeBreakDone,
    state.emergencyHandled,
  ].filter(Boolean).length;

  const toggleHazard = (key: keyof Omit<Module1SimState11, 'log'>, message: string) => {
    const nextVal = !state[key];
    onChange({
      ...state,
      [key]: nextVal,
      log: [nextVal ? `✓ ${message}` : `↺ Қайта күйге келтірілді`, ...state.log].slice(0, 4),
    });
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-blue-200 bg-[#0b1536] p-4 overflow-x-auto">
        <svg
          viewBox="0 0 600 290"
          className="w-full h-auto min-w-[440px]"
          role="img"
          aria-label="1.1-сабақ: Жұмыс орны және электр қауіпсіздігі симуляторы"
        >
          {/* Room Floor */}
          <rect x="0" y="235" width="600" height="55" fill="#172554" />
          {/* Desk */}
          <rect x="130" y="155" width="320" height="16" rx="4" fill="#d4a373" />
          <rect x="155" y="171" width="14" height="68" fill="#475569" />
          <rect x="410" y="171" width="14" height="68" fill="#475569" />

          {/* Window / Lighting Glare */}
          <g
            className="cursor-pointer"
            onClick={() =>
              toggleHazard('glareFixed', 'Жарық бүйірден реттелді — экран шағылысы жойылды.')
            }
          >
            <rect
              x="22"
              y="26"
              width="86"
              height="108"
              rx="8"
              fill={state.glareFixed ? '#0ea5e9' : '#fef08a'}
              stroke="#e2e8f0"
              strokeWidth="3"
            />
            <text x="65" y="74" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="800">
              {state.glareFixed ? 'Бүйірлік' : 'Қатты'}
            </text>
            <text x="65" y="92" textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="800">
              {state.glareFixed ? 'жарық ✓' : 'шағылыс!'}
            </text>
          </g>

          {/* Monitor */}
          <g
            className="cursor-pointer"
            onClick={() =>
              toggleHazard('eyeBreakDone', '«20-20-20» көз жаттығуы орындалды.')
            }
          >
            <rect
              x="225"
              y="62"
              width="135"
              height="82"
              rx="8"
              fill="#0f172a"
              stroke={state.glareFixed ? '#38bdf8' : '#facc15'}
              strokeWidth="3"
            />
            <rect
              x="284"
              y="144"
              width="18"
              height="13"
              fill="#475569"
            />
            <text x="292" y="100" textAnchor="middle" fill="#e0f2fe" fontSize="12" fontWeight="700">
              {state.eyeBreakDone ? 'Көз демалды ✓' : 'Экран (20-20-20)'}
            </text>
            <text x="292" y="120" textAnchor="middle" fill="#7dd3fc" fontSize="10">
              50–70 см қашықтық
            </text>
          </g>

          {/* Posture / Chair */}
          <g
            className="cursor-pointer"
            onClick={() =>
              toggleHazard('postureFixed', 'Отыру қалпы 90° бұрышқа түзетілді.')
            }
          >
            <rect
              x="386"
              y="102"
              width="72"
              height="120"
              rx="12"
              fill={state.postureFixed ? '#065f46' : '#78350f'}
              stroke={state.postureFixed ? '#34d399' : '#fbbf24'}
              strokeWidth="2.5"
            />
            <text x="422" y="156" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="800">
              {state.postureFixed ? 'Қалып 90° ✓' : 'Бүкірею!'}
            </text>
            <text x="422" y="174" textAnchor="middle" fill="#e2e8f0" fontSize="10">
              Отыру қалпы
            </text>
          </g>

          {/* Power Strip / Overload */}
          <g
            className="cursor-pointer"
            onClick={() =>
              toggleHazard('overloadFixed', 'Артық жүктеме ажыратылды, розетка босатылды.')
            }
          >
            <rect
              x="160"
              y="208"
              width="124"
              height="34"
              rx="8"
              fill={state.overloadFixed ? '#064e3b' : '#7f1d1d'}
              stroke={state.overloadFixed ? '#34d399' : '#f87171'}
              strokeWidth="2.5"
            />
            <text x="222" y="229" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">
              {state.overloadFixed ? 'Розетка қауіпсіз ✓' : '⚡ Артық жүктеме!'}
            </text>
          </g>

          {/* Wet Hands Warning */}
          <g
            className="cursor-pointer"
            onClick={() =>
              toggleHazard('wetHandsFixed', 'Қол құрғатылды — ылғалмен ұстауға тыйым салынды.')
            }
          >
            <rect
              x="485"
              y="42"
              width="96"
              height="74"
              rx="10"
              fill={state.wetHandsFixed ? '#064e3b' : '#1e3a8a'}
              stroke={state.wetHandsFixed ? '#34d399' : '#38bdf8'}
              strokeWidth="2.5"
            />
            <text x="533" y="76" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">
              {state.wetHandsFixed ? 'Қол құрғақ ✓' : '💧 Ылғал қол'}
            </text>
            <text x="533" y="96" textAnchor="middle" fill="#bae6fd" fontSize="10">
              Сымға жақындама!
            </text>
          </g>

          {/* Smoke / Spark Emergency Box */}
          <g
            className="cursor-pointer"
            onClick={() =>
              toggleHazard('emergencyHandled', 'Түтін/ұшқын: Қуат өшіріліп, мұғалімге хабарланды!')
            }
          >
            <rect
              x="485"
              y="142"
              width="96"
              height="80"
              rx="10"
              fill={state.emergencyHandled ? '#064e3b' : '#7f1d1d'}
              stroke={state.emergencyHandled ? '#34d399' : '#fb7185'}
              strokeWidth="2.5"
            />
            <text x="533" y="177" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="800">
              {state.emergencyHandled ? 'Апат тоқталды ✓' : '🔥 Ұшқын / Түтін'}
            </text>
            <text x="533" y="197" textAnchor="middle" fill="#fecdd3" fontSize="10">
              Өшіру + Хабарлау
            </text>
          </g>
        </svg>
      </div>

      <div className="rounded-xl bg-blue-50/80 border border-blue-100 p-3.5 text-xs space-y-1.5">
        <div className="flex items-center justify-between font-extrabold text-[#0f1b4d]">
          <span>Жойылған қауіптер: {fixedCount} / 6</span>
          <span className="tabular-nums text-blue-700">{Math.round((fixedCount / 6) * 100)}%</span>
        </div>
        <div className="space-y-1 text-slate-700">
          {state.log.map((entry, i) => (
            <div key={i}>{entry}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Module1SimControls11({
  state,
  alreadyAwarded,
  canAward,
  onChange,
  onAwardXp,
}: {
  state: Module1SimState11;
  alreadyAwarded: boolean;
  canAward: boolean;
  onChange: (next: Module1SimState11) => void;
  onAwardXp: () => void;
}) {
  const items: {
    key: keyof Omit<Module1SimState11, 'log'>;
    label: string;
    hint: string;
    icon: typeof Zap;
  }[] = [
    {
      key: 'glareFixed',
      label: 'Бүйірлік жарық орнату',
      hint: 'Жарық сол жақ бүйірден түсуі тиіс.',
      icon: AlertTriangle,
    },
    {
      key: 'postureFixed',
      label: 'Отыру қалпын (90°) түзету',
      hint: 'Арқа тік, тізе мен шынтақ 90° бұрышта.',
      icon: ShieldCheck,
    },
    {
      key: 'eyeBreakDone',
      label: '«20-20-20» көз үзілісі',
      hint: 'Әр 20 мин сайын 20 сек 6 м қашықтыққа қарау.',
      icon: CheckCircle2,
    },
    {
      key: 'overloadFixed',
      label: 'Артық розетка жүктемесін алу',
      hint: 'Бір розеткаға артық құрылғы қосу өрт қаупін тудырады.',
      icon: Zap,
    },
    {
      key: 'wetHandsFixed',
      label: 'Ылғал қолмен ұстамау',
      hint: 'Электр құрылғысын тек құрғақ қолмен қосу керек.',
      icon: Zap,
    },
    {
      key: 'emergencyHandled',
      label: 'Ұшқын/түтін кезіндегі әрекет',
      hint: 'Құрылғыны дереу өшіріп, мұғалімге хабарлау.',
      icon: Flame,
    },
  ];

  const allDone = items.every((it) => state[it.key]);

  return (
    <div className="space-y-2.5 text-xs">
      <div className="font-extrabold text-[#0f1b4d]">Қауіпсіздік әрекеттері:</div>
      <div className="space-y-1.5">
        {items.map((it) => {
          const active = state[it.key];
          const Icon = it.icon;
          return (
            <button
              key={it.key}
              type="button"
              onClick={() =>
                onChange({
                  ...state,
                  [it.key]: !active,
                  log: [!active ? `✓ ${it.label}` : `↺ ${it.label} өшірілді`, ...state.log].slice(0, 4),
                })
              }
              className={`w-full text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                active
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 font-bold">
                <span className="inline-flex items-center gap-1.5">
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{it.label}</span>
                </span>
                <span>{active ? '✓' : 'Орындау'}</span>
              </div>
              <div className="text-[11px] text-slate-600 mt-0.5">{it.hint}</div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          onClick={() => onChange(INITIAL_SIM_11)}
          className="tk-btn text-xs !py-2 !px-3"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Қалпына келтіру</span>
        </button>
        <button
          type="button"
          disabled={!allDone || !canAward || alreadyAwarded}
          onClick={onAwardXp}
          className="tk-btn tk-btn-primary text-xs !py-2 !px-3 flex-1 disabled:opacity-55"
        >
          <span>
            {alreadyAwarded
              ? 'Симулятор орындалды (+30 XP)'
              : allDone
              ? 'Нәтижені тапсыру (+30 XP)'
              : 'Барлық 6 тармақты орындаңыз'}
          </span>
        </button>
      </div>
    </div>
  );
}

export function Module1SimStage12({
  state,
  onChange,
}: {
  state: Module1SimState12;
  onChange: (next: Module1SimState12) => void;
}) {
  const curCase = PHISHING_CASES[state.activeCaseIdx] || PHISHING_CASES[0];
  const decision = state.caseDecisions[curCase.id];
  const isCorrect = decision === curCase.correct;
  const pwdEval = evaluatePassword(state.passwordInput);

  return (
    <div className="space-y-4">
      {/* Phishing Inspector Card */}
      <div className="rounded-2xl border border-blue-200 bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-700">
            <MailWarning className="w-4 h-4" />
            <span>Фишингті анықтау симуляторы ({curCase.id + 1}/{PHISHING_CASES.length})</span>
          </div>
          <div className="flex gap-1">
            {PHISHING_CASES.map((c, idx) => {
              const dec = state.caseDecisions[c.id];
              const ok = dec === c.correct;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onChange({ ...state, activeCaseIdx: idx })}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                    state.activeCaseIdx === idx
                      ? 'bg-blue-600 text-white border-blue-600'
                      : dec
                      ? ok
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-rose-50 border-rose-300 text-rose-800'
                      : 'bg-slate-50 border-blue-200 text-[#0f1b4d]'
                  }`}
                >
                  #{idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5 text-xs">
          <div>
            <span className="text-slate-500 font-semibold">Жіберуші: </span>
            <code className="font-mono text-[#0f1b4d] font-bold">{curCase.sender}</code>
          </div>
          <div>
            <span className="text-slate-500 font-semibold">Тақырып: </span>
            <strong className="text-[#0f1b4d]">{curCase.subject}</strong>
          </div>
          <div>
            <span className="text-slate-500 font-semibold">Сілтеме (URL): </span>
            <code className="font-mono text-blue-700 underline">{curCase.url}</code>
          </div>
          <p className="text-sm text-slate-800 pt-1 leading-relaxed">{curCase.body}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              onChange({
                ...state,
                caseDecisions: { ...state.caseDecisions, [curCase.id]: 'safe' },
              })
            }
            className={`tk-btn text-xs !py-2 !px-4 ${
              decision === 'safe' ? 'tk-btn-primary' : ''
            }`}
          >
            Қауіпсіз хат
          </button>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...state,
                caseDecisions: { ...state.caseDecisions, [curCase.id]: 'phishing' },
              })
            }
            className={`tk-btn text-xs !py-2 !px-4 ${
              decision === 'phishing' ? 'bg-rose-600 text-white border-rose-600' : ''
            }`}
          >
            Фишинг / Алаяқтық
          </button>
        </div>

        {decision && (
          <div
            className={`rounded-xl p-3 border text-xs font-semibold ${
              isCorrect
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            {isCorrect ? '✓ Дұрыс! ' : '✕ Қате. '}
            {curCase.clue}
          </div>
        )}
      </div>

      {/* Password & 2FA Lab */}
      <div className="rounded-2xl border border-blue-200 bg-white p-4 space-y-3">
        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-700">
          <KeyRound className="w-4 h-4" />
          <span>Күшті құпия сөз және 2FA сынағы</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#0f1b4d]">
              Күшті құпия сөз құрастырыңыз:
            </label>
            <input
              type="text"
              value={state.passwordInput}
              onChange={(e) => onChange({ ...state, passwordInput: e.target.value })}
              placeholder="Мысалы: Aq7!xR2#mLp9"
              className="tk-input w-full text-xs font-mono"
            />
            <div className="grid grid-cols-2 gap-1 text-[11px]">
              <span className={pwdEval.lenOk ? 'text-emerald-700 font-bold' : 'text-slate-500'}>
                {pwdEval.lenOk ? '✓' : '○'} 12+ таңба
              </span>
              <span className={pwdEval.upperOk ? 'text-emerald-700 font-bold' : 'text-slate-500'}>
                {pwdEval.upperOk ? '✓' : '○'} Бас әріп
              </span>
              <span className={pwdEval.digitOk ? 'text-emerald-700 font-bold' : 'text-slate-500'}>
                {pwdEval.digitOk ? '✓' : '○'} Сан
              </span>
              <span className={pwdEval.symbolOk ? 'text-emerald-700 font-bold' : 'text-slate-500'}>
                {pwdEval.symbolOk ? '✓' : '○'} Арнайы символ
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#0f1b4d]">
              2FA (Екі факторлы код: <code className="text-blue-700">482910</code>):
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={state.twoFaCodeInput}
                onChange={(e) => {
                  const val = e.target.value.trim();
                  onChange({
                    ...state,
                    twoFaCodeInput: val,
                    twoFaVerified: val === '482910',
                  });
                }}
                placeholder="482910"
                className="tk-input flex-1 text-xs font-mono"
              />
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...state,
                    twoFaCodeInput: '482910',
                    twoFaVerified: true,
                  })
                }
                className="tk-btn text-xs !py-2 !px-3 shrink-0"
              >
                Кодты алу
              </button>
            </div>
            <div className={`text-xs font-bold ${state.twoFaVerified ? 'text-emerald-700' : 'text-slate-500'}`}>
              {state.twoFaVerified ? '✓ 2FA растау сәтті өтті!' : 'Растау кодын енгізіңіз'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Module1SimControls12({
  state,
  alreadyAwarded,
  canAward,
  onChange,
  onAwardXp,
}: {
  state: Module1SimState12;
  alreadyAwarded: boolean;
  canAward: boolean;
  onChange: (next: Module1SimState12) => void;
  onAwardXp: () => void;
}) {
  const solvedCases = PHISHING_CASES.filter((c) => state.caseDecisions[c.id] === c.correct).length;
  const pwdEval = evaluatePassword(state.passwordInput);
  const allReady = solvedCases === PHISHING_CASES.length && pwdEval.isStrong && state.twoFaVerified;

  return (
    <div className="space-y-3 text-xs">
      <div className="font-extrabold text-[#0f1b4d]">Тапсырма прогресі:</div>
      <div className="space-y-1.5 bg-white rounded-xl p-3 border border-blue-100">
        <div className="flex justify-between font-bold">
          <span>Фишинг кейстері:</span>
          <span className={solvedCases === PHISHING_CASES.length ? 'text-emerald-700' : 'text-blue-700'}>
            {solvedCases} / {PHISHING_CASES.length}
          </span>
        </div>
        <div className="flex justify-between font-bold">
          <span>Күшті құпия сөз:</span>
          <span className={pwdEval.isStrong ? 'text-emerald-700' : 'text-slate-500'}>
            {pwdEval.isStrong ? 'Дайын ✓' : `${pwdEval.count}/4 шарт`}
          </span>
        </div>
        <div className="flex justify-between font-bold">
          <span>2FA растау:</span>
          <span className={state.twoFaVerified ? 'text-emerald-700' : 'text-slate-500'}>
            {state.twoFaVerified ? 'Расталды ✓' : 'Күтілуде'}
          </span>
        </div>
      </div>

      <p className="text-slate-600 leading-relaxed bg-white rounded-xl p-3 border border-blue-100">
        Кеңес: Сілтемедегі домен атауын, HTTPS белгісін тексеріңіз. Әр сервис үшін бөлек 12+ таңбалы
        құпия сөз бен 2FA қолданыңыз.
      </p>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onChange(INITIAL_SIM_12)}
          className="tk-btn text-xs !py-2 !px-3"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Тазалау</span>
        </button>
        <button
          type="button"
          disabled={!allReady || !canAward || alreadyAwarded}
          onClick={onAwardXp}
          className="tk-btn tk-btn-primary text-xs !py-2 !px-3 flex-1 disabled:opacity-55"
        >
          <span>
            {alreadyAwarded
              ? 'Симулятор орындалды (+30 XP)'
              : allReady
              ? 'Нәтижені тапсыру (+30 XP)'
              : 'Барлық тексерісті аяқтаңыз'}
          </span>
        </button>
      </div>
    </div>
  );
}
