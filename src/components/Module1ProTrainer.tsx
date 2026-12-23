import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Image as ImageIcon,
  Maximize2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type { WorkSubmitPayload } from '../types/curriculum';

type TrainerTabId =
  | 'ergo'
  | 'password'
  | 'phishing'
  | 'ethics'
  | 'eye'
  | 'grade'
  | 'infographics';

type LightDirection = 'left' | 'right' | 'back';

interface ErgoCheckItem {
  ok: boolean;
  label: string;
  tip: string;
}

interface PhishingCase {
  id: number;
  sender: string;
  text: string;
  isPhishing: boolean;
  reason: string;
}

interface EthicsOption {
  text: string;
  ok: boolean;
}

interface EthicsCase {
  id: number;
  title: string;
  desc: string;
  options: EthicsOption[];
}

interface InfographicPoster {
  id: string;
  title: string;
  subtitle: string;
  src: string;
  highlights: string[];
}

const PHISHING_CASES: PhishingCase[] = [
  {
    id: 1,
    sender: 'Мектеп кітапханасы <lib@school.kz>',
    text: 'Құрметті оқушы! 6-сынып Информатика оқулығының электронды нұсқасы мектеп порталында қолжетімді.',
    isPhishing: false,
    reason: 'Ресми мектеп домені, жеке деректер мен құпиясөз сұрап тұрған жоқ.',
  },
  {
    id: 2,
    sender: 'Сыйлықтар орталығы <win777@free-prize.xyz>',
    text: 'Құттықтаймыз! Сіз iPhone 16 ұтып алдыңыз! Сілтемені басып, карта нөміріңіз бен СМС-кодты енгізіңіз.',
    isPhishing: true,
    reason: 'Күмәнді домен, асығыс ұтыс және банктік деректерді (СМС-код) сұрау — нағыз фишинг!',
  },
  {
    id: 3,
    sender: 'Бейтаныс нөмір (+7 700 000 00 00)',
    text: 'Сәлем! Мына файлды ашып қарашы, сенің суреттерің бар екен: photo_2026.exe',
    isPhishing: true,
    reason: 'Бейтаныс жіберуші және орындалатын қауіпті файл (.exe). Ашуға қатаң тыйым салынады!',
  },
  {
    id: 4,
    sender: 'Жүйелік хабарлама',
    text: 'Сіздің аккаунтыңызға жаңа құрылғыдан кіру әрекеті жасалды. Екі кезеңдік аутентификация (2FA) кодын ешкімге айтпаңыз.',
    isPhishing: false,
    reason: 'Қауіпсіздік туралы стандартты ескерту, ешқандай сілтемеге өтуді немесе дерек жіберуді талап етпейді.',
  },
];

const ETHICS_CASES: EthicsCase[] = [
  {
    id: 1,
    title: '1-жағдаят: Сыныптастың чаттағы сұрағы',
    desc: 'Әлеуметтік желідегі сынып чатында біреу сыныптасыңыздың сәтсіз түскен суретін жіберіп, мазақтай бастады. Сіздің әрекетіңіз:',
    options: [
      { text: 'Қосылып күліп, стикер жіберемін.', ok: false },
      {
        text: 'Кибербуллингке жол бермей, қолдау көрсетемін және ата-анаға/ұстазға айтамын.',
        ok: true,
      },
      { text: 'Суретті басқа топтарға таратамын.', ok: false },
    ],
  },
  {
    id: 2,
    title: '2-жағдаят: Авторлық құқық',
    desc: 'Жобалық жұмысқа интернеттен дайын сурет пен мәтін таптыңыз. Дұрыс әрекет қандай?',
    options: [
      { text: 'Өз атымнан жаза саламын, ешкім білмейді.', ok: false },
      { text: 'Дереккөзді және авторын міндетті түрде көрсетемін.', ok: true },
    ],
  },
];

