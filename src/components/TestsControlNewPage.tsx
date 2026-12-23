import { useEffect, useMemo, useRef, useState } from 'react';
import {
  D,
  L,
  N,
  firstLessonOf,
  getLevelName,
  gradeLabel,
  lessonNum,
  lessonTaskCount,
  secOf,
  shuffle,
} from '../utils/storage';
import type {
  UserProgress,
  UserSession,
  WorkAnswerItem,
  WorkSubmitPayload,
} from '../types/curriculum';
import { LESSON21_CASES } from '../data/lesson21Content';
import { LESSON22_CASES } from '../data/lesson22Content';
import { LESSON32_CASES } from '../data/lesson32Content';
import { LESSON42_CASES } from '../data/lesson42Content';
import { LESSON52_CASES } from '../data/lesson52Content';
import { LESSON62_CASES } from '../data/lesson62Content';
import { LESSON72_CASES } from '../data/lesson72Content';
import { LESSON82_CASES } from '../data/lesson82Content';
import { LESSON92_CASES } from '../data/lesson92Content';
import { LESSON102_CASES } from '../data/lesson102Content';
import { LESSON23_CASES } from '../data/lesson23Content';
import { LESSON33_CASES } from '../data/lesson33Content';
import { LESSON34_CASES } from '../data/lesson34Content';
import { LESSON41_CASES } from '../data/lesson41Content';
import { LESSON51_CASES } from '../data/lesson51Content';
import { LESSON53_CASES } from '../data/lesson53Content';
import { LESSON61_CASES } from '../data/lesson61Content';
import { SelfTestTab } from './SelfTestTab';
import { TasksTab } from './TasksTab';
import { ModuleLessonSelector, TwoZoneWorkspace } from './ModuleLessonSelector';

type TestsTabId = 'leveled_tests' | 'cases' | 'auto_feedback';
type TestSubView = 'tasks' | 'lesson_test' | 'diag';

interface SituationalCase {
  id: string;
  title: string;
  scenario: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}

const LESSON11_CASES: SituationalCase[] = [
  {
    id: 'c11_1',
    title: 'Кейс 1. «Бағдарламалау зертханасындағы бас ауруы»',
    scenario:
      'Колледж студенті Арман 3 сағат бойы Python-да код жазды. Сабақ соңында оның мойны ауырып, көзі қызарып кетті. Тексеру кезінде: терезе оның оң жағында әрі сәл артта орналасқан, монитор көзден 40 см қашықтықта, ал тінтуір пернетақтадан 35 см алшақ жатыр. Арманның шаршауының 3 негізгі эргономикалық себебін атап, дұрыс түзету жоспарын таңдаңыз:',
    options: [
      'Тек экран жарықтығын төмендетіп, кофе ішу жеткілікті',
      '1) Табиғи жарық сол жақтан түсуі үшін үстелді бұру; 2) Мониторды 60–70 см қашықтыққа және көз деңгейіне қою; 3) Тінтуірді пернетақта жанына жылжытып, мойын/көз жаттығуларын жасау',
      'Орындықты барынша биік көтеріп, мониторды 100 см алысқа қою',
    ],
    correctIdx: 1,
    explanation:
      'Оң жақ/артқы терезе экранда жарқыл тудырады, 40 см қашықтық көзге және мойынға салмақ түсіреді, ал алшақ тінтуір білекті шаршатады. Дұрыс шешім: сол жақтық жарық, 60–70 см, жақын тінтуір және үзіліс жаттығулары.',
  },
  {
    id: 'c11_2',
    title: 'Кейс 2. «Коворкингтегі ашық экран»',
    scenario:
      'Болашақ IT-маман Айгерім колледж коворкингінде банктік қосымша коды мен тест құпиясөздерімен жұмыс істеуде. Оның артында дәліз бар, ал монитор дәлізге қарай бұрылған және терезе дәл артта орналасқан. Үзіліске кеткенде ол экранды өшірмей кетті. Мұнда қандай эргономикалық және ақпараттық қауіпсіздік қателері жіберілді?',
    options: [
      'Ешқандай қате жоқ, коворкингте бәрі сенімді',
      'Артқы терезе экранда жарқыл тудырып көзді шаршатады, дәлізге қараған экраннан құпия деректер көрінеді, ал сессияны бұғаттамау деректердің таралу қаупін тудырады — үстелді терезе сол жақта болатындай бұрып, үзілісте Win+L арқылы бұғаттау қажет',
      'Тек пернетақтаны ауыстыру жеткілікті',
    ],
    correctIdx: 1,
    explanation:
      'Физикалық эргономика мен ақпараттық гигиена өзара байланысты: артқы жарық шағылыс тудырады, ашық экран бөгде көзге құпиясөз бен кодты көрсетеді, ал үзілісте компьютерді бұғаттау — кәсіби стандарт.',
  },
];

