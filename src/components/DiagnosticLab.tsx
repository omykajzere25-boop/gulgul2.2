import { useEffect, useRef, useState } from 'react';
import type { UserSession } from '../types/curriculum';

type SchemeKind = 'network' | 'hardware';

interface ElementInfo {
  id: string;
  label: string;
  role: string;
}

interface ModeSpec {
  id: string;
  label: string;
  hypothesisCorrect: string;
  note: string;
  hint: string;
}

const NETWORK_ELEMENTS: ElementInfo[] = [
  {
    id: 'client',
    label: 'Клиент',
    role: 'Пайдаланушы құрылғысы: сұраныс (пакет) жіберіп, жауапты күтеді және кідірісті өлшейді.',
  },
  {
    id: 'router',
    label: 'Маршрутизатор',
    role: 'Пакеттерге ең оңтайлы бағытты таңдап, локалды желі мен сыртқы желіні байланыстырады.',
  },
  {
    id: 'firewall',
    label: 'Брандмауэр',
    role: 'Қауіпсіздік сүзгісі: рұқсат етілген порттарды ғана өткізіп, күдікті трафикті бұғаттайды.',
  },
  {
    id: 'server',
    label: 'Сервер',
    role: 'Сұраныстарды өңдеп, пайдаланушыға қажетті деректер мен қызметтерді қайтарады.',
  },
  {
    id: 'db',
    label: 'Дерекқор',
    role: 'Құрылымдалған ақпаратты сақтайды және сервер сұранысы бойынша жылдам іздеу жүргізеді.',
  },
];

const HARDWARE_ELEMENTS: ElementInfo[] = [
  {
    id: 'psu',
    label: 'Қуат көзі',
    role: 'Жүйенің барлық бөліктерін тұрақты электр кернеуімен қамтамасыз етеді.',
  },
  {
    id: 'cpu',
    label: 'CPU',
    role: 'Орталық процессор: барлық есептеулер мен бағдарламалық нұсқауларды орындайды.',
  },
  {
    id: 'ram',
    label: 'RAM',
    role: 'Жедел жад: ағымдағы бағдарламалар мен деректерді процессорға лезде жеткізеді.',
  },
  {
    id: 'ssd',
    label: 'SSD',
    role: 'Тұрақты жинақтағыш: жүйе мен файлдарды сақтайды; бос орын аз болса, жылдамдық төмендейді.',
  },
  {
    id: 'cooler',
    label: 'Салқындату',
    role: 'Процессордан жылуды шығарып, қызып кетуден және өнімділіктің түсуінен (троттлинг) қорғайды.',
  },
];

const NETWORK_MODES: ModeSpec[] = [
  {
    id: 'normal',
    label: 'Ақаусыз оқу моделі',
    hypothesisCorrect: 'normal_ok',
    note: 'Базалық жүктеме кезінде пакеттер кедергісіз өтеді. Кідіріс төмен, өткізу қабілеті жоғары, жоғалған пакет 0%.',
    hint: 'Пакет жіберу батырмасын 2–3 рет басып, кідіріс пен өткізу қабілетінің тұрақты екенін бақылаңыз.',
  },
  {
    id: 'congestion',
    label: 'Желілік кептеліс (пакет жоғалуы)',
    hypothesisCorrect: 'net_congestion',
    note: 'Арна артық жүктелгендіктен кідіріс күрт өседі және пакеттердің бір бөлігі жоғалады.',
    hint: '3 с бақылау кезінде жоғалған пакет пайызы мен кідірістің өсуіне назар аударыңыз.',
  },
  {
    id: 'firewall',
    label: 'Брандмауэр порты жабық',
    hypothesisCorrect: 'fw_blocked',
    note: 'Қауіпсіздік сүзгісі қажетті портты бұғаттап тұр: өткізу қабілеті 0-ге түсіп, жауап келмейді.',
    hint: 'Брандмауэр элементін басып қызметін оқыңыз да, сұраныс неге өтпей жатқанын түсіндіріңіз.',
  },
  {
    id: 'overload',
    label: 'Сервер жүктемесі шектен тыс',
    hypothesisCorrect: 'server_overload',
    note: 'Клиенттен сұраныс өтіп тұр, бірақ сервер ресурстары толғандықтан жауап баяу қайтады.',
    hint: 'Пакет жіберу кезінде өткізу қабілетінің төмендеп, кідірістің артқанын салыстырыңыз.',
  },
];