const INFOGRAPHIC_POSTERS: InfographicPoster[] = [
  {
    id: 'workplace-ergo',
    title: 'Жұмыс орнының эргономикасы және қауіпсіздік',
    subtitle: 'Компьютермен жұмыс істеудегі эргономика және техникалық қауіпсіздік ережелері',
    src: '/assets/module1/workplace-ergonomics.jpg',
    highlights: [
      'Компьютерлер арасындағы қашықтық ≥ 1.2 м – 2 м, жарық сол жақтан түседі',
      'Көру қашықтығы: 60–70 см, көз деңгейінен 15°–30° төмен',
      'Үстел биіктігі: 60–75 см, орындық биіктігі: 40–50 см',
      'Арқа түзу (90°–100°), шынтақ пен тізе бұрышы 90°, аяқ еденге толық тиеді',
    ],
  },
  {
    id: 'safety-6steps',
    title: 'Қауіпсіздік пен эргономика: 6 қадамдық көрнекілік',
    subtitle: 'Күнделікті пайдалы әдеттер мен ережелер',
    src: '/assets/module1/safety-ergo-6steps.jpg',
    highlights: [
      '1. Дұрыс қалып (60–70 см, 90°) · 2. Көзге арналған үзіліс (20-20-20)',
      '3. Дене сергіту жаттығулары · 4. Техникалық қауіпсіздік (сымдарға тиіспеу)',
      '5. Киберқауіпсіздік (күрделі құпиясөз, бейтаныс сілтемені ашпау)',
      '6. Кибермәдениет пен сыйластық (кибербуллингке жол бермеу)',
    ],
  },
  {
    id: 'infosec-cyber',
    title: 'Ақпараттық қауіпсіздік, киберқауіпсіздік және кибермәдениет',
    subtitle: 'Желідегі қауіпсіздік, деректерді қорғау және цифрлық мәдениет негіздері',
    src: '/assets/module1/infosec-cyberculture.jpg',
    highlights: [
      'Ақпараттық қауіпсіздік: жеке деректерді қорғау, резервтік көшіру, құпиялылық',
      'Киберқауіпсіздік: 12+ таңбалы құпиясөз, антивирус, 2FA, бейтаныс сілтемеден сақтану',
      'Кибермәдениет: желідегі сыпайылық, фейкке сенбеу, авторлық құқықты сақтау',
    ],
  },
];

const PWD_BAR_WIDTH_CLASSES = ['w-0', 'w-1/5', 'w-2/5', 'w-3/5', 'w-4/5', 'w-full'];

interface Module1ProTrainerProps {
  lessonIndex: number;
  alreadyAwarded: boolean;
  canAward: boolean;
  onAwardXp: (xp: number) => void;
  onSubmitWork?: (payload: WorkSubmitPayload) => void;
}