const MODULE_CASES: Record<number, SituationalCase[]> = {
  0: [
    {
      id: 'c0_1',
      title: 'Фишинг және күдікті сілтеме',
      scenario:
        'Студенттің поштасына «Университет порталының паролін 10 минут ішінде жаңартыңыз» деген хат келді, сілтеме домені — portal-login-kz.xyz. Қандай әрекет дұрыс?',
      options: [
        'Сілтемеге кіріп, паролді тез ауыстыру',
        'Хатты ашпай, доменді тексеріп, ресми порталға браузер арқылы өзі кіру және IT бөліміне хабарлау',
        'Хатты топ чатына бәріне жіберу',
      ],
      correctIdx: 1,
      explanation:
        'Бұл — фишинг шабуылының белгісі (қысқа уақытпен қысым жасау, бөгде домен). Ресми сайтқа тек тексерілген мекенжай арқылы кіру қажет.',
    },
    {
      id: 'c0_2',
      title: 'Жұмыс орнының эргономикасы',
      scenario:
        'Кабинетте монитор терезеге қарсы тұрғандықтан экранда қатты шағылыс пайда болды, ал экран көз деңгейінен төмен орналасқан. Не өзгерту керек?',
      options: [
        'Экран жарықтығын 100%-ға қою жеткілікті',
        'Мониторды терезеге сол жағынан бүйірлей қойып, жоғарғы жиегін көз деңгейіне келтіру (60–70 см)',
        'Орындықты барынша төмен түсіру',
      ],
      correctIdx: 1,
      explanation:
        'Сол жақтан түсетін бүйірлік жарық шағылысты жояды, ал көз деңгейіндегі 60–70 см қашықтық мойын мен көру жүйесіне түсетін жүктемені азайтады.',
    },
  ],
  1: [
    {
      id: 'c1_1',
      title: 'ЖИ нәтижесін фактімен тексеру',
      scenario:
        'ЖИ көмекшісі заң бабы мен статистикалық цифрларды сенімді түрде жазып берді, бірақ дереккөз сілтемесі көрсетілмеген. Практикада не істеу керек?',
      options: [
        'Мәтінді тексермей бірден есепке қосу',
        'Цифрлар мен сілтемелерді ресми дереккөздерден (стандарттар, статистика базасы) тексеру',
        'Басқа ЖИ-ден тағы сұрап, соған сену',
      ],
      correctIdx: 1,
      explanation:
        'Генеративті ЖИ модельдері кейде шындыққа сәйкес келмейтін дерек (галлюцинация) құрастырады, сондықтан ресми дереккөзбен верификация міндетті.',
    },
    {
      id: 'c1_2',
      title: 'Мемлекеттік цифрлық сервис қауіпсіздігі',
      scenario:
        'Азаматтық қызметті онлайн алу үшін ЭЦҚ кілтін ортақ компьютерге көшіріп қалдыруға бола ма?',
      options: [
        'Иә, келесі жолы тез кіру үшін ыңғайлы',
        'Жоқ, ЭЦҚ жеке кілтін ортақ компьютерде сақтауға болмайды; жұмыстан соң өшіріп, сессиядан шығу керек',
        'Тек папка атын жасырып қойса жеткілікті',
      ],
      correctIdx: 1,
      explanation:
        'ЭЦҚ заңдық күшке ие жеке цифрлық қолтаңба болғандықтан, оны қорғалған жеке тасымалдаушыда сақтау және бөгде құрылғыда қалдырмау талап етіледі.',
    },
  ],
  2: [
    {
      id: 'c2_1',
      title: 'Бұлттық құжаттағы қолжетімділік құқығы',
      scenario:
        'Команда 20 адаммен ортақ есеп жүргізеді, бірақ барлығына «Редактор» құқығы берілгендіктен негізгі формулалар кездейсоқ өшіп қалған. Дұрыс шешім қандай?',
      options: [
        'Сілтемені бәріне ашық қалдырып, чатта ескерту жазу',
        'Жетекшілерге «Редактор», бақылаушыларға «Көру/Түсініктеме» рөлін беріп, нұсқалар тарихын қалпына келтіру',
        'Құжатты өшіріп, басынан жазу',
      ],
      correctIdx: 1,
      explanation:
        'Ең аз артықшылық қағидаты бойынша тек жауаптыларға өңдеу құқығы беріледі, ал бұлттағы нұсқалар тарихы (Version History) деректі лезде қайтарады.',
    },
  ],
  3: [
    {
      id: 'c3_1',
      title: 'Бейне және медиа авторлық құқығы',
      scenario:
        'Оқу бейнеролигіне фондық музыка мен суреттер таңдау керек. Қандай ресурстарды заңды түрде қолданған жөн?',
      options: [
        'Іздеуден табылған кез келген танымал әнді',
        'Creative Commons (CC0 / CC-BY) немесе роялти-фри лицензиялы материалдарды, дереккөзін көрсете отырып',
        'Бейнеге су белгісі бар суретті қиып қою',
      ],
      correctIdx: 1,
      explanation:
        'Авторлық құқықты сақтау үшін ашық лицензиялы (Creative Commons) немесе өзіңіз жасаған медиаресурстарды пайдалану қажет.',
    },
  ],
  4: [
    {
      id: 'c4_1',
      title: '3D модель полигондарын оңтайландыру',
      scenario:
        'Оқу веб-қосымшасында 3D агрегат баяу ашылады, себебі модель 1,5 миллион полигоннан тұрады. Қалай оңтайландыруға болады?',
      options: [
        'Барлық текстураны 8K-ға көтеру',
        'Ретопология (Low-poly / LOD) жасап, артық полигондарды азайту және текстураны сығу',
        'Модельді суретке ауыстыру',
      ],
      correctIdx: 1,
      explanation:
        'Веб пен интерактивті симуляторларда жылдам рендеринг үшін оңтайлы полигон саны (LOD) және ықшам текстуралар қолданылады.',
    },
  ],
  5: [
    {
      id: 'c5_1',
      title: 'Интерфейстегі контраст және оқылуы',
      scenario:
        'Оқу сайтында ақ фонға ашық сұр қаріппен (11 px) нұсқау жазылған, соңғы қатардағы студенттер оны оқи алмай отыр. Не істеу керек?',
      options: [
        'Бетке анимация қосу',
        'WCAG стандартына сай жоғары контраст (≥4.5:1) және ірі шрифт қолдану',
        'Фонды қызыл түске бояу',
      ],
      correctIdx: 1,
      explanation:
        'Білім беру интерфейсінде анық типографика, жеткілікті контраст және «Ірі мәтін» режимі ақпаратты жылдам қабылдауды қамтамасыз етеді.',
    },
  ],
  6: [
    {
      id: 'c6_1',
      title: 'Алгоритмдегі шексіз цикл қатесі',
      scenario:
        'Python бағдарламасында `while x > 0:` циклі тоқтамай ілініп қалды, өйткені цикл ішінде `x` айнымалысы өзгермейді. Бұл қандай ақау?',
      options: [
        'Синтаксистік қате (SyntaxError)',
        'Логикалық қате — тоқтау шартына апаратын қадам жазылмаған',
        'Компьютер жады бұзылған',
      ],
      correctIdx: 1,
      explanation:
        'Цикл шарты әр қадамда жалған мәнге жақындауы тиіс (мысалы, `x -= 1`), әйтпесе бағдарлама шексіз циклге түседі.',
    },
  ],
  7: [
    {
      id: 'c7_1',
      title: 'Мобильді қосымша рұқсаттары',
      scenario:
        'Қарапайым «Калькулятор» мобильді қосымшасы орнату кезінде контактілерге, микрофонға және геолокацияға рұқсат сұрайды. Бұл дұрыс па?',
      options: [
        'Иә, барлық қосымшаға барлық рұқсат керек',
        'Жоқ, функционалға қатысы жоқ артық рұқсаттарды сұрау — деректер құпиялылығына қауіп',
        'Тек геолокацияны қосса болады',
      ],
      correctIdx: 1,
      explanation:
        'Мобильді әзірлеуде тек қолданбаның негізгі қызметіне қажетті минималды рұқсаттар ғана сұралады.',
    },
  ],
  8: [
    {
      id: 'c8_1',
      title: 'IT стартапта MVP тексеру',
      scenario:
        'Команда 6 ай бойы күрделі платформа жасап, бірақ бірде-бір қолданушыдан пікір алмаған. Іске қосқанда өнім сұранысқа ие болмады. Қай қадам жіберілді?',
      options: [
        'Логотип түсі дұрыс таңдалмаған',
        'Минималды өміршең өнім (MVP) жасап, ерте кезеңде нақты пайдаланушылармен гипотезаны тексеру',
        'Жарнама бюджетін 10 есе көбейту',
      ],
      correctIdx: 1,
      explanation:
        'Стартап әдістемесінде алдымен шағын MVP нұсқасымен нарық сұранысы мен пайдаланушы қажеттілігі тексеріледі.',
    },
  ],
  9: [
    {
      id: 'c9_1',
      title: 'Желідегі порт бұғатталуын диагностикалау',
      scenario:
        'Клиент серверге ping жіберсе жауап бар, бірақ веб-қосымша (HTTPS 443-порт) ашылмай тұр. Ең ықтимал себеп қандай?',
      options: [
        'Монитор кабелі ажыраған',
        'Брандмауэр (Firewall) 443-порт трафигін бұғаттап тұр немесе веб-сервер іске қосылмаған',
        'Тінтуір дұрыс істемейді',
      ],
      correctIdx: 1,
      explanation:
        'ICMP (ping) өтіп, бірақ нақты порт ашылмаса, брандмауэр ережесін немесе тиісті сервис портын тексеру қажет.',
    },
  ],
};