const HARDWARE_MODES: ModeSpec[] = [
  {
    id: 'normal',
    label: 'Ақаусыз оқу моделі',
    hypothesisCorrect: 'hw_normal',
    note: 'Температура қалыпты деңгейде (42–58 °C), RAM жеткілікті, өнімділік тұрақты жоғары.',
    hint: 'Жүктеме беруді басып, температура мен RAM өсімі қалыпты шекте екенін тексеріңіз.',
  },
  {
    id: 'ram_low',
    label: 'Жедел жад (RAM) жеткіліксіз',
    hypothesisCorrect: 'hw_ram',
    note: 'RAM 90%-дан асқанда жүйе SSD дискін уақытша жад ретінде пайдаланып, өнімділік күрт төмендейді.',
    hint: 'RAM көрсеткішінің өсуі мен өнімділік ұпайының түсуі арасындағы байланысты қараңыз.',
  },
  {
    id: 'overheat',
    label: 'Салқындату әлсіреген (қызу)',
    hypothesisCorrect: 'hw_heat',
    note: 'Жылу дұрыс шығарылмағандықтан CPU температурасы 85 °C-тан асып, қорғаныс (троттлинг) іске қосылады.',
    hint: 'Салқындату батырмасын басып көріңіз: температура түскенде өнімділік қалай өзгереді?',
  },
  {
    id: 'ssd_full',
    label: 'SSD дискісі толып қалған',
    hypothesisCorrect: 'hw_ssd',
    note: 'Жинақтағышта бос орын қалмағанда деректерді оқу/жазу баяулап, жалпы өнімділік төмендейді.',
    hint: 'CPU температурасы қалыпты болса да, өнімділік неге төмен екенін ойланыңыз.',
  },
];

const HYPOTHESIS_OPTIONS: Record<SchemeKind, { value: string; label: string }[]> = {
  network: [
    { value: 'normal_ok', label: 'Жүйе қалыпты: арна бос, пакеттер жоғалмайды' },
    { value: 'net_congestion', label: 'Желілік кептеліс: кідіріс өсіп, пакеттер жоғалады' },
    { value: 'fw_blocked', label: 'Брандмауэр порты жабық: сұраныстар бұғатталуда' },
    { value: 'server_overload', label: 'Сервер артық жүктелген: жауап беру баяулаған' },
  ],
  hardware: [
    { value: 'hw_normal', label: 'Архитектура теңгерімді: қызу да, жад тапшылығы да жоқ' },
    { value: 'hw_ram', label: 'RAM жеткіліксіз: жүйе баяу свопқа жүгінеді' },
    { value: 'hw_heat', label: 'Салқындату жеткіліксіз: қызып кетуден троттлинг болады' },
    { value: 'hw_ssd', label: 'SSD толып қалған: деректермен алмасу баяулайды' },
  ],
};

interface DiagnosticLabProps {
  user: UserSession;
  onNavigate: (hash: string) => void;
  onAward: (lessonIndex: number, key: string, xp: number) => void;
}