export function Module1ProTrainer({
  lessonIndex,
  alreadyAwarded,
  canAward,
  onAwardXp,
  onSubmitWork,
}: Module1ProTrainerProps) {
  const [activeTab, setActiveTab] = useState<TrainerTabId>(
    lessonIndex === 1 ? 'password' : 'ergo'
  );

  // Scores (25 each = 100 total)
  const [scores, setScores] = useState({
    ergo: 0,
    password: 0,
    phishing: 0,
    ethics: 0,
  });

  // Tab 1: Ergo constructor state
  const [tableHeight, setTableHeight] = useState(55);
  const [chairHeight, setChairHeight] = useState(35);
  const [screenDist, setScreenDist] = useState(40);
  const [compDist, setCompDist] = useState(0.8);
  const [selectedLight, setSelectedLight] = useState<LightDirection>('right');
  const [ergoChecks, setErgoChecks] = useState<ErgoCheckItem[] | null>(null);

  // Tab 2: Password Lab state
  const [pwdInput, setPwdInput] = useState('');

  // Tab 3: Phishing Detector state
  const [phishingAnswered, setPhishingAnswered] = useState<Record<number, boolean>>({});
  const [phishingUserChoice, setPhishingUserChoice] = useState<Record<number, boolean>>({});

  // Tab 4: Cyber Ethics state
  const [ethicsAnswered, setEthicsAnswered] = useState<Record<number, boolean>>({});
  const [ethicsSelectedIdx, setEthicsSelectedIdx] = useState<Record<number, number>>({});

  // Tab 5: 20-20-20 Timer state
  const [eyeSeconds, setEyeSeconds] = useState(20);
  const [timerRunning, setTimerRunning] = useState(false);

  // Tab 7: Lightbox poster
  const [zoomPoster, setZoomPoster] = useState<InfographicPoster | null>(null);

  // Toast feedback
  const [toast, setToast] = useState<{ icon: string; message: string } | null>(null);
  const [submittedScore, setSubmittedScore] = useState(false);

  const showToast = (message: string, icon = 'ℹ️') => {
    setToast({ icon, message });
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setEyeSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          showToast('Үзіліс аяқталды! Көзіңіз демалды, жұмысты жалғастыруға болады.', '👀');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  const totalScore = scores.ergo + scores.password + scores.phishing + scores.ethics;

  // Tab 1 handler
  const handleCheckErgo = () => {
    const checks: ErgoCheckItem[] = [
      {
        ok: tableHeight >= 60 && tableHeight <= 75,
        label: `Үстел биіктігі (${tableHeight} см)`,
        tip: 'Норма: 60–75 см.',
      },
      {
        ok: chairHeight >= 40 && chairHeight <= 50,
        label: `Орындық биіктігі (${chairHeight} см)`,
        tip: 'Норма: 40–50 см.',
      },
      {
        ok: screenDist >= 60 && screenDist <= 70,
        label: `Көру қашықтығы (${screenDist} см)`,
        tip: 'Норма: 60–70 см.',
      },
      {
        ok: compDist >= 1.2 && compDist <= 2.0,
        label: `Компьютер арасы (${compDist.toFixed(1)} м)`,
        tip: 'Норма: 1.2 м – 2.0 м.',
      },
      {
        ok: selectedLight === 'left',
        label: 'Жарықтың түсу бағыты',
        tip: 'Оңақайлар үшін жарық сол жақтан түсуі керек.',
      },
    ];

    const okCount = checks.filter((c) => c.ok).length;
    const ergoScore = okCount * 5;
    setErgoChecks(checks);
    setScores((prev) => ({ ...prev, ergo: ergoScore }));
    showToast(`Эрго-диагностика аяқталды: ${ergoScore} / 25 балл`, okCount === 5 ? '🎉' : '📊');
  };

  // Tab 2 password checks
  const hasLen = pwdInput.length >= 12;
  const hasUpper = /[A-Z]/.test(pwdInput);
  const hasLower = /[a-z]/.test(pwdInput);
  const hasNum = /[0-9]/.test(pwdInput);
  const hasSym = /[!@#$%^&*(),.?":{}|<>]/.test(pwdInput);
  const pwdChecksCount = [hasLen, hasUpper, hasLower, hasNum, hasSym].filter(Boolean).length;

  const pwdStrengthMeta = (() => {
    if (pwdChecksCount === 0) {
      return { text: 'Енгізілмеген', barClass: 'bg-slate-400' };
    }
    if (pwdChecksCount <= 2) {
      return { text: 'Әлсіз', barClass: 'bg-rose-500' };
    }
    if (pwdChecksCount <= 4) {
      return { text: 'Орташа', barClass: 'bg-amber-500' };
    }
    return { text: 'Өте сенімді!', barClass: 'bg-emerald-500' };
  })();

  const handleClaimPasswordPoints = () => {
    if (scores.password < 25) {
      setScores((prev) => ({ ...prev, password: 25 }));
      showToast('Құпиясөз қауіпсіз! +25 ұпай қосылды.', '🔐');
    } else {
      showToast('Сіз бұл тапсырмадан ұпай алып қойғансыз.', 'ℹ️');
    }
  };

  // Tab 3 Phishing handler
  const handleAnswerPhishing = (id: number, userSaysPhishing: boolean) => {
    const item = PHISHING_CASES.find((c) => c.id === id);
    if (!item) return;
    const isCorrect = userSaysPhishing === item.isPhishing;
    const nextAnswered = { ...phishingAnswered, [id]: isCorrect };
    setPhishingAnswered(nextAnswered);
    setPhishingUserChoice((prev) => ({ ...prev, [id]: userSaysPhishing }));
    const correctCount = Object.values(nextAnswered).filter(Boolean).length;
    setScores((prev) => ({
      ...prev,
      phishing: Math.round((correctCount / PHISHING_CASES.length) * 25),
    }));
  };

  // Tab 4 Ethics handler
  const handleAnswerEthics = (id: number, optionIdx: number, isOk: boolean) => {
    const nextAnswered = { ...ethicsAnswered, [id]: isOk };
    setEthicsAnswered(nextAnswered);
    setEthicsSelectedIdx((prev) => ({ ...prev, [id]: optionIdx }));
    const correctCount = Object.values(nextAnswered).filter(Boolean).length;
    setScores((prev) => ({
      ...prev,
      ethics: Math.round((correctCount / ETHICS_CASES.length) * 25),
    }));
  };

  // Reset all scores
  const handleResetAllScores = () => {
    setScores({ ergo: 0, password: 0, phishing: 0, ethics: 0 });
    setErgoChecks(null);
    setPwdInput('');
    setPhishingAnswered({});
    setPhishingUserChoice({});
    setEthicsAnswered({});
    setEthicsSelectedIdx({});
    setSubmittedScore(false);
    showToast('Барлық ұпайлар нөлденді. Тапсырмаларды қайта орындай аласыз!', '🔄');
  };

  const handleSaveTrainerResult = () => {
    const passed = totalScore >= 65;
    const earnedXp = passed && !alreadyAwarded && canAward ? 30 : 0;
    if (earnedXp > 0) {
      onAwardXp(earnedXp);
    }
    onSubmitWork?.({
      lessonIndex,
      workKey: 'm1_pro_trainer',
      workType: 'lab',
      workTitle: '1-модуль · Кәсіби дағдылар тренажері (Эргономика және Киберқауіпсіздік)',
      summaryAnswer: `Жалпы нәтиже: ${totalScore}/100 (Эрго: ${scores.ergo}/25, Құпиясөз: ${scores.password}/25, Фишинг: ${scores.phishing}/25, Этика: ${scores.ethics}/25)`,
      items: [
        {
          q: '1. Эрго-конструктор',
          a: `${scores.ergo} / 25 балл`,
          ok: scores.ergo >= 15,
          xp: Math.round((earnedXp * scores.ergo) / 100),
        },
        {
          q: '2. Құпиясөз лабораториясы',
          a: `${scores.password} / 25 балл`,
          ok: scores.password === 25,
          xp: Math.round((earnedXp * scores.password) / 100),
        },
        {
          q: '3. Фишинг-детектор',
          a: `${scores.phishing} / 25 балл`,
          ok: scores.phishing >= 18,
          xp: Math.round((earnedXp * scores.phishing) / 100),
        },
        {
          q: '4. Кибермәдениет кейстері',
          a: `${scores.ethics} / 25 балл`,
          ok: scores.ethics >= 13,
          xp: Math.round((earnedXp * scores.ethics) / 100),
        },
      ],
      score: totalScore,
      earnedXp,
    });
    setSubmittedScore(true);
    showToast(
      earnedXp > 0
        ? `Нәтиже сақталды (${totalScore}/100) және +${earnedXp} XP берілді!`
        : `Нәтиже сақталды: ${totalScore}/100 балл.`,
      '🏆'
    );
  };

  const gradeSummary = (() => {
    if (totalScore >= 85) {
      return {
        badge: 'Баға: «5» — Өте жақсы (Жоғары деңгей)',
        fb: 'Құттықтаймыз! Сіз эргономика, ақпараттық қауіпсіздік және кибермәдениет бойынша кәсіби дағдыларды толық меңгердіңіз.',
      };
    }
    if (totalScore >= 65) {
      return {
        badge: 'Баға: «4» — Жақсы (Орташадан жоғары)',
        fb: 'Жақсы нәтиже! Кейбір тапсырмаларды қайта тексеріп, 100 балға жеткізуге тырысыңыз.',
      };
    }
    if (totalScore >= 40) {
      return {
        badge: 'Баға: «3» — Қанағаттанарлық',
        fb: 'Негізгі ережелермен таныссыз, бірақ қауіпсіздік пен эргономика өлшемдерін қайталаған жөн.',
      };
    }
    if (totalScore > 0) {
      return {
        badge: 'Баға: «2» — Қайталау қажет',
        fb: 'Оқулықтағы ережелер мен инфографикаларды мұқият оқып, тренажерлерді қайта орындап көріңіз.',
      };
    }
    return {
      badge: 'Бағалау басталмады',
      fb: 'Барлық бөлімдердегі тапсырмаларды орындап, 100 баллдық жүйе бойынша өз деңгейіңізді анықтаңыз.',
    };
  })();

  const formattedSeconds = eyeSeconds < 10 ? `0${eyeSeconds}` : `${eyeSeconds}`;

  const tabs: { id: TrainerTabId; icon: string; label: string }[] = [
    { id: 'ergo', icon: '📐', label: '1. Эрго-конструктор' },
    { id: 'password', icon: '🔐', label: '2. Құпиясөз лабораториясы' },
    { id: 'phishing', icon: '🛡️', label: '3. Фишинг-детектор' },
    { id: 'ethics', icon: '🤝', label: '4. Кибермәдениет кейстері' },
    { id: 'eye', icon: '⏱️', label: '5. 20-20-20 Таймері' },
    { id: 'grade', icon: '🏆', label: '6. Қорытынды бағалау' },
    { id: 'infographics', icon: '🖼️', label: '7. Көрнекі сызбалар' },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-800 text-white p-5 sm:p-6 shadow-md">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="inline-block bg-blue-500/35 text-blue-100 text-xs font-bold px-3 py-1 rounded-lg mb-2">
              6-сынып Информатика оқулығы негізінде
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Кәсіби дағдылар тренажері және диагностика
            </h3>
            <p className="text-blue-100 text-xs sm:text-sm mt-1">
              Эргономика • Техникалық қауіпсіздік • Киберқауіпсіздік • Кибермәдениет
            </p>
          </div>
          <div className="bg-white/15 backdrop-blur-sm rounded-xl px-5 py-3 text-center border border-white/25 shrink-0">
            <div className="text-[11px] text-blue-100 uppercase tracking-wider font-bold">
              Жалпы ұпай
            </div>
            <div className="text-2xl font-extrabold text-white">{totalScore} / 100</div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <nav
        className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl shadow-sm border border-blue-100"
        aria-label="Тренажер бөлімдері"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[140px] py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                active
                  ? 'bg-blue-600 text-white shadow-md'
                  : tab.id === 'grade'
                    ? 'border border-indigo-200 bg-indigo-50/70 text-indigo-800 hover:bg-indigo-100'
                    : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>{tab.icon}</span>
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Non-blocking Toast */}
      {toast && (
        <div className="bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-700 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-lg">{toast.icon}</span>
            <p className="text-xs sm:text-sm font-semibold">{toast.message}</p>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-slate-400 hover:text-white cursor-pointer"
            aria-label="Хабарламаны жабу"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* TAB 1: ERGO CONSTRUCTOR */}
      {activeTab === 'ergo' && (
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-7 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h4 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <span className="bg-blue-100 text-blue-700 p-2 rounded-lg text-base">📐</span>
                <span>Практикалық тренажер: Жұмыс орнын баптау (Эрго-конструктор)</span>
              </h4>
              <p className="text-slate-600 text-xs sm:text-sm mt-1">
                Оқулық талаптарына сәйкес жүгірткілерді жылжытып, оқушының компьютермен жұмыс істеу орнын дұрыс реттеңіз.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('infographics')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-2 rounded-xl cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Эргономика сызбасын көру</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <div className="space-y-5 bg-slate-50 p-5 rounded-xl border border-slate-200">
              <div>
                <div className="flex justify-between text-xs sm:text-sm font-bold mb-1.5">
                  <label htmlFor="m1-table-height">Үстел биіктігі (см):</label>
                  <span className="text-blue-600">{tableHeight} см</span>
                </div>
                <input
                  id="m1-table-height"
                  type="range"
                  min={50}
                  max={90}
                  value={tableHeight}
                  onChange={(e) => setTableHeight(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                  <span>50 см</span>
                  <span>Норма: 60–75 см</span>
                  <span>90 см</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs sm:text-sm font-bold mb-1.5">
                  <label htmlFor="m1-chair-height">Орындық биіктігі (см):</label>
                  <span className="text-blue-600">{chairHeight} см</span>
                </div>
                <input
                  id="m1-chair-height"
                  type="range"
                  min={30}
                  max={65}
                  value={chairHeight}
                  onChange={(e) => setChairHeight(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                  <span>30 см</span>
                  <span>Норма: 40–50 см</span>
                  <span>65 см</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs sm:text-sm font-bold mb-1.5">
                  <label htmlFor="m1-screen-dist">Көру қашықтығы (көз бен экран):</label>
                  <span className="text-blue-600">{screenDist} см</span>
                </div>
                <input
                  id="m1-screen-dist"
                  type="range"
                  min={25}
                  max={100}
                  value={screenDist}
                  onChange={(e) => setScreenDist(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                  <span>25 см</span>
                  <span>Норма: 60–70 см</span>
                  <span>100 см</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs sm:text-sm font-bold mb-1.5">
                  <label htmlFor="m1-comp-dist">Компьютерлер арасындағы қашықтық (м):</label>
                  <span className="text-blue-600">{compDist.toFixed(1)} м</span>
                </div>
                <input
                  id="m1-comp-dist"
                  type="range"
                  min={0.5}
                  max={2.5}
                  step={0.1}
                  value={compDist}
                  onChange={(e) => setCompDist(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                  <span>0.5 м</span>
                  <span>Норма: ≥ 1.2 м – 2 м</span>
                  <span>2.5 м</span>
                </div>
              </div>

              <div>
                <div className="text-xs sm:text-sm font-bold mb-2">Табиғи жарықтың түсу бағыты:</div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'left', label: 'Сол жақтан' },
                      { id: 'right', label: 'Оң жақтан' },
                      { id: 'back', label: 'Арттан' },
                    ] as const
                  ).map((dir) => (
                    <button
                      key={dir.id}
                      type="button"
                      onClick={() => setSelectedLight(dir.id)}
                      className={`py-2 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                        selectedLight === dir.id
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-blue-50'
                      }`}
                    >
                      {dir.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckErgo}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl shadow-md transition-all cursor-pointer text-sm"
              >
                Диагностика жасау және тексеру
              </button>
            </div>

            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 flex flex-col justify-between h-full space-y-5">
              <div>
                <h5 className="font-bold text-slate-800 mb-3 flex items-center gap-2 text-sm sm:text-base">
                  <span>📊</span>
                  <span>Ағымдағы эргономикалық көрсеткіштер ({scores.ergo} / 25)</span>
                </h5>
                {ergoChecks ? (
                  <ul className="space-y-2.5 text-xs sm:text-sm">
                    {ergoChecks.map((c) => (
                      <li
                        key={c.label}
                        className={`p-3 rounded-lg border flex items-center justify-between gap-2 ${
                          c.ok
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-rose-50 border-rose-200 text-rose-800'
                        }`}
                      >
                        <span>
                          <strong>
                            {c.ok ? '✅' : '❌'} {c.label}
                          </strong>{' '}
                          — {c.ok ? 'Дұрыс!' : c.tip}
                        </span>
                        <span className="font-extrabold text-xs shrink-0">
                          {c.ok ? '+5' : '0'}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="p-3.5 bg-white rounded-lg border border-slate-200 text-xs sm:text-sm text-slate-600">
                    Параметрлерді реттеп, <b>«Диагностика жасау және тексеру»</b> батырмасын басыңыз.
                  </div>
                )}
              </div>

              <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 text-xs text-blue-900 leading-relaxed">
                <strong>Оқулықтан есте сақтау:</strong> Дұрыс отырғанда арқа түзу (90°–100°),
                шынтақ пен тізе бұрышы 90°, аяқ еденге толық тиіп тұруы керек. Электр сымдарына
                тиіспеу — техникалық қауіпсіздіктің басты шарты!
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: PASSWORD LAB */}
      {activeTab === 'password' && (
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-7 space-y-5">
          <div>
            <h4 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <span className="bg-emerald-100 text-emerald-700 p-2 rounded-lg text-base">🔐</span>
              <span>Құпиясөз лабораториясы (25 балл)</span>
            </h4>
            <p className="text-slate-600 text-xs sm:text-sm mt-1">
              Киберқауіпсіздік талаптарына сай 12+ таңбалы, үлкен/кіші әріптер, сандар және арнайы символдардан тұратын сенімді құпиясөз құрастырыңыз.
            </p>
          </div>

          <div className="max-w-2xl mx-auto space-y-5">
            <div>
              <label htmlFor="m1-pwd-input" className="block text-sm font-bold text-slate-700 mb-2">
                Сенімді құпиясөз енгізіңіз:
              </label>
              <input
                id="m1-pwd-input"
                type="text"
                value={pwdInput}
                onChange={(e) => setPwdInput(e.target.value)}
                placeholder="Мысалы: Ergo_2026!Kz#"
                className="w-full p-3.5 rounded-xl border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none text-sm sm:text-base font-mono"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold mb-1.5">
                <span className="text-slate-500">Қорғаныс деңгейі:</span>
                <span className="text-slate-800">{pwdStrengthMeta.text}</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                <div
                  className={`${pwdStrengthMeta.barClass} ${PWD_BAR_WIDTH_CLASSES[pwdChecksCount]} h-3 rounded-full transition-all duration-300`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              {[
                { ok: hasLen, label: 'Кемінде 12 таңба', wide: false },
                { ok: hasUpper, label: 'Үлкен әріп (A-Z)', wide: false },
                { ok: hasLower, label: 'Кіші әріп (a-z)', wide: false },
                { ok: hasNum, label: 'Сан (0-9)', wide: false },
                { ok: hasSym, label: 'Арнайы символ (!@#$%^&*)', wide: true },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`p-3 rounded-lg border flex items-center gap-2 ${item.wide ? 'sm:col-span-2' : ''} ${
                    item.ok
                      ? 'text-emerald-700 border-emerald-300 bg-emerald-50 font-bold'
                      : 'text-slate-500 border-slate-200 bg-white'
                  }`}
                >
                  <span>{item.ok ? '✅' : '⭕'}</span>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={pwdChecksCount < 5}
              onClick={handleClaimPasswordPoints}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-xl shadow-md transition-all cursor-pointer text-sm"
            >
              {scores.password === 25
                ? '✓ Құпиясөз бекітілді (25 / 25 балл)'
                : 'Құпиясөзді бекітіп, +25 балл алу'}
            </button>
          </div>
        </section>
      )}

      {/* TAB 3: PHISHING DETECTOR */}
      {activeTab === 'phishing' && (
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-7 space-y-5">
          <div>
            <h4 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <span className="bg-amber-100 text-amber-700 p-2 rounded-lg text-base">🛡️</span>
              <span>Фишинг-детектор ({scores.phishing} / 25 балл)</span>
            </h4>
            <p className="text-slate-600 text-xs sm:text-sm mt-1">
              Төмендегі хабарламаларды мұқият оқып, қайсысы алаяқтық (фишинг), қайсысы қауіпсіз екенін анықтаңыз.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PHISHING_CASES.map((c) => {
              const answered = c.id in phishingAnswered;
              const isOk = phishingAnswered[c.id];
              const choice = phishingUserChoice[c.id];
              return (
                <div
                  key={c.id}
                  className="bg-slate-50 p-4 sm:p-5 rounded-xl border border-slate-200 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-500 mb-1">
                      Жіберуші: <span className="text-slate-800">{c.sender}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-800 bg-white p-3 rounded-lg border border-slate-200 leading-relaxed">
                      {c.text}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleAnswerPhishing(c.id, true)}
                      className={`flex-1 font-bold py-2 px-3 rounded-lg text-xs transition-all cursor-pointer border ${
                        choice === true
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-rose-100 hover:bg-rose-200 text-rose-800 border-rose-200'
                      }`}
                    >
                      🚨 Фишинг / Қауіпті
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAnswerPhishing(c.id, false)}
                      className={`flex-1 font-bold py-2 px-3 rounded-lg text-xs transition-all cursor-pointer border ${
                        choice === false
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border-emerald-200'
                      }`}
                    >
                      ✅ Қауіпсіз
                    </button>
                  </div>
                  {answered && (
                    <div
                      className={`p-3 rounded-lg text-xs border ${
                        isOk
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-rose-50 border-rose-200 text-rose-800'
                      }`}
                    >
                      <strong>{isOk ? 'Дұрыс!' : 'Қате!'}</strong> {c.reason}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 4: CYBER ETHICS CASES */}
      {activeTab === 'ethics' && (
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-7 space-y-5">
          <div>
            <h4 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <span className="bg-purple-100 text-purple-700 p-2 rounded-lg text-base">🤝</span>
              <span>Кибермәдениет және этика кейстері ({scores.ethics} / 25 балл)</span>
            </h4>
            <p className="text-slate-600 text-xs sm:text-sm mt-1">
              Желідегі сыпайылық, кибербуллингтің алдын алу және авторлық құқық бойынша дұрыс шешімді таңдаңыз.
            </p>
          </div>

          <div className="space-y-4">
            {ETHICS_CASES.map((c) => {
              const answered = c.id in ethicsAnswered;
              const isOk = ethicsAnswered[c.id];
              const selectedIdx = ethicsSelectedIdx[c.id];
              return (
                <div
                  key={c.id}
                  className="bg-slate-50 p-4 sm:p-5 rounded-xl border border-slate-200 space-y-3"
                >
                  <div>
                    <h5 className="font-extrabold text-slate-900 text-sm sm:text-base">{c.title}</h5>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1">{c.desc}</p>
                  </div>
                  <div className="space-y-2">
                    {c.options.map((opt, idx) => (
                      <button
                        key={opt.text}
                        type="button"
                        onClick={() => handleAnswerEthics(c.id, idx, opt.ok)}
                        className={`w-full text-left p-3 rounded-lg border text-xs sm:text-sm transition-all cursor-pointer ${
                          selectedIdx === idx
                            ? opt.ok
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold'
                              : 'bg-rose-50 border-rose-400 text-rose-900 font-bold'
                            : 'bg-white border-slate-200 hover:border-purple-400 hover:bg-purple-50 text-slate-800'
                        }`}
                      >
                        {opt.text}
                      </button>
                    ))}
                  </div>
                  {answered && (
                    <div
                      className={`p-3 rounded-lg text-xs font-semibold border ${
                        isOk
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-rose-50 border-rose-200 text-rose-800'
                      }`}
                    >
                      {isOk
                        ? '✅ Дұрыс шешім! Сіз кибермәдениет пен этика ережелерін жақсы білесіз.'
                        : '❌ Бұл шешім желідегі этика мен сыйластық қағидаларына қайшы.'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 5: 20-20-20 EYE TIMER */}
      {activeTab === 'eye' && (
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
          <div className="max-w-lg mx-auto text-center space-y-6">
            <div>
              <h4 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center justify-center gap-2">
                <span className="bg-sky-100 text-sky-700 p-2 rounded-lg text-base">⏱️</span>
                <span>20-20-20 Көзге арналған үзіліс таймері</span>
              </h4>
              <p className="text-slate-600 text-xs sm:text-sm mt-2">
                Әр 20 минут сайын 20 секунд бойы 20 фут (~6 метр) қашықтыққа қарап, көзге демалыс беріңіз.
              </p>
            </div>

            <div className="bg-sky-50 border-2 border-sky-200 rounded-3xl py-9 px-6">
              <div className="text-5xl sm:text-6xl font-extrabold font-mono text-sky-700 tracking-wider">
                00:{formattedSeconds}
              </div>
              <p className="text-xs text-sky-700 mt-3 font-semibold flex items-center justify-center gap-1.5">
                <Eye className="w-4 h-4" />
                <span>Терезеден алысқа қарап, көзіңізді баяу жыпылықтатыңыз</span>
              </p>
            </div>

            <div className="flex justify-center gap-3">
              <button
                type="button"
                disabled={timerRunning || eyeSeconds === 0}
                onClick={() => setTimerRunning(true)}
                className="bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-xl shadow-md transition-all cursor-pointer text-sm"
              >
                ▶️ Бастау
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setEyeSeconds(20);
                }}
                className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold py-3 px-6 rounded-xl transition-all cursor-pointer text-sm"
              >
                🔄 Қайта орнату
              </button>
            </div>
          </div>
        </section>
      )}

      {/* TAB 6: 100-POINT GRADING & DIAGNOSTICS */}
      {activeTab === 'grade' && (
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-7 space-y-6">
          <div>
            <h4 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <span className="bg-indigo-100 text-indigo-700 p-2 rounded-lg text-base">🏆</span>
              <span>100 баллдық шкала бойынша қорытынды диагностика және бағалау</span>
            </h4>
            <p className="text-slate-600 text-xs sm:text-sm mt-1">
              Барлық 4 практикалық тренажердің нәтижесі жинақталып, автоматты түрде 100 баллдық жүйемен бағаланады.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-3">
              {[
                {
                  title: '1. Эрго-конструктор (Жұмыс орны)',
                  sub: 'Үстел, орындық, көру қашықтығы, жарық',
                  val: scores.ergo,
                  color: 'text-blue-600',
                },
                {
                  title: '2. Құпиясөз лабораториясы',
                  sub: '12+ таңба, регистр, сандар және арнайы символдар',
                  val: scores.password,
                  color: 'text-emerald-600',
                },
                {
                  title: '3. Фишинг-детектор',
                  sub: 'Алаяқтық пен қауіпсіз хабарламаларды ажырату',
                  val: scores.phishing,
                  color: 'text-amber-600',
                },
                {
                  title: '4. Кибермәдениет кейстері',
                  sub: 'Кибербуллингтің алдын алу және авторлық құқық',
                  val: scores.ethics,
                  color: 'text-purple-600',
                },
              ].map((row) => (
                <div
                  key={row.title}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-slate-800 text-sm">{row.title}</div>
                    <div className="text-xs text-slate-500">{row.sub}</div>
                  </div>
                  <div className={`text-lg font-extrabold shrink-0 ${row.color}`}>
                    {row.val} / 25
                  </div>
                </div>
              ))}

              <div className="mt-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
                <div className="bg-slate-100 px-4 py-2 text-xs font-extrabold text-slate-700 uppercase">
                  100 баллдық бағалау шкаласы
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 text-xs text-center divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                  <div className="p-3 bg-emerald-50 text-emerald-800">
                    <b>85–100 балл</b>
                    <br />
                    «5» (Өте жақсы)
                  </div>
                  <div className="p-3 bg-blue-50 text-blue-800">
                    <b>65–84 балл</b>
                    <br />
                    «4» (Жақсы)
                  </div>
                  <div className="p-3 bg-amber-50 text-amber-800">
                    <b>40–64 балл</b>
                    <br />
                    «3» (Қанағаттанарлық)
                  </div>
                  <div className="p-3 bg-rose-50 text-rose-800">
                    <b>0–39 балл</b>
                    <br />
                    «2» (Қайталау қажет)
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-indigo-600 to-blue-700 text-white p-6 rounded-2xl shadow-lg flex flex-col justify-between text-center gap-5">
              <div>
                <div className="text-xs uppercase tracking-widest text-indigo-100 font-bold">
                  Қорытынды нәтиже
                </div>
                <div className="text-5xl font-extrabold my-4">{totalScore} / 100</div>
                <div className="inline-block px-3.5 py-1.5 rounded-xl bg-white/20 text-xs sm:text-sm font-bold mb-3">
                  {gradeSummary.badge}
                </div>
                <p className="text-xs sm:text-sm text-indigo-100 leading-relaxed">
                  {gradeSummary.fb}
                </p>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleSaveTrainerResult}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-2.5 px-4 rounded-xl text-xs sm:text-sm shadow transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {submittedScore || alreadyAwarded ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Нәтижені жаңарту / Жіберу</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Нәтижені сақтау {totalScore >= 65 && canAward ? '(+30 XP)' : ''}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleResetAllScores}
                  className="w-full bg-white/15 hover:bg-white/25 text-white font-semibold py-2.5 px-4 rounded-xl text-xs sm:text-sm border border-white/30 transition-all cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Нәтижені нөлдеу (қайта тапсыру)</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TAB 7: AUTHENTIC INFOGRAPHIC POSTERS */}
      {activeTab === 'infographics' && (
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-7 space-y-5">
          <div>
            <h4 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <span className="bg-blue-100 text-blue-700 p-2 rounded-lg text-base">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <span>Эргономика және киберқауіпсіздік бойынша көрнекі сызбалар</span>
            </h4>
            <p className="text-slate-600 text-xs sm:text-sm mt-1">
              Тренажер тапсырмаларын орындау алдында ресми оқу-көрнекі сызбаларды үлкейтіп қарап, негізгі нормаларды еске түсіріңіз.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5">
            {INFOGRAPHIC_POSTERS.map((poster) => (
              <div
                key={poster.id}
                className="rounded-2xl border border-blue-100 bg-slate-50/70 p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
              >
                <div className="lg:col-span-6 relative group">
                  <button
                    type="button"
                    onClick={() => setZoomPoster(poster)}
                    className="block w-full overflow-hidden rounded-xl border border-blue-200 bg-white shadow-sm cursor-pointer text-left"
                  >
                    <img
                      src={poster.src}
                      alt={poster.title}
                      className="w-full h-auto object-contain transition-transform duration-300 group-hover:scale-[1.01]"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoomPoster(poster)}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-blue-900 cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Толық экранда ашып көру</span>
                  </button>
                </div>
                <div className="lg:col-span-6 space-y-2.5">
                  <h5 className="text-base sm:text-lg font-extrabold text-[#0f1b4d]">
                    {poster.title}
                  </h5>
                  <p className="text-xs sm:text-sm text-slate-600">{poster.subtitle}</p>
                  <ul className="space-y-1.5 pt-1">
                    {poster.highlights.map((h) => (
                      <li
                        key={h}
                        className="text-xs sm:text-sm text-slate-800 bg-white rounded-lg px-3 py-2 border border-blue-100 font-medium"
                      >
                        • {h}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Modal for Infographics */}
      {zoomPoster && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-center"
          onClick={() => setZoomPoster(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <h5 className="font-extrabold text-[#0f1b4d] text-sm sm:text-base">
                  {zoomPoster.title}
                </h5>
                <p className="text-xs text-slate-500">{zoomPoster.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setZoomPoster(null)}
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 grid place-items-center text-slate-700 cursor-pointer"
                aria-label="Сызбаны жабу"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-auto bg-slate-100 flex-1 flex items-center justify-center">
              <img
                src={zoomPoster.src}
                alt={zoomPoster.title}
                className="max-w-full max-h-[75vh] object-contain rounded-lg shadow"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