export function TestsControlNewPage({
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
  const safeIndex = lessonIndex >= 0 && lessonIndex < N ? lessonIndex : 0;
  const lesson = L[safeIndex];
  const k = secOf(safeIndex);

  const [activeTab, setActiveTab] = useState<TestsTabId>('leveled_tests');
  const [subView, setSubView] = useState<TestSubView>(mode === 'diag' ? 'diag' : 'tasks');
  const [levelFilter, setLevelFilter] = useState<'all' | 0 | 1 | 2>('all');

  // Entrance diagnostic state (preserved)
  const [diagAttempt, setDiagAttempt] = useState(0);
  const [diagStep, setDiagStep] = useState(0);
  const [diagPicked, setDiagPicked] = useState<number | null>(null);
  const [diagCorrect, setDiagCorrect] = useState(0);
  const diagLogRef = useRef<WorkAnswerItem[]>([]);

  // Situational cases state
  const [caseChoices, setCaseChoices] = useState<Record<string, number>>({});
  const [caseChecked, setCaseChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (mode === 'diag') {
      setActiveTab('leveled_tests');
      setSubView('diag');
    } else if (subView === 'diag') {
      setSubView('tasks');
    }
  }, [mode]);

  const moduleLessons = useMemo(
    () =>
      L.map((item, idx) => ({ item, idx })).filter(({ idx }) => secOf(idx) === k),
    [k]
  );

  const diagQuestions = useMemo(() => {
    const pool = D.SEC.map((sec, secIdx) => {
      const idx = firstLessonOf(secIdx);
      const q = D.TK[idx]?.t[0];
      if (!q) return null;
      return {
        module: `${secIdx + 1}-модуль · ${sec[1].split('.')[0]}`,
        question: q[0],
        options: q[1],
        correct: q[2],
      };
    }).filter((x): x is NonNullable<typeof x> => x !== null);
    return shuffle(pool);
  }, [diagAttempt]);

  const activeDiag = diagQuestions[diagStep];
  const diagFinished = diagStep >= diagQuestions.length;

  const moduleCases =
    safeIndex === 0
      ? LESSON11_CASES
      : safeIndex === 2
        ? LESSON21_CASES
        : safeIndex === 3
          ? LESSON22_CASES
          : safeIndex === 4
            ? LESSON23_CASES
            : safeIndex === 6
              ? LESSON32_CASES
              : safeIndex === 7
                ? LESSON33_CASES
                : safeIndex === 8
                  ? LESSON34_CASES
                  : safeIndex === 9
                    ? LESSON41_CASES
            : safeIndex === 10
              ? LESSON42_CASES
              : safeIndex === 11
                ? LESSON51_CASES
              : safeIndex === 12
                ? LESSON52_CASES
                : safeIndex === 13
                  ? LESSON53_CASES
                  : safeIndex === 14
                    ? LESSON61_CASES
                : safeIndex === 15
                  ? LESSON62_CASES
                  : safeIndex === 19
                    ? LESSON72_CASES
                    : safeIndex === 22
                      ? LESSON82_CASES
                      : safeIndex === 25
                        ? LESSON92_CASES
                        : safeIndex === 28
                          ? LESSON102_CASES
                          : MODULE_CASES[k] || MODULE_CASES[0];

  // Live automatic check metrics for Subsection 3
  const doneCount = Object.keys(progress.done).length;
  const lessonScore = progress.st[safeIndex];
  const moduleDoneCount = moduleLessons.filter(({ idx }) => !!progress.done[idx]).length;
  const lessonAnswersCount = Object.keys(progress.ans).filter((key) =>
    key.startsWith(`${safeIndex}:`)
  ).length;
  const totalLessonTasks = lessonTaskCount(safeIndex);
  const weakLessons = L.map((l, idx) => ({ l, idx, st: progress.st[idx] })).filter(
    (item) => item.st !== undefined && item.st < 70
  );

  const sidebarItems: { id: TestsTabId; label: string }[] = [
    {
      id: 'leveled_tests',
      label: '1. Әр түрлі қиындық деңгейлеріндегі тест тапсырмалары',
    },
    {
      id: 'cases',
      label: '2. Тәжірибеге бағытталған кейстер мен ситуациялық тапсырмалар',
    },
    {
      id: 'auto_feedback',
      label: '3. Нәтижелерді автоматты түрде тексеру және білім алушылармен кері байланыс',
    },
  ];

  const tabOrder: TestsTabId[] = ['leveled_tests', 'cases', 'auto_feedback'];
  const curTabIdx = tabOrder.indexOf(activeTab);

  return (
    <div>
      {/* Header matching TheoryMaterialPage */}
      <div className="mb-6">
        <div className="tk-screen-title">
          <div>
            <div className="tk-eyebrow">Ашық сабақ · 45 мин · {k + 1}-модуль</div>
            <h1 className="tk-h1 !mb-2">Интерактивті тесттер және бақылау құралдары</h1>
          </div>
          <span className="tk-chip">
            {user.role === 't' ? 'Оқытушы' : 'Профиль'}: {user.group || user.name}
          </span>
        </div>
      </div>

      {/* Unified Module (1–10) & Lesson Picker */}
      <ModuleLessonSelector
        lessonIndex={safeIndex}
        progress={progress}
        onSelectLesson={(idx) => onNavigate(`#/tests/${idx}`)}
      />

      <div className="tk-layout">
        {/* Left Sidebar */}
        <aside className="space-y-2 md:sticky md:top-[72px]">
          {sidebarItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full text-left px-4 py-3.5 rounded-[14px] text-[14px] leading-snug border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906] font-extrabold shadow-xs'
                    : 'bg-white/88 border-blue-200/85 text-[#0f1b4d] font-bold hover:bg-white hover:border-blue-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </aside>

        {/* Right Card */}
        <article className="tk-card !rounded-[20px] !p-6 sm:!p-9 min-w-0">
          {/* 1. DIFFICULTY-LEVELED TESTS */}
          {activeTab === 'leveled_tests' && (
            <TwoZoneWorkspace
              lessonIndex={safeIndex}
              sectionKey="tests"
              onNavigate={onNavigate}
              panelTitle="Бақылау режимі мен деңгейі"
              subsectionLabel="1. Әр түрлі қиындық деңгейлеріндегі тест тапсырмалары"
              extraControls={
                <div className="space-y-3">
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#526291] mb-1.5">
                      Бақылау түрі:
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSubView('tasks')}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                          subView === 'tasks'
                            ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                            : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                        }`}
                      >
                        Деңгейлік тапсырмалар ({totalLessonTasks})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSubView('lesson_test')}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                          subView === 'lesson_test'
                            ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                            : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                        }`}
                      >
                        Сабақ тесті (10 сұрақ · +50 XP)
                      </button>
                      <button
                        type="button"
                        onClick={() => setSubView('diag')}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                          subView === 'diag'
                            ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                            : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                        }`}
                      >
                        Кіріспе диагностика (10 модуль)
                      </button>
                    </div>
                  </div>

                  {subView === 'tasks' && (
                    <div>
                      <div className="text-xs font-extrabold uppercase tracking-wider text-[#526291] mb-1.5">
                        Қиындық деңгейі:
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(
                          [
                            { id: 'all', label: 'Барлығы' },
                            { id: 0, label: '1-деңгей' },
                            { id: 1, label: '2-деңгей' },
                            { id: 2, label: '3-деңгей' },
                          ] as const
                        ).map((lv) => (
                          <button
                            key={String(lv.id)}
                            type="button"
                            onClick={() => setLevelFilter(lv.id)}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                              levelFilter === lv.id
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-white text-[#0f1b4d] border-blue-200 hover:bg-blue-50'
                            }`}
                          >
                            {lv.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              }
              stage={
                <div className="space-y-5">
                  <div>
                    <div className="text-xs font-bold text-[#526291] mb-1">
                      Сабақ {lessonNum(safeIndex)} · Қиындық деңгейлері
                    </div>
                    <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                      Әр түрлі қиындық деңгейлеріндегі тест тапсырмалары
                    </h2>
                  </div>

                  {subView === 'tasks' && (
                    <TasksTab
                      key={`${safeIndex}-${String(levelFilter)}`}
                      lessonIndex={safeIndex}
                      progress={progress}
                      levelFilter={levelFilter}
                      onAward={(key, xp) => onAward(safeIndex, key, xp)}
                      onSubmitWork={onSubmitWork}
                    />
                  )}

                  {subView === 'lesson_test' && (
                    <SelfTestTab
                      key={safeIndex}
                      lessonIndex={safeIndex}
                      onComplete={(pctScore, passed, details) =>
                        onSelfTestComplete(safeIndex, pctScore, passed, details)
                      }
                      onGoSummary={() => setActiveTab('auto_feedback')}
                    />
                  )}

                  {subView === 'diag' && (
                    diagFinished ? (
                      <div className="space-y-4 rounded-2xl border border-blue-100 bg-white/85 p-6">
                        <div className="tk-eyebrow">Диагностика аяқталды</div>
                        <div className="tk-metric tabular-nums">
                          {diagCorrect} / {diagQuestions.length}
                        </div>
                        <p className="text-slate-700">
                          Нәтиже:{' '}
                          <b>{Math.round((diagCorrect / Math.max(1, diagQuestions.length)) * 100)}%</b>.
                          Енді теорияны оқудан бастап, кешен бөлімдерімен алға жылжыңыз.
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="tk-btn tk-btn-primary"
                            onClick={() => onNavigate(`#/theory/${safeIndex}`)}
                          >
                            Теорияны бастау →
                          </button>
                          <button
                            type="button"
                            className="tk-btn"
                            onClick={() => {
                              diagLogRef.current = [];
                              setDiagAttempt((a) => a + 1);
                              setDiagStep(0);
                              setDiagPicked(null);
                              setDiagCorrect(0);
                            }}
                          >
                            Қайта өту
                          </button>
                        </div>
                      </div>
                    ) : (
                      activeDiag && (
                        <div className="space-y-4 rounded-2xl border border-blue-100 bg-white/85 p-6">
                          <div className="flex items-center justify-between text-xs font-bold text-blue-700 tabular-nums">
                            <span>{activeDiag.module}</span>
                            <span>
                              Сұрақ {diagStep + 1} / {diagQuestions.length}
                            </span>
                          </div>
                          <div className="tk-bar !my-1">
                            <span style={{ width: `${((diagStep + 1) / diagQuestions.length) * 100}%` }} />
                          </div>
                          <h3 className="tk-h2">{activeDiag.question}</h3>
                          <div className="grid gap-2.5">
                            {activeDiag.options.map((opt, idx) => {
                              const isPicked = diagPicked === idx;
                              const isRight = idx === activeDiag.correct;
                              let borderClass = 'border-blue-200 bg-white hover:bg-blue-50 text-[#0f1b4d]';
                              if (diagPicked !== null) {
                                if (isRight) borderClass = 'border-emerald-400 bg-emerald-50 text-emerald-900';
                                else if (isPicked) borderClass = 'border-rose-400 bg-rose-50 text-rose-900';
                              }
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  disabled={diagPicked !== null}
                                  onClick={() => {
                                    setDiagPicked(idx);
                                    diagLogRef.current = [
                                      ...diagLogRef.current.slice(0, diagStep),
                                      {
                                        q: activeDiag.question,
                                        a: opt,
                                        c: activeDiag.options[activeDiag.correct] ?? '',
                                        ok: isRight,
                                        xp: isRight ? 5 : 0,
                                      },
                                    ];
                                    if (isRight) {
                                      setDiagCorrect((c) => c + 1);
                                      onAward(-1, `diag_${diagStep}`, 5);
                                    }
                                  }}
                                  className={`text-left px-4 py-3 rounded-xl border font-semibold cursor-pointer transition-colors ${borderClass}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                          {diagPicked !== null && (
                            <div
                              className={`tk-feedback ${diagPicked === activeDiag.correct ? 'good' : 'bad'}`}
                            >
                              {diagPicked === activeDiag.correct
                                ? 'Дұрыс жауап! Келесі сұраққа өтіңіз.'
                                : `Қате. Дұрыс жауап: ${activeDiag.options[activeDiag.correct]}`}
                            </div>
                          )}
                          {diagPicked !== null && (
                            <button
                              type="button"
                              className="tk-btn tk-btn-primary"
                              onClick={() => {
                                const nextStep = diagStep + 1;
                                if (nextStep >= diagQuestions.length) {
                                  const items = [...diagLogRef.current];
                                  const okCnt = items.filter((it) => it.ok).length;
                                  const pct = Math.round(
                                    (okCnt / Math.max(1, diagQuestions.length)) * 100
                                  );
                                  onSubmitWork?.({
                                    lessonIndex: -1,
                                    workKey: 'diag',
                                    workType: 'diagnostic',
                                    workTitle: 'Кіріспе диагностика (10 модуль)',
                                    summaryAnswer: `${okCnt} / ${diagQuestions.length} дұрыс (${pct}%)`,
                                    items,
                                    score: pct,
                                    earnedXp: okCnt * 5,
                                  });
                                }
                                setDiagStep(nextStep);
                                setDiagPicked(null);
                              }}
                            >
                              {diagStep + 1 < diagQuestions.length ? 'Келесі сұрақ →' : 'Нәтижені көру'}
                            </button>
                          )}
                        </div>
                      )
                    )
                  )}
                </div>
              }
            />
          )}

          {/* 2. PRACTICE-ORIENTED CASES & SITUATIONAL TASKS */}
          {activeTab === 'cases' && (
            <TwoZoneWorkspace
              lessonIndex={safeIndex}
              sectionKey="tests"
              onNavigate={onNavigate}
              panelTitle="Кейстерді талдау панелі"
              subsectionLabel="2. Тәжірибеге бағытталған кейстер мен ситуациялық тапсырмалар"
              extraControls={
                <div className="space-y-2 text-xs text-slate-700">
                  <div className="font-bold text-[#0f1b4d]">
                    Орындалған кейстер:{' '}
                    <span className="tabular-nums text-blue-700">
                      {moduleCases.filter((cs) => !!progress.ans[`${safeIndex}:case_${cs.id}`]).length} /{' '}
                      {moduleCases.length}
                    </span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">
                    Әр ситуациялық тапсырмада қауіпсіз әрі негізделген кәсіби шешімді таңдап,
                    түсіндірмесін тексеріңіз (+20 XP).
                  </p>
                </div>
              }
              stage={
                <div className="space-y-5">
                  <div>
                    <div className="text-xs font-bold text-[#526291] mb-1">
                      {k + 1}-модуль · {D.SEC[k][1].split('.')[0]}
                    </div>
                    <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                      Тәжірибеге бағытталған кейстер мен ситуациялық тапсырмалар
                    </h2>
                  </div>

                  <div className="space-y-4">
                    {moduleCases.map((cs) => {
                      const picked = caseChoices[cs.id];
                      const isChecked = !!caseChecked[cs.id];
                      const isCorrect = picked === cs.correctIdx;
                      const alreadyAwarded = !!progress.ans[`${safeIndex}:case_${cs.id}`];

                      return (
                        <div
                          key={cs.id}
                          className={`rounded-2xl border p-5 sm:p-6 space-y-3 ${
                            alreadyAwarded
                              ? 'border-emerald-300 bg-emerald-50/40'
                              : 'border-blue-100 bg-white/90'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200">
                              Ситуациялық кейс · +20 XP
                            </span>
                            {alreadyAwarded && (
                              <span className="text-xs font-extrabold text-emerald-700">
                                ✔ Орындалды
                              </span>
                            )}
                          </div>

                          <h3 className="text-lg font-extrabold text-[#0f1b4d]">{cs.title}</h3>
                          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                            {cs.scenario}
                          </p>

                          <div className="space-y-2 pt-1">
                            {cs.options.map((opt, oIdx) => {
                              const selected = picked === oIdx;
                              let cls = 'border-slate-200 bg-white hover:border-blue-300 text-[#0f1b4d]';
                              if (isChecked) {
                                if (oIdx === cs.correctIdx) {
                                  cls = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                                } else if (selected) {
                                  cls = 'border-rose-500 bg-rose-50 text-rose-950';
                                }
                              } else if (selected) {
                                cls = 'border-blue-600 bg-blue-50 text-blue-950';
                              }

                              return (
                                <button
                                  key={oIdx}
                                  type="button"
                                  onClick={() => {
                                    setCaseChoices((prev) => ({ ...prev, [cs.id]: oIdx }));
                                    setCaseChecked((prev) => ({ ...prev, [cs.id]: false }));
                                  }}
                                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-sm font-semibold transition-colors cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          <div className="pt-1 flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              disabled={picked === undefined}
                              onClick={() => {
                                if (picked === undefined) return;
                                const isRight = picked === cs.correctIdx;
                                setCaseChecked((prev) => ({ ...prev, [cs.id]: true }));
                                if (isRight) {
                                  onAward(safeIndex, `case_${cs.id}`, 20);
                                }
                                onSubmitWork?.({
                                  lessonIndex: safeIndex,
                                  workKey: `case_${cs.id}`,
                                  workType: 'case',
                                  workTitle: `${lessonNum(safeIndex)} · ${cs.title}`,
                                  summaryAnswer: cs.options[picked] ?? '',
                                  items: [
                                    {
                                      q: `${cs.title}: ${cs.scenario.slice(0, 140)}`,
                                      a: cs.options[picked] ?? '',
                                      c: cs.options[cs.correctIdx] ?? '',
                                      ok: isRight,
                                      xp: isRight ? 20 : 0,
                                    },
                                  ],
                                  score: isRight ? 100 : 0,
                                  earnedXp: isRight ? 20 : 0,
                                });
                              }}
                              className="tk-btn tk-btn-primary"
                            >
                              Шешімді тексеру
                            </button>
                          </div>

                          {isChecked && (
                            <div className={`tk-feedback !mt-2 ${isCorrect ? 'good' : 'bad'}`}>
                              <div className="font-extrabold mb-1">
                                {isCorrect ? 'Дұрыс шешім!' : 'Қате таңдау. Талдауды оқыңыз:'}
                              </div>
                              <div className="text-sm font-normal">{cs.explanation}</div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              }
            />
          )}

          {/* 3. AUTOMATIC CHECKING & LEARNER FEEDBACK */}
          {activeTab === 'auto_feedback' && (
            <TwoZoneWorkspace
              lessonIndex={safeIndex}
              sectionKey="tests"
              onNavigate={onNavigate}
              panelTitle="Кері байланыс және бағыт"
              subsectionLabel="3. Нәтижелерді автоматты түрде тексеру және білім алушылармен кері байланыс"
              extraControls={
                <div className="space-y-2">
                  <button
                    type="button"
                    className="w-full tk-btn tk-btn-primary !text-xs"
                    onClick={() => {
                      setActiveTab('leveled_tests');
                      setSubView('lesson_test');
                    }}
                  >
                    Қорытынды тестті тапсыру
                  </button>
                  <button
                    type="button"
                    className="w-full tk-btn !text-xs"
                    onClick={() => onNavigate(`#/guide/${safeIndex}`)}
                  >
                    Әдістемелік ұсынымдарды ашу →
                  </button>
                </div>
              }
              stage={
                <div className="space-y-6">
                  <div>
                    <div className="text-xs font-bold text-[#526291] mb-1">
                      Автоматты бағалау · Сабақ {lessonNum(safeIndex)}
                    </div>
                    <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                      Нәтижелерді автоматты түрде тексеру және білім алушылармен кері байланыс
                    </h2>
                  </div>

                  {/* Automatic stats */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="rounded-2xl border border-blue-100 bg-sky-50/70 p-4">
                      <div className="text-2xl font-extrabold text-blue-700 tabular-nums">
                        {lessonScore !== undefined ? `${lessonScore}%` : '—'}
                      </div>
                      <div className="text-xs font-bold text-[#526291] mt-1">
                        Сабақ {lessonNum(safeIndex)} тест нәтижесі
                      </div>
                    </div>
                    <div className="rounded-2xl border border-blue-100 bg-sky-50/70 p-4">
                      <div className="text-2xl font-extrabold text-blue-700 tabular-nums">
                        {lessonAnswersCount} / {totalLessonTasks}
                      </div>
                      <div className="text-xs font-bold text-[#526291] mt-1">
                        Автоматты тексерілген тапсырма
                      </div>
                    </div>
                    <div className="rounded-2xl border border-blue-100 bg-sky-50/70 p-4">
                      <div className="text-2xl font-extrabold text-violet-700 tabular-nums">
                        {progress.pts} XP
                      </div>
                      <div className="text-xs font-bold text-[#526291] mt-1">
                        Деңгей: {getLevelName(progress.pts)} ({doneCount}/{N} сабақ)
                      </div>
                    </div>
                  </div>

                  {/* Instant feedback banner */}
                  <div
                    className={`rounded-2xl border p-5 space-y-2 ${
                      lessonScore !== undefined && lessonScore >= 70
                        ? 'border-emerald-300 bg-emerald-50/80 text-emerald-950'
                        : 'border-amber-300 bg-amber-50/80 text-amber-950'
                    }`}
                  >
                    <div className="font-extrabold text-base">
                      {lessonScore === undefined
                        ? `«${lesson.t.split('.')[0]}» сабағы бойынша қорытынды тест әлі тапсырылмаған`
                        : lessonScore >= 70
                          ? `Автоматты тексеру: «${lesson.t.split('.')[0]}» сабағы сәтті меңгерілді (${lessonScore}%)`
                          : `Қайта пысықтау ұсынылады: ағымдағы нәтиже ${lessonScore}% (шектік деңгей — 70%)`}
                    </div>
                    <p className="text-sm leading-relaxed">
                      {lessonScore !== undefined && lessonScore >= 70
                        ? `Модуль ішіндегі ${moduleDoneCount} / ${moduleLessons.length} сабақ аяқталды. Келесі қадам ретінде практикалық тапсырмаларды немесе келесі модульді жалғастыруға болады.`
                        : 'Тесттегі қателерді жою үшін алдымен «1. Интерактивті теориялық материал» бөліміндегі негізгі терминдерді қайталап, «Деңгейлік тапсырмалар» бөліміндегі нұсқауларды тексеріңіз.'}
                    </p>
                  </div>

                  {weakLessons.length > 0 && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4 space-y-2">
                      <div className="text-sm font-extrabold text-rose-800">
                        Автоматты талдау бойынша назар аударатын сабақтар (&lt;70%):
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {weakLessons.map((item) => (
                          <button
                            key={item.idx}
                            type="button"
                            onClick={() => onNavigate(`#/tests/${item.idx}`)}
                            className="px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-xs font-bold text-rose-800 hover:bg-rose-50 cursor-pointer"
                          >
                            {lessonNum(item.idx)} · {item.st}%
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {(() => {
                    const lessonWorks = Object.values(progress.works || {}).filter(
                      (w) => w.lessonIndex === safeIndex
                    );
                    if (lessonWorks.length === 0) return null;
                    return (
                      <div className="rounded-2xl border border-blue-100 bg-white p-4 sm:p-5 space-y-3">
                        <div className="text-sm font-extrabold text-[#0f1b4d]">
                          Тапсырылған жұмыстар мен оқытушы бағалары ({lessonWorks.length})
                        </div>
                        <div className="space-y-2.5">
                          {lessonWorks.map((w) => {
                            const finalScore = w.teacherScore ?? w.score;
                            const finalGrade = w.teacherGrade ?? w.autoGrade;
                            return (
                              <div
                                key={w.id}
                                className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5 space-y-1.5 text-xs"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-extrabold text-[#0f1b4d]">{w.workTitle}</span>
                                  <span
                                    className={`font-extrabold tabular-nums ${
                                      w.status === 'graded' ? 'text-emerald-700' : 'text-blue-700'
                                    }`}
                                  >
                                    {w.status === 'graded' ? 'Оқытушы бағалады' : 'Автоматты баға'} ·{' '}
                                    {finalScore} балл · {gradeLabel(finalGrade)}
                                  </span>
                                </div>
                                {w.summaryAnswer && (
                                  <div className="text-slate-600">{w.summaryAnswer}</div>
                                )}
                                {w.teacherComment && (
                                  <div className="text-emerald-800 font-semibold">
                                    Оқытушы пікірі: {w.teacherComment}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              }
            />
          )}

          {/* Bottom step-through bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-6 mt-7 border-t border-blue-100">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="tk-btn"
                disabled={curTabIdx === 0}
                onClick={() => setActiveTab(tabOrder[curTabIdx - 1])}
              >
                ← Алдыңғы бөлім
              </button>
              <button
                type="button"
                className="tk-btn"
                disabled={curTabIdx >= tabOrder.length - 1}
                onClick={() => setActiveTab(tabOrder[curTabIdx + 1])}
              >
                Келесі бөлім →
              </button>
            </div>
            <button
              type="button"
              className="tk-btn tk-btn-primary"
              onClick={() => onNavigate(`#/guide/${safeIndex}`)}
            >
              Әдістемелік ұсынымдарға өту →
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