export function DiagnosticLab({ user, onNavigate, onAward }: DiagnosticLabProps) {
  const [scheme, setScheme] = useState<SchemeKind>('network');
  const [modeId, setModeId] = useState<string>('normal');
  const [selectedEl, setSelectedEl] = useState<ElementInfo | null>(null);
  const [steps, setSteps] = useState(0);
  const [observing, setObserving] = useState(false);
  const [hypothesis, setHypothesis] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const timerRef = useRef<number | null>(null);

  const modes = scheme === 'network' ? NETWORK_MODES : HARDWARE_MODES;
  const activeMode = modes.find((m) => m.id === modeId) || modes[0];
  const elements = scheme === 'network' ? NETWORK_ELEMENTS : HARDWARE_ELEMENTS;

  // Derived synthetic telemetry metrics
  const netMetrics = (() => {
    const s = Math.min(steps, 6);
    if (modeId === 'normal') {
      return { latency: 12 + s * 2, throughput: 120 + s * 15, loss: 0 };
    }
    if (modeId === 'congestion') {
      return { latency: 35 + s * 42, throughput: Math.max(25, 110 - s * 14), loss: Math.min(48, s * 8) };
    }
    if (modeId === 'firewall') {
      return { latency: 0, throughput: 0, loss: s > 0 ? 100 : 0 };
    }
    return { latency: 48 + s * 55, throughput: Math.max(12, 85 - s * 12), loss: Math.min(18, s * 3) };
  })();

  const hwMetrics = (() => {
    const s = Math.min(steps, 6);
    if (modeId === 'normal') {
      return { temp: 40 + s * 3, ram: 28 + s * 7, score: 96 - s * 1 };
    }
    if (modeId === 'ram_low') {
      return { temp: 46 + s * 3, ram: Math.min(99, 68 + s * 6), score: Math.max(24, 78 - s * 9) };
    }
    if (modeId === 'overheat') {
      return { temp: Math.min(98, 56 + s * 8), ram: 38 + s * 5, score: Math.max(22, 88 - s * 11) };
    }
    return { temp: 43 + s * 2, ram: 42 + s * 4, score: Math.max(30, 74 - s * 7) };
  })();

  const stopTimer = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setObserving(false);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const resetExperiment = () => {
    stopTimer();
    setSteps(0);
    setHypothesis('');
    setFeedback(null);
  };

  const switchScheme = (next: SchemeKind) => {
    stopTimer();
    setScheme(next);
    setModeId('normal');
    setSelectedEl(null);
    setSteps(0);
    setHypothesis('');
    setFeedback(null);
  };

  const handleObserve = () => {
    if (observing) return;
    setObserving(true);
    let ticks = 0;
    timerRef.current = window.setInterval(() => {
      ticks += 1;
      setSteps((p) => Math.min(6, p + 1));
      if (ticks >= 3) {
        stopTimer();
      }
    }, 900);
  };

  const handleCheckHypothesis = () => {
    if (!hypothesis) return;
    const ok = hypothesis === activeMode.hypothesisCorrect;
    if (ok) {
      setFeedback({
        ok: true,
        msg: 'Дұрыс болжам! Көрсеткіштер мен себебі нақты анықталды. (+15 XP)',
      });
      onAward(-1, `diag_lab_${scheme}_${modeId}`, 15);
    } else {
      setFeedback({
        ok: false,
        msg: 'Әзірге сәйкес емес. Батырмаларды басып көрсеткіштерді қайта салыстырыңыз немесе кеңесті ашыңыз.',
      });
    }
  };

  const isElActive = (id: string) => selectedEl?.id === id;
  const strokeFor = (id: string, danger?: boolean) =>
    isElActive(id) ? '#c99142' : danger ? '#e11d48' : '#0284c7';

  return (
    <div className="space-y-6">
      {/* Header matching screenshot 1 */}
      <div>
        <div className="tk-screen-title">
          <div>
            <div className="tk-eyebrow">Болжамдарды тексеріңіз</div>
            <h1 className="tk-h1 !mb-2">Диагностикалық зертхана</h1>
          </div>
          <span className="tk-chip">
            {user.role === 't' ? 'Оқытушы' : 'Профиль'}: {user.group || user.name}
          </span>
        </div>
        <p className="tk-lead">
          Жағдайды өзгертіңіз, көрсеткіштерді бақылаңыз және өзгеріс себебін түсіндіріңіз.
        </p>
      </div>

      {/* Two scheme switcher pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => switchScheme('network')}
          className={`px-5 py-2.5 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${
            scheme === 'network'
              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906] shadow-xs'
              : 'bg-white/90 border-blue-200 text-[#0f1b4d] hover:bg-white'
          }`}
        >
          Желілік сұлба
        </button>
        <button
          type="button"
          onClick={() => switchScheme('hardware')}
          className={`px-5 py-2.5 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${
            scheme === 'hardware'
              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906] shadow-xs'
              : 'bg-white/90 border-blue-200 text-[#0f1b4d] hover:bg-white'
          }`}
        >
          Жүйелік архитектура сұлбасы
        </button>
      </div>

      {/* Main 2-column grid matching screenshot 1 & 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {/* Left Card: Interactive Functional SVG Schematic */}
        <section className="tk-card !rounded-[20px] flex flex-col justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0f1b4d] mb-4">
              {scheme === 'network'
                ? 'Желі: кідіріс және қауіпсіздік'
                : 'Компьютер: жүктеме және температура'}
            </h2>

            <div className="rounded-2xl border border-blue-200/80 bg-[#f4f9ff] p-4 overflow-x-auto">
              {scheme === 'network' ? (
                <svg
                  viewBox="0 0 560 280"
                  className="w-full h-auto min-w-[380px]"
                  role="img"
                  aria-label="Желілік сұлба"
                >
                  {/* Connecting lines */}
                  <line x1="100" y1="140" x2="180" y2="140" stroke="#94a3b8" strokeWidth="4" />
                  <line
                    x1="250"
                    y1="140"
                    x2="310"
                    y2="140"
                    stroke={modeId === 'firewall' ? '#e11d48' : '#0ea5e9'}
                    strokeWidth="4"
                    strokeDasharray={modeId === 'firewall' ? '6 6' : undefined}
                  />
                  <line x1="370" y1="140" x2="430" y2="140" stroke="#94a3b8" strokeWidth="4" />
                  <line x1="470" y1="180" x2="470" y2="215" stroke="#94a3b8" strokeWidth="4" />
                  {/* Return feedback line */}
                  <polyline
                    points="470,100 470,55 65,55 65,105"
                    fill="none"
                    stroke={steps > 0 && modeId !== 'firewall' ? '#0284c7' : '#cbd5e1'}
                    strokeWidth="3"
                    strokeDasharray="6 4"
                  />

                  {/* Client */}
                  <g
                    className="cursor-pointer"
                    onClick={() => setSelectedEl(elements[0])}
                  >
                    <rect
                      x="25"
                      y="105"
                      width="80"
                      height="70"
                      rx="10"
                      fill="#ffffff"
                      stroke={strokeFor('client')}
                      strokeWidth="3"
                    />
                    <rect x="42" y="122" width="46" height="28" rx="4" fill="#e0f2fe" />
                    <line x1="50" y1="160" x2="80" y2="160" stroke="#0284c7" strokeWidth="3" />
                    <text x="65" y="198" textAnchor="middle" fill="#0f1b4d" fontSize="13" fontWeight="700">
                      Клиент
                    </text>
                  </g>

                  {/* Router */}
                  <g
                    className="cursor-pointer"
                    onClick={() => setSelectedEl(elements[1])}
                  >
                    <circle
                      cx="215"
                      cy="140"
                      r="36"
                      fill="#ffffff"
                      stroke={strokeFor('router', modeId === 'congestion')}
                      strokeWidth="3"
                    />
                    <polygon points="215,120 232,152 198,152" fill="none" stroke="#0284c7" strokeWidth="2.5" />
                    <text x="215" y="198" textAnchor="middle" fill="#0f1b4d" fontSize="13" fontWeight="700">
                      Маршрутизатор
                    </text>
                  </g>

                  {/* Firewall */}
                  <g
                    className="cursor-pointer"
                    onClick={() => setSelectedEl(elements[2])}
                  >
                    <polygon
                      points="310,115 340,140 310,165"
                      fill="#ffffff"
                      stroke={strokeFor('firewall', modeId === 'firewall')}
                      strokeWidth="3"
                    />
                    <polygon
                      points="370,115 340,140 370,165"
                      fill="#ffffff"
                      stroke={strokeFor('firewall', modeId === 'firewall')}
                      strokeWidth="3"
                    />
                    <text x="340" y="102" textAnchor="middle" fill="#0f1b4d" fontSize="13" fontWeight="700">
                      Брандмауэр
                    </text>
                  </g>

                  {/* Server */}
                  <g
                    className="cursor-pointer"
                    onClick={() => setSelectedEl(elements[3])}
                  >
                    <rect
                      x="430"
                      y="100"
                      width="80"
                      height="80"
                      rx="10"
                      fill="#ffffff"
                      stroke={strokeFor('server', modeId === 'overload')}
                      strokeWidth="3"
                    />
                    <line x1="446" y1="122" x2="494" y2="122" stroke="#0284c7" strokeWidth="3" />
                    <line x1="446" y1="140" x2="494" y2="140" stroke="#0284c7" strokeWidth="3" />
                    <line x1="446" y1="158" x2="494" y2="158" stroke="#0284c7" strokeWidth="3" />
                    <text x="470" y="88" textAnchor="middle" fill="#0f1b4d" fontSize="13" fontWeight="700">
                      Сервер
                    </text>
                  </g>

                  {/* Database */}
                  <g
                    className="cursor-pointer"
                    onClick={() => setSelectedEl(elements[4])}
                  >
                    <ellipse
                      cx="470"
                      cy="225"
                      rx="38"
                      ry="12"
                      fill="#ffffff"
                      stroke={strokeFor('db')}
                      strokeWidth="3"
                    />
                    <path
                      d="M432,225 v24 a38,12 0 0,0 76,0 v-24"
                      fill="#ffffff"
                      stroke={strokeFor('db')}
                      strokeWidth="3"
                    />
                    <text x="470" y="274" textAnchor="middle" fill="#0f1b4d" fontSize="13" fontWeight="700">
                      Дерекқор
                    </text>
                  </g>
                </svg>
              ) : (
                <svg
                  viewBox="0 0 560 280"
                  className="w-full h-auto min-w-[380px]"
                  role="img"
                  aria-label="Жүйелік архитектура сұлбасы"
                >
                  {/* Bus lines */}
                  <line x1="105" y1="140" x2="195" y2="140" stroke="#94a3b8" strokeWidth="4" />
                  <line x1="285" y1="140" x2="365" y2="140" stroke="#0284c7" strokeWidth="4" />
                  <line x1="240" y1="95" x2="240" y2="62" stroke="#94a3b8" strokeWidth="4" />
                  <line x1="415" y1="140" x2="465" y2="140" stroke="#94a3b8" strokeWidth="4" />
                  <polyline
                    points="240,185 240,225 495,225 495,180"
                    fill="none"
                    stroke={steps > 0 ? '#0284c7' : '#cbd5e1'}
                    strokeWidth="3"
                    strokeDasharray="6 4"
                  />

                  {/* PSU */}
                  <g className="cursor-pointer" onClick={() => setSelectedEl(elements[0])}>
                    <rect
                      x="25"
                      y="105"
                      width="80"
                      height="70"
                      rx="10"
                      fill="#ffffff"
                      stroke={strokeFor('psu')}
                      strokeWidth="3"
                    />
                    <text x="65" y="146" textAnchor="middle" fill="#0284c7" fontSize="18" fontWeight="800">
                      ⚡
                    </text>
                    <text x="65" y="198" textAnchor="middle" fill="#0f1b4d" fontSize="13" fontWeight="700">
                      Қуат көзі
                    </text>
                  </g>

                  {/* CPU */}
                  <g className="cursor-pointer" onClick={() => setSelectedEl(elements[1])}>
                    <rect
                      x="195"
                      y="95"
                      width="90"
                      height="90"
                      rx="12"
                      fill="#ffffff"
                      stroke={strokeFor('cpu', modeId === 'overheat')}
                      strokeWidth="3"
                    />
                    <text x="240" y="138" textAnchor="middle" fill="#0f1b4d" fontSize="16" fontWeight="800">
                      CPU
                    </text>
                    <text x="240" y="158" textAnchor="middle" fill="#526291" fontSize="12" fontWeight="700">
                      {hwMetrics.temp} °C
                    </text>
                  </g>

                  {/* Cooler */}
                  <g className="cursor-pointer" onClick={() => setSelectedEl(elements[4])}>
                    <rect
                      x="185"
                      y="20"
                      width="110"
                      height="42"
                      rx="10"
                      fill="#ffffff"
                      stroke={strokeFor('cooler', modeId === 'overheat')}
                      strokeWidth="3"
                    />
                    <text x="240" y="46" textAnchor="middle" fill="#0f1b4d" fontSize="13" fontWeight="700">
                      Салқындату
                    </text>
                  </g>

                  {/* RAM */}
                  <g className="cursor-pointer" onClick={() => setSelectedEl(elements[2])}>
                    <rect
                      x="365"
                      y="95"
                      width="60"
                      height="90"
                      rx="8"
                      fill="#ffffff"
                      stroke={strokeFor('ram', modeId === 'ram_low')}
                      strokeWidth="3"
                    />
                    <text x="395" y="138" textAnchor="middle" fill="#0f1b4d" fontSize="14" fontWeight="800">
                      RAM
                    </text>
                    <text x="395" y="158" textAnchor="middle" fill="#526291" fontSize="11" fontWeight="700">
                      {hwMetrics.ram}%
                    </text>
                  </g>

                  {/* SSD */}
                  <g className="cursor-pointer" onClick={() => setSelectedEl(elements[3])}>
                    <rect
                      x="465"
                      y="100"
                      width="70"
                      height="80"
                      rx="10"
                      fill="#ffffff"
                      stroke={strokeFor('ssd', modeId === 'ssd_full')}
                      strokeWidth="3"
                    />
                    <text x="500" y="145" textAnchor="middle" fill="#0f1b4d" fontSize="14" fontWeight="800">
                      SSD
                    </text>
                    <text x="500" y="200" textAnchor="middle" fill="#0f1b4d" fontSize="12" fontWeight="700">
                      Жинақтағыш
                    </text>
                  </g>
                </svg>
              )}
            </div>
          </div>

          <div className="border-l-4 border-[#0284c7] bg-sky-50/90 px-4 py-3 rounded-r-xl text-sm text-[#0f1b4d]">
            {selectedEl ? (
              <>
                <b>{selectedEl.label}:</b> {selectedEl.role}
              </>
            ) : (
              'Қызметін білу үшін сұлба элементін басыңыз.'
            )}
          </div>
        </section>

        {/* Right Card: Mode Selector + 3 Live Metrics + 4 Action Buttons + Hypothesis Check */}
        <section className="tk-card !rounded-[20px] flex flex-col gap-5">
          <div>
            <label
              htmlFor="diag-mode-select"
              className="block text-sm font-extrabold text-[#0f1b4d] mb-2"
            >
              Зерттеу режимі
            </label>
            <select
              id="diag-mode-select"
              value={modeId}
              onChange={(e) => {
                stopTimer();
                setModeId(e.target.value);
                setSteps(0);
                setHypothesis('');
                setFeedback(null);
              }}
              className="tk-input w-full"
            >
              {modes.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {/* 3 Metric Boxes */}
          <div className="grid grid-cols-3 gap-3">
            {scheme === 'network' ? (
              <>
                <div className="rounded-2xl border border-blue-200/80 bg-[#f4f9ff] p-3.5">
                  <div className="text-xl sm:text-2xl font-extrabold text-[#0284c7] tabular-nums leading-tight">
                    {netMetrics.latency} мс
                  </div>
                  <div className="text-xs text-[#526291] font-semibold mt-1">Кідіріс</div>
                </div>
                <div className="rounded-2xl border border-blue-200/80 bg-[#f4f9ff] p-3.5">
                  <div className="text-xl sm:text-2xl font-extrabold text-[#0284c7] tabular-nums leading-tight">
                    {netMetrics.throughput} Мб/с
                  </div>
                  <div className="text-xs text-[#526291] font-semibold mt-1">Өткізу қабілеті</div>
                </div>
                <div className="rounded-2xl border border-blue-200/80 bg-[#f4f9ff] p-3.5">
                  <div className="text-xl sm:text-2xl font-extrabold text-[#0284c7] tabular-nums leading-tight">
                    {netMetrics.loss}%
                  </div>
                  <div className="text-xs text-[#526291] font-semibold mt-1">Жоғалған пакет</div>
                </div>
              </>
            ) : (
              <>
                <div className="rounded-2xl border border-blue-200/80 bg-[#f4f9ff] p-3.5">
                  <div className="text-xl sm:text-2xl font-extrabold text-[#0284c7] tabular-nums leading-tight">
                    {hwMetrics.temp} °C
                  </div>
                  <div className="text-xs text-[#526291] font-semibold mt-1">CPU температура</div>
                </div>
                <div className="rounded-2xl border border-blue-200/80 bg-[#f4f9ff] p-3.5">
                  <div className="text-xl sm:text-2xl font-extrabold text-[#0284c7] tabular-nums leading-tight">
                    {hwMetrics.ram}%
                  </div>
                  <div className="text-xs text-[#526291] font-semibold mt-1">RAM жүктемесі</div>
                </div>
                <div className="rounded-2xl border border-blue-200/80 bg-[#f4f9ff] p-3.5">
                  <div className="text-xl sm:text-2xl font-extrabold text-[#0284c7] tabular-nums leading-tight">
                    {hwMetrics.score}
                  </div>
                  <div className="text-xs text-[#526291] font-semibold mt-1">Өнімділік</div>
                </div>
              </>
            )}
          </div>

          {/* 4 Control Buttons */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSteps((p) => Math.min(6, p + 1))}
              className="px-4 py-2.5 rounded-xl bg-[#f5b041] hover:bg-[#e59f30] text-[#3d2502] font-extrabold text-sm shadow-xs transition-colors cursor-pointer"
            >
              {scheme === 'network' ? 'Пакет жіберу' : 'Жүктеме беру'}
            </button>
            <button
              type="button"
              disabled={observing}
              onClick={handleObserve}
              className="tk-btn !rounded-xl"
            >
              {observing ? 'Бақылануда…' : '3 с бақылау'}
            </button>
            <button
              type="button"
              onClick={() => setSteps((p) => Math.max(0, p - 1))}
              className="tk-btn !rounded-xl"
            >
              {scheme === 'network' ? 'Қайтару' : 'Салқындату'}
            </button>
            <button
              type="button"
              onClick={resetExperiment}
              className="tk-btn !rounded-xl"
            >
              Тәжірибені тазалау
            </button>
          </div>

          {/* Model Description */}
          <div className="space-y-2 text-sm text-slate-700 leading-relaxed">
            <p>
              <b className="text-[#0f1b4d]">Модель:</b> {activeMode.note}
            </p>
            <p className="text-[#526291]">
              Оқу үлгісіндегі сандар жасанды түрде есептелген. Қайтару қадамы нақты жүйедегі
              өшіру жылдамдығын емес, салыстырмалы өзгерісті көрсетеді.
            </p>
          </div>

          <details className="border-t border-blue-100 pt-3">
            <summary className="cursor-pointer font-bold text-[#0284c7] text-sm">
              Әрекетке кеңес
            </summary>
            <p className="mt-2 text-sm text-slate-600">{activeMode.hint}</p>
          </details>

          {/* Hypothesis Verification */}
          <div className="pt-2 border-t border-blue-100 space-y-2.5">
            <label
              htmlFor="diag-hyp-select"
              className="block text-sm font-extrabold text-[#0f1b4d]"
            >
              Сіздің болжамыңыз
            </label>
            <div className="flex flex-wrap sm:flex-nowrap gap-2">
              <select
                id="diag-hyp-select"
                value={hypothesis}
                onChange={(e) => {
                  setHypothesis(e.target.value);
                  setFeedback(null);
                }}
                className="tk-input flex-1 min-w-[200px]"
              >
                <option value="">Түсіндірмені таңдаңыз</option>
                {HYPOTHESIS_OPTIONS[scheme].map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={!hypothesis}
                onClick={handleCheckHypothesis}
                className="tk-btn !rounded-xl shrink-0"
              >
                Болжамды тексеру
              </button>
            </div>
            {feedback && (
              <div className={`tk-feedback !mt-2 ${feedback.ok ? 'good' : 'bad'}`}>
                {feedback.msg}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Bottom full-width card matching screenshot 2 */}
      <section className="tk-card !rounded-[20px] space-y-3">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#0f1b4d]">
          Түсіндіру басудан маңыздырақ
        </h2>
        <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-4xl">
          Байқалған белгіні атаңыз, себебін болжаңыз және тоқтатып тексеру әрекетін ұсыныңыз.
          Көрсеткіштер синтетикалық (оқу мақсатында). Сұлбалар функционалдық сипатта берілген:
          олар нақты жабдықты монтаждау немесе жөндеу нұсқаулығы емес.
        </p>
        <div>
          <button
            type="button"
            onClick={() => onNavigate('#/tests')}
            className="px-5 py-2.5 rounded-xl bg-[#f5b041] hover:bg-[#e59f30] text-[#3d2502] font-extrabold text-sm shadow-xs transition-colors cursor-pointer"
          >
            Жеке бақылауға өту →
          </button>
        </div>
      </section>
    </div>
  );
}
