import { useEffect, useRef, useState } from 'react';
import {
  LESSON11_FAULT_SCENARIOS,
  LESSON11_HOTSPOTS,
  type HotspotSpec,
} from '../data/lesson11Content';
import {
  LESSON21_FAULT_SCENARIOS,
  LESSON21_HOTSPOTS,
} from '../data/lesson21Content';
import {
  LESSON22_FAULT_SCENARIOS,
  LESSON22_HOTSPOTS,
} from '../data/lesson22Content';
import {
  LESSON32_FAULT_SCENARIOS,
  LESSON32_HOTSPOTS,
} from '../data/lesson32Content';
import {
  LESSON42_FAULT_SCENARIOS,
  LESSON42_HOTSPOTS,
} from '../data/lesson42Content';
import {
  LESSON52_FAULT_SCENARIOS,
  LESSON52_HOTSPOTS,
} from '../data/lesson52Content';
import {
  LESSON62_FAULT_SCENARIOS,
  LESSON62_HOTSPOTS,
} from '../data/lesson62Content';
import {
  LESSON72_FAULT_SCENARIOS,
  LESSON72_HOTSPOTS,
} from '../data/lesson72Content';
import {
  LESSON82_FAULT_SCENARIOS,
  LESSON82_HOTSPOTS,
} from '../data/lesson82Content';
import {
  LESSON92_FAULT_SCENARIOS,
  LESSON92_HOTSPOTS,
} from '../data/lesson92Content';
import {
  LESSON102_FAULT_SCENARIOS,
  LESSON102_HOTSPOTS,
} from '../data/lesson102Content';
import {
  LESSON23_FAULT_SCENARIOS,
  LESSON23_HOTSPOTS,
} from '../data/lesson23Content';
import {
  LESSON33_FAULT_SCENARIOS,
  LESSON33_HOTSPOTS,
} from '../data/lesson33Content';
import {
  LESSON34_FAULT_SCENARIOS,
  LESSON34_HOTSPOTS,
} from '../data/lesson34Content';
import {
  LESSON41_FAULT_SCENARIOS,
  LESSON41_HOTSPOTS,
} from '../data/lesson41Content';
import {
  LESSON51_FAULT_SCENARIOS,
  LESSON51_HOTSPOTS,
} from '../data/lesson51Content';
import {
  LESSON53_FAULT_SCENARIOS,
  LESSON53_HOTSPOTS,
} from '../data/lesson53Content';
import {
  LESSON61_FAULT_SCENARIOS,
  LESSON61_HOTSPOTS,
} from '../data/lesson61Content';
import { N, lessonNum, secOf } from '../utils/storage';
import type {
  UserProgress,
  UserSession,
  WorkSubmitPayload,
} from '../types/curriculum';
import { Hand3DBuilderGame } from './Hand3DBuilderGame';
import { Hand3DStudioGame } from './Hand3DStudioGame';
import { Workstation3DScene } from './Lesson11Visuals';
import { AIEcosystem3DInspector, Neuron3DScene } from './Lesson21Visuals';
import { Blockchain3DScene, BlockchainCore3DInspector } from './Lesson22Visuals';
import { CloudDocsWorkspaceInspector, CloudSync3DScene } from './Lesson32Visuals';
import { Timeline3DScene, TimelineExportInspector3D } from './Lesson42Visuals';
import { RigStitchInspector3D, Sphere88ZN3DScene } from './Lesson52Visuals';
import { WebAnatomyInspector3D, WebLayers3DScene } from './Lesson62Visuals';
import { FileStream3DScene, FileStreamInspector3D } from './Lesson72Visuals';
import { DualLayerInspector3D, ThumbErgonomics3DScene } from './Lesson82Visuals';
import { StartupRadarInspector3D, StartupStages3DScene } from './Lesson92Visuals';
import { NetCoreInspector3D, PacketJourney3DScene } from './Lesson102Visuals';
import { DigitalKazakhstan3DScene, EGovArchInspector3D } from './Lesson23Visuals';
import { MultiSheetWorkbook3DScene, SheetsCoreInspector3D } from './Lesson33Visuals';
import { PresentationLevels3DScene, SlidesArchInspector3D } from './Lesson34Visuals';
import { AVSEditor3DScene, VideoPipelineInspector3D } from './Lesson41Visuals';
import { VRARCompare3DScene, VRARPipelineInspector3D } from './Lesson51Visuals';
import { ImmersiveEcosystemInspector3D, SmartClassroom3DScene } from './Lesson53Visuals';
import { DesignPillars3DScene, WebLayoutInspector3D } from './Lesson61Visuals';
import { ModuleLessonSelector, TwoZoneWorkspace } from './ModuleLessonSelector';

type DiagTabId = 'models_3d' | 'interactive_schemes' | 'sensors_faults';
type SchemeKind = 'electric' | 'hydraulic' | 'network' | 'hardware';
type FaultKind = 'none' | 'overheat' | 'voltage_drop' | 'hydraulic_leak' | 'packet_loss';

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

const ELECTRIC_ELEMENTS: ElementInfo[] = [
  { id: 'source', label: 'Қорек көзі (220/380 В)', role: 'Жүйеге тұрақты немесе айнымалы электр кернеуін береді.' },
  { id: 'breaker', label: 'Автоматты ажыратқыш', role: 'Асқын жүктеме немесе қысқа тұйықталу кезінде тізбекті лезде ажыратады.' },
  { id: 'relay', label: 'Қорғаныс релесі', role: 'Ток пен кернеу шектен асқанда қуатты басқару блогын бұғаттайды.' },
  { id: 'motor', label: 'Электр қозғалтқыш', role: 'Электр энергиясын механикалық айналу қозғалысына түрлендіреді.' },
  { id: 'ground', label: 'Жерге тұйықтау', role: 'Апаттық токты жерге бұрып, жабдық пен операторды қорғайды.' },
];

const HYDRAULIC_ELEMENTS: ElementInfo[] = [
  { id: 'tank', label: 'Май багы', role: 'Жұмыс сұйықтығын сақтайды және жүйеге қайтарады.' },
  { id: 'pump', label: 'Сорғы (Насос)', role: 'Сұйықтықты қысыммен магистраль арқылы жүйеге айдайды.' },
  { id: 'valve', label: 'Кері клапан', role: 'Сұйықтықтың тек бір бағытта өтуін қамтамасыз етіп, қысымды ұстап тұрады.' },
  { id: 'return', label: 'Қайтару клапаны', role: 'Ашылғанда қысымды түсіріп, сұйықтықты бастапқы бакқа қайтарады.' },
  { id: 'cylinder', label: 'Гидроцилиндр', role: 'Сұйықтық қысымын поршеньнің көтеру/итеру күшіне айналдырады.' },
];

const NETWORK_ELEMENTS: ElementInfo[] = [
  { id: 'client', label: 'Клиент', role: 'Сұраныс (пакет) жіберіп, жауапты күтеді және кідірісті өлшейді.' },
  { id: 'router', label: 'Маршрутизатор', role: 'Пакеттерге оңтайлы бағыт таңдап, желілерді байланыстырады.' },
  { id: 'firewall', label: 'Брандмауэр', role: 'Қауіпсіздік сүзгісі: рұқсат етілген порттарды ғана өткізеді.' },
  { id: 'server', label: 'Сервер', role: 'Сұраныстарды өңдеп, қажетті деректерді қайтарады.' },
  { id: 'db', label: 'Дерекқор', role: 'Ақпаратты сақтайды және сервер сұранысы бойынша жылдам іздейді.' },
];

const HARDWARE_ELEMENTS: ElementInfo[] = [
  { id: 'psu', label: 'Қуат көзі', role: 'Жүйенің барлық бөліктерін тұрақты электр кернеуімен қамтамасыз етеді.' },
  { id: 'cpu', label: 'CPU', role: 'Орталық процессор: барлық есептеулер мен нұсқауларды орындайды.' },
  { id: 'ram', label: 'RAM', role: 'Жедел жад: деректерді процессорға лезде жеткізеді.' },
  { id: 'ssd', label: 'SSD', role: 'Тұрақты жинақтағыш: жүйе мен файлдарды сақтайды.' },
  { id: 'cooler', label: 'Салқындату', role: 'Процессордан жылуды шығарып, троттлингтен қорғайды.' },
];

const SCHEME_MODES: Record<SchemeKind, ModeSpec[]> = {
  electric: [
    {
      id: 'normal',
      label: 'Қалыпты оқу моделі',
      hypothesisCorrect: 'el_normal',
      note: 'Кернеу 220 В шегінде тұрақты, іске қосу тогы қалыпты, қорғаныс релесі жасыл күйде.',
      hint: 'Қосу батырмасын 2–3 рет басып, қуат пен ток өсімінің қалыпты екенін бақылаңыз.',
    },
    {
      id: 'overload',
      label: 'Асқын жүктеме (ток артуы)',
      hypothesisCorrect: 'el_overload',
      note: 'Қозғалтқыш жүктемесі шектен асқанда ток күрт өсіп, автоматты ажыратқыш қорғанысқа көшеді.',
      hint: 'Ток (А) шамасы 18 А-дан асқанда не болатынын бақылаңыз.',
    },
    {
      id: 'voltage_drop',
      label: 'Желідегі кернеу төмендеуі',
      hypothesisCorrect: 'el_drop',
      note: 'Кіріс кернеуі 175 В-қа түскендіктен қозғалтқыш қуаты азайып, орам қыза бастайды.',
      hint: 'Кернеу көрсеткішінің түсуі мен қуат тиімділігін салыстырыңыз.',
    },
  ],
  hydraulic: [
    {
      id: 'normal',
      label: 'Қалыпты оқу моделі',
      hypothesisCorrect: 'hy_normal',
      note: 'Поршень ауданы 20 см²; F (кН) = p (МПа) × 20 / 10. Базалық жүктеме 12 кН. Қысым мен жүріс қалыпты өседі.',
      hint: '«Сорғы жүрісі» батырмасын басып, қысым 6 МПа-дан асқанда поршень қалай көтерілетінін қараңыз.',
    },
    {
      id: 'leak',
      label: 'Клапан ақауы (қысым түсуі)',
      hypothesisCorrect: 'hy_leak',
      note: 'Кері клапан толық жабылмағандықтан қысым тез төмендейді және поршень орнынан қозғалмайды.',
      hint: '«3 с бақылау» басып, қысымның неге тұрақтамайтынын тексеріңіз.',
    },
    {
      id: 'heavy',
      label: 'Жүктеме шектен тыс артқан',
      hypothesisCorrect: 'hy_heavy',
      note: 'Жүктеме 24 кН-ға жетті: қозғалыс басталу үшін қысым 12 МПа-дан жоғары көтерілуі тиіс.',
      hint: 'Қысым өскенімен поршень жүрісі баяу басталады — күш формуласын еске түсіріңіз.',
    },
  ],
  network: [
    {
      id: 'normal',
      label: 'Ақаусыз оқу моделі',
      hypothesisCorrect: 'net_normal',
      note: 'Пакеттер кедергісіз өтеді. Кідіріс төмен, өткізу қабілеті жоғары, жоғалған пакет 0%.',
      hint: 'Пакет жіберіп, кідіріс пен өткізу қабілетін тексеріңіз.',
    },
    {
      id: 'congestion',
      label: 'Желілік кептеліс (пакет жоғалуы)',
      hypothesisCorrect: 'net_congestion',
      note: 'Арна артық жүктелгендіктен кідіріс күрт өсіп, пакеттердің бір бөлігі жоғалады.',
      hint: '«3 с бақылау» арқылы жоғалған пакет % өсуін көріңіз.',
    },
    {
      id: 'firewall',
      label: 'Брандмауэр порты жабық',
      hypothesisCorrect: 'net_fw',
      note: 'Қауіпсіздік сүзгісі қажетті портты бұғаттап тұр: өткізу қабілеті 0-ге түседі.',
      hint: 'Брандмауэр элементін басып сипаттамасын оқыңыз.',
    },
  ],
  hardware: [
    {
      id: 'normal',
      label: 'Ақаусыз оқу моделі',
      hypothesisCorrect: 'hw_normal',
      note: 'Температура қалыпты (42–58 °C), RAM жеткілікті, өнімділік тұрақты.',
      hint: 'Жүктеме беріп, температура мен RAM өсімін салыстырыңыз.',
    },
    {
      id: 'overheat',
      label: 'Салқындату әлсіреген (қызу)',
      hypothesisCorrect: 'hw_heat',
      note: 'Жылу дұрыс шығарылмағандықтан CPU температурасы 85 °C-тан асып, троттлинг басталады.',
      hint: 'Салқындату батырмасын басып өнімділіктің қайта өсуін бақылаңыз.',
    },
    {
      id: 'ram_low',
      label: 'Жедел жад (RAM) жеткіліксіз',
      hypothesisCorrect: 'hw_ram',
      note: 'RAM 90%-дан асқанда жүйе SSD свопына жүгініп, өнімділік түседі.',
      hint: 'RAM пайызы мен өнімділік арасындағы байланысты қараңыз.',
    },
  ],
};

const HYPOTHESIS_OPTIONS: Record<SchemeKind, { value: string; label: string }[]> = {
  electric: [
    { value: 'el_normal', label: 'Тізбек қалыпты: кернеу мен ток рұқсат етілген шекте' },
    { value: 'el_overload', label: 'Асқын жүктеме: ток күші артып, қорғаныс релесі іске қосылады' },
    { value: 'el_drop', label: 'Кернеу жеткіліксіз: қуат азайып, қозғалтқыш қызады' },
  ],
  hydraulic: [
    { value: 'hy_normal', label: 'Жүйе қалыпты: қысым мен поршень жүрісі пропорционал өседі' },
    { value: 'hy_leak', label: 'Клапан саңылаусыз емес: сұйықтық ағып, қысым түсіп кетеді' },
    { value: 'hy_heavy', label: 'Жүктеме үлкен: қозғалыс басталу үшін жоғары қысым қажет' },
  ],
  network: [
    { value: 'net_normal', label: 'Желі қалыпты: арна бос, пакеттер жоғалмайды' },
    { value: 'net_congestion', label: 'Желілік кептеліс: кідіріс өсіп, пакеттер жоғалады' },
    { value: 'net_fw', label: 'Брандмауэр порты жабық: сұраныстар бұғатталуда' },
  ],
  hardware: [
    { value: 'hw_normal', label: 'Архитектура теңгерімді: қызу да, жад тапшылығы да жоқ' },
    { value: 'hw_heat', label: 'Салқындату әлсіреген: қызудан процессор жиілігі төмендейді' },
    { value: 'hw_ram', label: 'RAM тапшылығы: жүйе баяу жинақтағышқа жүгінеді' },
  ],
};

const FAULT_SCENARIOS: {
  id: FaultKind;
  label: string;
  cause: string;
  correctAction: string;
}[] = [
  {
    id: 'none',
    label: 'Ақау жоқ (Штаттық режим)',
    cause: 'Барлық сенсор көрсеткіші қалыпты аймақта.',
    correctAction: 'continue',
  },
  {
    id: 'overheat',
    label: 'Имитация: Желдеткіш істен шыққан (қызу)',
    cause: 'Температура 85 °C-тан жоғары: желдеткіш айналымын арттыру немесе жүктемені азайту керек.',
    correctAction: 'cool',
  },
  {
    id: 'voltage_drop',
    label: 'Имитация: Қуат кернеуінің ауытқуы',
    cause: 'Кернеу 185 В-тан төмен немесе 245 В-тан жоғары: тұрақтандырғышты қосу немесе апаттық тоқтату қажет.',
    correctAction: 'estop',
  },
  {
    id: 'hydraulic_leak',
    label: 'Имитация: Гидромагистраль қысымының кемуі',
    cause: 'Қысым 4 МПа-дан төмен түсті: тығыздауышты тексеріп, жүйені тоқтату керек.',
    correctAction: 'estop',
  },
  {
    id: 'packet_loss',
    label: 'Имитация: Сенсор шинасындағы пакет жоғалуы',
    cause: 'Деректер кідірісі 250 мс-тан асты: трафик жүктемесін азайтып, байланысты қайта баптау керек.',
    correctAction: 'reduce',
  },
];

export function DigitalDiagnosticsPage({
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
  const safeIndex = lessonIndex >= 0 && lessonIndex < N ? lessonIndex : 0;
  const selectedMod = secOf(safeIndex);
  const [activeTab, setActiveTab] = useState<DiagTabId>('models_3d');
  const [modelView, setModelView] = useState<'studio' | 'builder'>('studio');

  // Lesson 1.1, 2.1, 2.2, 3.2 & 4.2 Inspector & Fault Scenarios state
  const [activeHotspot, setActiveHotspot] = useState<HotspotSpec>(
    safeIndex === 4
      ? LESSON23_HOTSPOTS[0]
      : safeIndex === 7
        ? LESSON33_HOTSPOTS[0]
        : safeIndex === 8
          ? LESSON34_HOTSPOTS[0]
          : safeIndex === 9
            ? LESSON41_HOTSPOTS[0]
            : safeIndex === 11
              ? LESSON51_HOTSPOTS[0]
              : safeIndex === 13
                ? LESSON53_HOTSPOTS[0]
                : safeIndex === 14
                  ? LESSON61_HOTSPOTS[0]
      : safeIndex === 28
        ? LESSON102_HOTSPOTS[0]
      : safeIndex === 25
        ? LESSON92_HOTSPOTS[0]
      : safeIndex === 22
        ? LESSON82_HOTSPOTS[0]
      : safeIndex === 19
        ? LESSON72_HOTSPOTS[0]
      : safeIndex === 15
        ? LESSON62_HOTSPOTS[0]
        : safeIndex === 12
          ? LESSON52_HOTSPOTS[0]
          : safeIndex === 10
            ? LESSON42_HOTSPOTS[0]
            : safeIndex === 6
              ? LESSON32_HOTSPOTS[0]
              : safeIndex === 3
                ? LESSON22_HOTSPOTS[0]
                : safeIndex === 2
                  ? LESSON21_HOTSPOTS[0]
                  : LESSON11_HOTSPOTS[0]
  );
  const [ergoScenarioIdx, setErgoScenarioIdx] = useState(0);
  const [ergoPick, setErgoPick] = useState<number | null>(null);
  const [ergoChecked, setErgoChecked] = useState(false);

  useEffect(() => {
    setActiveHotspot(
      safeIndex === 4
        ? LESSON23_HOTSPOTS[0]
        : safeIndex === 7
          ? LESSON33_HOTSPOTS[0]
          : safeIndex === 8
            ? LESSON34_HOTSPOTS[0]
            : safeIndex === 9
              ? LESSON41_HOTSPOTS[0]
              : safeIndex === 11
                ? LESSON51_HOTSPOTS[0]
                : safeIndex === 13
                  ? LESSON53_HOTSPOTS[0]
                  : safeIndex === 14
                    ? LESSON61_HOTSPOTS[0]
        : safeIndex === 28
          ? LESSON102_HOTSPOTS[0]
        : safeIndex === 25
          ? LESSON92_HOTSPOTS[0]
        : safeIndex === 22
          ? LESSON82_HOTSPOTS[0]
        : safeIndex === 19
          ? LESSON72_HOTSPOTS[0]
        : safeIndex === 15
          ? LESSON62_HOTSPOTS[0]
          : safeIndex === 12
            ? LESSON52_HOTSPOTS[0]
            : safeIndex === 10
              ? LESSON42_HOTSPOTS[0]
              : safeIndex === 6
                ? LESSON32_HOTSPOTS[0]
                : safeIndex === 3
                  ? LESSON22_HOTSPOTS[0]
                  : safeIndex === 2
                    ? LESSON21_HOTSPOTS[0]
                    : LESSON11_HOTSPOTS[0]
    );
    setErgoScenarioIdx(0);
    setErgoPick(null);
    setErgoChecked(false);
  }, [safeIndex]);

  // Subsection 2: Interactive Schemes state
  const [scheme, setScheme] = useState<SchemeKind>('electric');
  const [modeId, setModeId] = useState('normal');
  const [selectedEl, setSelectedEl] = useState<ElementInfo | null>(null);
  const [steps, setSteps] = useState(0);
  const [observing, setObserving] = useState(false);
  const [hypothesis, setHypothesis] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const timerRef = useRef<number | null>(null);

  // Subsection 3: Virtual Sensors & Control Panel state
  const [fault, setFault] = useState<FaultKind>('none');
  const [loadPct, setLoadPct] = useState(45);
  const [coolerPct, setCoolerPct] = useState(70);
  const [estopActive, setEstopActive] = useState(false);
  const [panelFeedback, setPanelFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const modes = SCHEME_MODES[scheme];
  const activeMode = modes.find((m) => m.id === modeId) || modes[0];
  const elements =
    scheme === 'electric'
      ? ELECTRIC_ELEMENTS
      : scheme === 'hydraulic'
        ? HYDRAULIC_ELEMENTS
        : scheme === 'network'
          ? NETWORK_ELEMENTS
          : HARDWARE_ELEMENTS;

  const stopTimer = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setObserving(false);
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
      if (ticks >= 3) stopTimer();
    }, 850);
  };

  // Synthetic telemetry per scheme
  const s = Math.min(steps, 6);
  const metrics = (() => {
    if (scheme === 'electric') {
      const voltage = modeId === 'voltage_drop' ? 178 - s * 2 : 220 + (s % 2);
      const current = modeId === 'overload' ? 8 + s * 2.6 : 4.2 + s * 1.1;
      const power = Number(((voltage * current) / 1000).toFixed(2));
      return [
        { val: `${voltage} В`, label: 'Кернеу' },
        { val: `${current.toFixed(1)} А`, label: 'Ток күші' },
        { val: `${power} кВт`, label: 'Қуат' },
      ];
    }
    if (scheme === 'hydraulic') {
      const pressure =
        modeId === 'leak' ? Math.max(0, 2.5 - s * 0.3) : Number((s * 4.2).toFixed(1));
      const force = Number(((pressure * 20) / 10).toFixed(1));
      const threshold = modeId === 'heavy' ? 24 : 12;
      const stroke =
        modeId === 'leak' || force < threshold ? 0 : Math.min(60, Math.round((force - threshold) * 4));
      return [
        { val: `${pressure} МПа`, label: 'Қысым' },
        { val: `${force} кН`, label: 'Идеал күш' },
        { val: `${stroke} мм`, label: 'Поршень жүрісі' },
      ];
    }
    if (scheme === 'network') {
      const latency =
        modeId === 'firewall' ? 0 : modeId === 'congestion' ? 35 + s * 42 : 12 + s * 2;
      const throughput =
        modeId === 'firewall' ? 0 : modeId === 'congestion' ? Math.max(20, 115 - s * 15) : 120 + s * 15;
      const loss =
        modeId === 'firewall' ? (s > 0 ? 100 : 0) : modeId === 'congestion' ? Math.min(48, s * 8) : 0;
      return [
        { val: `${latency} мс`, label: 'Кідіріс' },
        { val: `${throughput} Мб/с`, label: 'Өткізу қабілеті' },
        { val: `${loss}%`, label: 'Жоғалған пакет' },
      ];
    }
    const temp = modeId === 'overheat' ? Math.min(98, 56 + s * 8) : 40 + s * 3;
    const ram = modeId === 'ram_low' ? Math.min(99, 68 + s * 6) : 28 + s * 7;
    const score =
      modeId === 'overheat'
        ? Math.max(22, 88 - s * 11)
        : modeId === 'ram_low'
          ? Math.max(24, 78 - s * 9)
          : 96 - s;
    return [
      { val: `${temp} °C`, label: 'CPU температура' },
      { val: `${ram}%`, label: 'RAM жүктемесі' },
      { val: `${score}`, label: 'Өнімділік' },
    ];
  })();

  // Virtual sensors computation
  const sensorTemp = estopActive
    ? 34
    : Math.round(36 + loadPct * 0.65 - coolerPct * 0.25 + (fault === 'overheat' ? 34 : 0));
  const sensorVolt = estopActive
    ? 0
    : fault === 'voltage_drop'
      ? 176
      : Math.round(222 - loadPct * 0.04);
  const sensorPressure = estopActive
    ? 0
    : Number(
        Math.max(
          0.4,
          loadPct * 0.18 - (fault === 'hydraulic_leak' ? 7.5 : 0)
        ).toFixed(1)
      );
  const sensorLatency = estopActive
    ? 0
    : Math.round(10 + loadPct * 0.35 + (fault === 'packet_loss' ? 240 : 0));

  const isElActive = (id: string) => selectedEl?.id === id;
  const strokeFor = (id: string, danger?: boolean) =>
    isElActive(id) ? '#c99142' : danger ? '#e11d48' : '#0284c7';

  const sidebarItems: { id: DiagTabId; label: string }[] = [
    {
      id: 'models_3d',
      label:
        '1. Бөлшектеу/құрастыру мүмкіндігі бар 3D форматындағы агрегаттардың, тораптардың және механизмдердің модельдері',
    },
    {
      id: 'interactive_schemes',
      label: '2. Электр жабдықтары мен гидравликалық жүйелердің интерактивті схемалары',
    },
    {
      id: 'sensors_faults',
      label: '3. Виртуалды сенсорлар, басқару тақталары және имитациялық ақаулар құралдары',
    },
  ];

  const tabOrder: DiagTabId[] = ['models_3d', 'interactive_schemes', 'sensors_faults'];
  const curTabIdx = tabOrder.indexOf(activeTab);

  const activeFaultSpec = FAULT_SCENARIOS.find((f) => f.id === fault) || FAULT_SCENARIOS[0];

  const checkSensorAction = (actionId: string) => {
    const actionLabels: Record<string, string> = {
      continue: 'Жұмысты жалғастыру',
      cool: 'Салқындатуды күшейту (100%)',
      reduce: 'Трафик / жүктемені түсіру',
      estop: 'Апаттық тоқтату (STOP)',
    };
    if (fault === 'none' && actionId === 'continue') {
      setPanelFeedback({ ok: true, msg: 'Дұрыс! Штаттық режимде барлық сенсор қалыпты.' });
      return;
    }
    const isOk = actionId === activeFaultSpec.correctAction;
    if (isOk) {
      setPanelFeedback({
        ok: true,
        msg: `Дұрыс диагностикалық әрекет! ${activeFaultSpec.cause} (+15 XP)`,
      });
      onAward(-1, `sensor_fault_${fault}`, 15);
    } else {
      setPanelFeedback({
        ok: false,
        msg: `Бұл әрекет ақауды жоймайды. ${activeFaultSpec.cause}`,
      });
    }
    onSubmitWork?.({
      lessonIndex: safeIndex,
      workKey: `sensor_fault_${fault}`,
      workType: 'lab',
      workTitle: `${lessonNum(safeIndex)} · Сенсор ақауын диагностикалау`,
      summaryAnswer: `${activeFaultSpec.label}: ${actionLabels[actionId] || actionId}`,
      items: [
        {
          q: activeFaultSpec.label,
          a: actionLabels[actionId] || actionId,
          c: actionLabels[activeFaultSpec.correctAction] || activeFaultSpec.correctAction,
          ok: isOk,
          xp: isOk ? 15 : 0,
        },
      ],
      score: isOk ? 100 : 0,
      earnedXp: isOk ? 15 : 0,
    });
  };

  return (
    <div>
      {/* Header matching TheoryMaterialPage */}
      <div className="mb-6">
        <div className="tk-screen-title">
          <div>
            <div className="tk-eyebrow">Ашық сабақ · 45 мин · {selectedMod + 1}-модуль</div>
            <h1 className="tk-h1 !mb-2">Цифрлық диагностикалық және аналитикалық құралдар</h1>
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
        onSelectLesson={(idx) => onNavigate(`#/schemes/${idx}`)}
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
        <article className="tk-card !rounded-[20px] !p-6 sm:!p-9 min-w-0 space-y-5">
          {/* 1. 3D DISASSEMBLE / ASSEMBLE MODELS */}
          {activeTab === 'models_3d' && (
            <TwoZoneWorkspace
              lessonIndex={safeIndex}
              sectionKey="schemes"
              onNavigate={onNavigate}
              panelTitle="3D модельді басқару панелі"
              subsectionLabel="1. Бөлшектеу/құрастыру мүмкіндігі бар 3D форматындағы агрегаттардың, тораптардың және механизмдердің модельдері"
              extraControls={
                <div className="space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#526291]">
                    3D жұмыс режимі:
                  </div>
                  <button
                    type="button"
                    onClick={() => setModelView('studio')}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      modelView === 'studio'
                        ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                        : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                    }`}
                  >
                    3D Модельді бөлшектеу (Explode &amp; Inspect)
                  </button>
                  <button
                    type="button"
                    onClick={() => setModelView('builder')}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      modelView === 'builder'
                        ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                        : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                    }`}
                  >
                    3D Агрегаттарды құрастыру (Builder)
                  </button>
                </div>
              }
              stage={
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-bold text-[#526291] mb-1">
                      3D Агрегаттар · Бөлшектеу және құрастыру
                    </div>
                    <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                      Бөлшектеу/құрастыру мүмкіндігі бар 3D форматындағы агрегаттардың, тораптардың және механизмдердің модельдері
                    </h2>
                  </div>

                  <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white p-4">
                    {safeIndex === 0 ? (
                      <Workstation3DScene />
                    ) : safeIndex === 2 ? (
                      <Neuron3DScene />
                    ) : safeIndex === 3 ? (
                      <Blockchain3DScene />
                    ) : safeIndex === 6 ? (
                      <CloudSync3DScene />
                    ) : safeIndex === 10 ? (
                      <Timeline3DScene />
                    ) : safeIndex === 12 ? (
                      <Sphere88ZN3DScene />
                    ) : safeIndex === 15 ? (
                      <WebLayers3DScene />
                    ) : safeIndex === 19 ? (
                      <FileStream3DScene />
                    ) : safeIndex === 22 ? (
                      <ThumbErgonomics3DScene />
                    ) : safeIndex === 25 ? (
                      <StartupStages3DScene />
                    ) : safeIndex === 28 ? (
                      <PacketJourney3DScene />
                    ) : safeIndex === 4 ? (
                      <DigitalKazakhstan3DScene />
                    ) : safeIndex === 7 ? (
                      <MultiSheetWorkbook3DScene />
                    ) : safeIndex === 8 ? (
                      <PresentationLevels3DScene />
                    ) : safeIndex === 9 ? (
                      <AVSEditor3DScene />
                    ) : safeIndex === 11 ? (
                      <VRARCompare3DScene />
                    ) : safeIndex === 13 ? (
                      <SmartClassroom3DScene />
                    ) : safeIndex === 14 ? (
                      <DesignPillars3DScene />
                    ) : modelView === 'studio' ? (
                      <Hand3DStudioGame
                        progress={progress}
                        canAward={user.role === 's'}
                        onAward={(key, xp) => onAward(-1, key, xp)}
                        onBack={() => setActiveTab('interactive_schemes')}
                      />
                    ) : (
                      <Hand3DBuilderGame
                        progress={progress}
                        canAward={user.role === 's'}
                        onAward={(key, xp) => onAward(-1, key, xp)}
                        onBack={() => setActiveTab('interactive_schemes')}
                      />
                    )}
                  </div>
                </div>
              }
            />
          )}

          {/* 2. INTERACTIVE ELECTRICAL, HYDRAULIC & SYSTEM SCHEMES / 1.1 IT-WORKSTATION INSPECTOR */}
          {activeTab === 'interactive_schemes' && (
            safeIndex === 2 ? (
              <TwoZoneWorkspace
                lessonIndex={safeIndex}
                sectionKey="schemes"
                onNavigate={onNavigate}
                panelTitle="ЖИ экожүйесі · Түйін төлқұжаты"
                subsectionLabel="2. «Білім берудегі ЖИ экожүйесінің 3D-архитектурасы» (3 қабат)"
                extraControls={
                  <div className="space-y-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {activeHotspot.badge} · {activeHotspot.status}
                      </span>
                      <div className="text-sm font-extrabold text-[#0f1b4d]">{activeHotspot.title}</div>
                      <p className="text-xs text-slate-700 leading-relaxed">{activeHotspot.desc}</p>
                    </div>
                    <div className="space-y-1.5">
                      {LESSON21_HOTSPOTS.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => {
                            setActiveHotspot(hs);
                            onAward(2, `hs_${hs.id}`, 5);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            activeHotspot.id === hs.id
                              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                              : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                          }`}
                        >
                          {hs.title}
                        </button>
                      ))}
                    </div>
                  </div>
                }
                stage={
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-bold text-[#526291] mb-1">
                        Цифрлық диагностика · 5.1 · 3-қабатты архитектура
                      </div>
                      <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                        Білім берудегі ЖИ экожүйесінің интерактивті архитектурасы
                      </h2>
                    </div>
                    <AIEcosystem3DInspector
                      activeHotspot={activeHotspot}
                      onSelectHotspot={(hs) => {
                        setActiveHotspot(hs);
                        onAward(2, `hs_${hs.id}`, 5);
                      }}
                    />
                  </div>
                }
              />
            ) : safeIndex === 3 ? (
              <TwoZoneWorkspace
                lessonIndex={safeIndex}
                sectionKey="schemes"
                onNavigate={onNavigate}
                panelTitle="Blockchain Core · Бөлік төлқұжаты"
                subsectionLabel="2. «Blockchain Core 3D» (Макро және микро бөлшектеу)"
                extraControls={
                  <div className="space-y-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {activeHotspot.badge} · {activeHotspot.status}
                      </span>
                      <div className="text-sm font-extrabold text-[#0f1b4d]">{activeHotspot.title}</div>
                      <p className="text-xs text-slate-700 leading-relaxed">{activeHotspot.desc}</p>
                    </div>
                    <div className="space-y-1.5">
                      {LESSON22_HOTSPOTS.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => {
                            setActiveHotspot(hs);
                            onAward(3, `hs_${hs.id}`, 5);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            activeHotspot.id === hs.id
                              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                              : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                          }`}
                        >
                          {hs.title}
                        </button>
                      ))}
                    </div>
                  </div>
                }
                stage={
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-bold text-[#526291] mb-1">
                        Цифрлық диагностика · 5.1 · 2 деңгейлі құрылым
                      </div>
                      <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                        Blockchain өзегінің макро және микро архитектурасы
                      </h2>
                    </div>
                    <BlockchainCore3DInspector
                      activeHotspot={activeHotspot}
                      onSelectHotspot={(hs) => {
                        setActiveHotspot(hs);
                        onAward(3, `hs_${hs.id}`, 5);
                      }}
                    />
                  </div>
                }
              />
            ) : safeIndex === 6 ? (
              <TwoZoneWorkspace
                lessonIndex={safeIndex}
                sectionKey="schemes"
                onNavigate={onNavigate}
                panelTitle="CloudDocs · Түйін төлқұжаты"
                subsectionLabel="2. «CloudDocs Workspace Inspector» (4 негізгі түйін)"
                extraControls={
                  <div className="space-y-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {activeHotspot.badge} · {activeHotspot.status}
                      </span>
                      <div className="text-sm font-extrabold text-[#0f1b4d]">{activeHotspot.title}</div>
                      <p className="text-xs text-slate-700 leading-relaxed">{activeHotspot.desc}</p>
                    </div>
                    <div className="space-y-1.5">
                      {LESSON32_HOTSPOTS.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => {
                            setActiveHotspot(hs);
                            onAward(6, `hs_${hs.id}`, 5);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            activeHotspot.id === hs.id
                              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                              : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                          }`}
                        >
                          {hs.title}
                        </button>
                      ))}
                    </div>
                  </div>
                }
                stage={
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-bold text-[#526291] mb-1">
                        Цифрлық диагностика · 5.1 · 4 негізгі түйін
                      </div>
                      <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                        Google Құжаттар экожүйесінің ішкі логикасы
                      </h2>
                    </div>
                    <CloudDocsWorkspaceInspector
                      activeHotspot={activeHotspot}
                      onSelectHotspot={(hs) => {
                        setActiveHotspot(hs);
                        onAward(6, `hs_${hs.id}`, 5);
                      }}
                    />
                  </div>
                }
              />
            ) : safeIndex === 10 ? (
              <TwoZoneWorkspace
                lessonIndex={safeIndex}
                sectionKey="schemes"
                onNavigate={onNavigate}
                panelTitle="VideoCut · Бөлік төлқұжаты"
                subsectionLabel="2. «Timeline & Export Inspector 3D» (4 негізгі бөлік)"
                extraControls={
                  <div className="space-y-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {activeHotspot.badge} · {activeHotspot.status}
                      </span>
                      <div className="text-sm font-extrabold text-[#0f1b4d]">{activeHotspot.title}</div>
                      <p className="text-xs text-slate-700 leading-relaxed">{activeHotspot.desc}</p>
                    </div>
                    <div className="space-y-1.5">
                      {LESSON42_HOTSPOTS.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => {
                            setActiveHotspot(hs);
                            onAward(10, `hs_${hs.id}`, 5);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            activeHotspot.id === hs.id
                              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                              : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                          }`}
                        >
                          {hs.title}
                        </button>
                      ))}
                    </div>
                  </div>
                }
                stage={
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-bold text-[#526291] mb-1">
                        Цифрлық диагностика · 5.1 · 4 негізгі бөлік
                      </div>
                      <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                        Бейнередактордың ішкі құрылымы және MP4 экспорт
                      </h2>
                    </div>
                    <TimelineExportInspector3D
                      activeHotspot={activeHotspot}
                      onSelectHotspot={(hs) => {
                        setActiveHotspot(hs);
                        onAward(10, `hs_${hs.id}`, 5);
                      }}
                    />
                  </div>
                }
              />
            ) : safeIndex === 12 ? (
              <TwoZoneWorkspace
                lessonIndex={safeIndex}
                sectionKey="schemes"
                onNavigate={onNavigate}
                panelTitle="360° Rig · Түйін төлқұжаты"
                subsectionLabel="2. «360° Rig & Stitch Analyzer» (4 негізгі түйін)"
                extraControls={
                  <div className="space-y-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {activeHotspot.badge} · {activeHotspot.status}
                      </span>
                      <div className="text-sm font-extrabold text-[#0f1b4d]">{activeHotspot.title}</div>
                      <p className="text-xs text-slate-700 leading-relaxed">{activeHotspot.desc}</p>
                    </div>
                    <div className="space-y-1.5">
                      {LESSON52_HOTSPOTS.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => {
                            setActiveHotspot(hs);
                            onAward(12, `hs_${hs.id}`, 5);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            activeHotspot.id === hs.id
                              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                              : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                          }`}
                        >
                          {hs.title}
                        </button>
                      ))}
                    </div>
                  </div>
                }
                stage={
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-bold text-[#526291] mb-1">
                        Цифрлық диагностика · 5.1 · 4 негізгі түйін
                      </div>
                      <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                        Панорама түсіру қондырғысы және жинақтау конвейері
                      </h2>
                    </div>
                    <RigStitchInspector3D
                      activeId={activeHotspot.id}
                      onSelect={(hs) => {
                        setActiveHotspot(hs);
                        onAward(12, `hs_${hs.id}`, 5);
                      }}
                    />
                  </div>
                }
              />
            ) : safeIndex === 15 ? (
              <TwoZoneWorkspace
                lessonIndex={safeIndex}
                sectionKey="schemes"
                onNavigate={onNavigate}
                panelTitle="WebAnatomy · Түйін төлқұжаты"
                subsectionLabel="2. «WebAnatomy 3D Inspector» (4 негізгі түйін)"
                extraControls={
                  <div className="space-y-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {activeHotspot.badge} · {activeHotspot.status}
                      </span>
                      <div className="text-sm font-extrabold text-[#0f1b4d]">{activeHotspot.title}</div>
                      <p className="text-xs text-slate-700 leading-relaxed">{activeHotspot.desc}</p>
                    </div>
                    <div className="space-y-1.5">
                      {LESSON62_HOTSPOTS.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => {
                            setActiveHotspot(hs);
                            onAward(15, `hs_${hs.id}`, 5);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            activeHotspot.id === hs.id
                              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                              : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                          }`}
                        >
                          {hs.title}
                        </button>
                      ))}
                    </div>
                  </div>
                }
                stage={
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-bold text-[#526291] mb-1">
                        Цифрлық диагностика · 5.1 · 4 негізгі түйін
                      </div>
                      <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                        Веб-парақша анатомиясы және мультимедиа қозғалтқышы
                      </h2>
                    </div>
                    <WebAnatomyInspector3D
                      activeId={activeHotspot.id}
                      onSelect={(hs) => {
                        setActiveHotspot(hs);
                        onAward(15, `hs_${hs.id}`, 5);
                      }}
                    />
                  </div>
                }
              />
            ) : safeIndex === 19 ? (
              <TwoZoneWorkspace
                lessonIndex={safeIndex}
                sectionKey="schemes"
                onNavigate={onNavigate}
                panelTitle="FileStream · Түйін төлқұжаты"
                subsectionLabel="2. «FileStream Architecture 3D» (4 негізгі түйін)"
                extraControls={
                  <div className="space-y-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {activeHotspot.badge} · {activeHotspot.status}
                      </span>
                      <div className="text-sm font-extrabold text-[#0f1b4d]">{activeHotspot.title}</div>
                      <p className="text-xs text-slate-700 leading-relaxed">{activeHotspot.desc}</p>
                    </div>
                    <div className="space-y-1.5">
                      {LESSON72_HOTSPOTS.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => {
                            setActiveHotspot(hs);
                            onAward(19, `hs_${hs.id}`, 5);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            activeHotspot.id === hs.id
                              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                              : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                          }`}
                        >
                          {hs.title}
                        </button>
                      ))}
                    </div>
                  </div>
                }
                stage={
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-bold text-[#526291] mb-1">
                        Цифрлық диагностика · 5.1 · 4 негізгі түйін
                      </div>
                      <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                        Файлдық ағын архитектурасы және буферлік шлюз
                      </h2>
                    </div>
                    <FileStreamInspector3D
                      activeId={activeHotspot.id}
                      onSelect={(hs) => {
                        setActiveHotspot(hs);
                        onAward(19, `hs_${hs.id}`, 5);
                      }}
                    />
                  </div>
                }
              />
            ) : safeIndex === 22 ? (
              <TwoZoneWorkspace
                lessonIndex={safeIndex}
                sectionKey="schemes"
                onNavigate={onNavigate}
                panelTitle="Dual-Layer Inspector · Түйін төлқұжаты"
                subsectionLabel="2. «MIT App Inventor Dual-Layer Inspector» (4 негізгі түйін)"
                extraControls={
                  <div className="space-y-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {activeHotspot.badge} · {activeHotspot.status}
                      </span>
                      <div className="text-sm font-extrabold text-[#0f1b4d]">{activeHotspot.title}</div>
                      <p className="text-xs text-slate-700 leading-relaxed">{activeHotspot.desc}</p>
                    </div>
                    <div className="space-y-1.5">
                      {LESSON82_HOTSPOTS.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => {
                            setActiveHotspot(hs);
                            onAward(22, `hs_${hs.id}`, 5);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            activeHotspot.id === hs.id
                              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                              : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                          }`}
                        >
                          {hs.title}
                        </button>
                      ))}
                    </div>
                  </div>
                }
                stage={
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-bold text-[#526291] mb-1">
                        Цифрлық диагностика · 5.1 · 4 негізгі түйін
                      </div>
                      <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                        MIT App Inventor қос қабатты архитектурасы
                      </h2>
                    </div>
                    <DualLayerInspector3D
                      activeId={activeHotspot.id}
                      onSelect={(hs) => {
                        setActiveHotspot(hs);
                        onAward(22, `hs_${hs.id}`, 5);
                      }}
                    />
                  </div>
                }
              />
            ) : safeIndex === 25 ? (
              <TwoZoneWorkspace
                lessonIndex={safeIndex}
                sectionKey="schemes"
                onNavigate={onNavigate}
                panelTitle="Growth & Marketing Radar · Түйін"
                subsectionLabel="2. «Startup Growth & Marketing Radar» (4 негізгі түйін)"
                extraControls={
                  <div className="space-y-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {activeHotspot.badge} · {activeHotspot.status}
                      </span>
                      <div className="text-sm font-extrabold text-[#0f1b4d]">{activeHotspot.title}</div>
                      <p className="text-xs text-slate-700 leading-relaxed">{activeHotspot.desc}</p>
                    </div>
                    <div className="space-y-1.5">
                      {LESSON92_HOTSPOTS.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => {
                            setActiveHotspot(hs);
                            onAward(25, `hs_${hs.id}`, 5);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            activeHotspot.id === hs.id
                              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                              : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                          }`}
                        >
                          {hs.title}
                        </button>
                      ))}
                    </div>
                  </div>
                }
                stage={
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-bold text-[#526291] mb-1">
                        Цифрлық диагностика · 5.1 · 4 негізгі түйін
                      </div>
                      <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                        IT-стартаптың нарыққа шығу және маркетинг радары
                      </h2>
                    </div>
                    <StartupRadarInspector3D
                      activeId={activeHotspot.id}
                      onSelect={(hs) => {
                        setActiveHotspot(hs);
                        onAward(25, `hs_${hs.id}`, 5);
                      }}
                    />
                  </div>
                }
              />
            ) : safeIndex === 28 ? (
              <TwoZoneWorkspace
                lessonIndex={safeIndex}
                sectionKey="schemes"
                onNavigate={onNavigate}
                panelTitle="NetCore 3D · Түйін төлқұжаты"
                subsectionLabel="2. «NetCore 3D Protocol & Addressing Inspector» (4 негізгі түйін)"
                extraControls={
                  <div className="space-y-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {activeHotspot.badge} · {activeHotspot.status}
                      </span>
                      <div className="text-sm font-extrabold text-[#0f1b4d]">{activeHotspot.title}</div>
                      <p className="text-xs text-slate-700 leading-relaxed">{activeHotspot.desc}</p>
                    </div>
                    <div className="space-y-1.5">
                      {LESSON102_HOTSPOTS.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => {
                            setActiveHotspot(hs);
                            onAward(28, `hs_${hs.id}`, 5);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            activeHotspot.id === hs.id
                              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                              : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                          }`}
                        >
                          {hs.title}
                        </button>
                      ))}
                    </div>
                  </div>
                }
                stage={
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-bold text-[#526291] mb-1">
                        Цифрлық диагностика · 5.1 · 4 негізгі түйін
                      </div>
                      <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                        Желілік хаттамалар, IP-адрестеу және DNS инспекторы
                      </h2>
                    </div>
                    <NetCoreInspector3D
                      activeId={activeHotspot.id}
                      onSelect={(hs) => {
                        setActiveHotspot(hs);
                        onAward(28, `hs_${hs.id}`, 5);
                      }}
                    />
                  </div>
                }
              />
            ) : safeIndex === 4 ? (
              <TwoZoneWorkspace
                lessonIndex={safeIndex}
                sectionKey="schemes"
                onNavigate={onNavigate}
                panelTitle="eGov.kz · Қабат төлқұжаты"
                subsectionLabel="2. «Электрондық үкіметтің көпдеңгейлі архитектурасы» (4 қабат)"
                extraControls={
                  <div className="space-y-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {activeHotspot.badge} · {activeHotspot.status}
                      </span>
                      <div className="text-sm font-extrabold text-[#0f1b4d]">{activeHotspot.title}</div>
                      <p className="text-xs text-slate-700 leading-relaxed">{activeHotspot.desc}</p>
                    </div>
                    <div className="space-y-1.5">
                      {LESSON23_HOTSPOTS.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => {
                            setActiveHotspot(hs);
                            onAward(4, `hs_${hs.id}`, 5);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            activeHotspot.id === hs.id
                              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                              : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                          }`}
                        >
                          {hs.title}
                        </button>
                      ))}
                    </div>
                  </div>
                }
                stage={
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-bold text-[#526291] mb-1">
                        Цифрлық диагностика · 5.1 · Exploded View
                      </div>
                      <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                        Электрондық үкіметтің көпдеңгейлі архитектурасы
                      </h2>
                    </div>
                    <EGovArchInspector3D
                      activeId={activeHotspot.id}
                      onSelect={(hs) => {
                        setActiveHotspot(hs);
                        onAward(4, `hs_${hs.id}`, 5);
                      }}
                    />
                  </div>
                }
              />
            ) : safeIndex === 7 ? (
              <TwoZoneWorkspace
                lessonIndex={safeIndex}
                sectionKey="schemes"
                onNavigate={onNavigate}
                panelTitle="Google Кесте · Ядро төлқұжаты"
                subsectionLabel="2. «Google Кесте ядросы және бұлттық синхрондау» (4 түйін)"
                extraControls={
                  <div className="space-y-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {activeHotspot.badge} · {activeHotspot.status}
                      </span>
                      <div className="text-sm font-extrabold text-[#0f1b4d]">{activeHotspot.title}</div>
                      <p className="text-xs text-slate-700 leading-relaxed">{activeHotspot.desc}</p>
                    </div>
                    <div className="space-y-1.5">
                      {LESSON33_HOTSPOTS.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => {
                            setActiveHotspot(hs);
                            onAward(7, `hs_${hs.id}`, 5);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            activeHotspot.id === hs.id
                              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                              : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                          }`}
                        >
                          {hs.title}
                        </button>
                      ))}
                    </div>
                  </div>
                }
                stage={
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-bold text-[#526291] mb-1">
                        Цифрлық диагностика · 5.1 · Exploded View
                      </div>
                      <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                        Google Кесте ядросы және бұлттық синхрондау
                      </h2>
                    </div>
                    <SheetsCoreInspector3D
                      activeId={activeHotspot.id}
                      onSelect={(hs) => {
                        setActiveHotspot(hs);
                        onAward(7, `hs_${hs.id}`, 5);
                      }}
                    />
                  </div>
                }
              />
            ) : safeIndex === 8 ? (
              <TwoZoneWorkspace
                lessonIndex={safeIndex}
                sectionKey="schemes"
                onNavigate={onNavigate}
                panelTitle="Google Презентация · Қабат төлқұжаты"
                subsectionLabel="2. «Google Презентацияның интерактивті архитектурасы» (4 қабат)"
                extraControls={
                  <div className="space-y-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200">
                        {activeHotspot.badge} · {activeHotspot.status}
                      </span>
                      <div className="text-sm font-extrabold text-[#0f1b4d]">{activeHotspot.title}</div>
                      <p className="text-xs text-slate-700 leading-relaxed">{activeHotspot.desc}</p>
                    </div>
                    <div className="space-y-1.5">
                      {LESSON34_HOTSPOTS.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => {
                            setActiveHotspot(hs);
                            onAward(8, `hs_${hs.id}`, 5);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            activeHotspot.id === hs.id
                              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                              : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                          }`}
                        >
                          {hs.title}
                        </button>
                      ))}
                    </div>
                  </div>
                }
                stage={
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-bold text-[#526291] mb-1">
                        Цифрлық диагностика · 5.1 · Exploded View
                      </div>
                      <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                        Google Презентацияның интерактивті архитектурасы
                      </h2>
                    </div>
                    <SlidesArchInspector3D
                      activeId={activeHotspot.id}
                      onSelect={(hs) => {
                        setActiveHotspot(hs);
                        onAward(8, `hs_${hs.id}`, 5);
                      }}
                    />
                  </div>
                }
              />
            ) : safeIndex === 9 ? (
              <TwoZoneWorkspace
                lessonIndex={safeIndex}
                sectionKey="schemes"
                onNavigate={onNavigate}
                panelTitle="Бейнемонтаж · Түйін төлқұжаты"
                subsectionLabel="2. «Бейнемонтаждау конвейері және редактор архитектурасы» (4 түйін)"
                extraControls={
                  <div className="space-y-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {activeHotspot.badge} · {activeHotspot.status}
                      </span>
                      <div className="text-sm font-extrabold text-[#0f1b4d]">{activeHotspot.title}</div>
                      <p className="text-xs text-slate-700 leading-relaxed">{activeHotspot.desc}</p>
                    </div>
                    <div className="space-y-1.5">
                      {LESSON41_HOTSPOTS.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => {
                            setActiveHotspot(hs);
                            onAward(9, `hs_${hs.id}`, 5);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            activeHotspot.id === hs.id
                              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                              : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                          }`}
                        >
                          {hs.title}
                        </button>
                      ))}
                    </div>
                  </div>
                }
                stage={
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-bold text-[#526291] mb-1">
                        Цифрлық диагностика · 5.1 · Exploded View
                      </div>
                      <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                        Бейнемонтаждау конвейері және редактор архитектурасы
                      </h2>
                    </div>
                    <VideoPipelineInspector3D
                      activeId={activeHotspot.id}
                      onSelect={(hs) => {
                        setActiveHotspot(hs);
                        onAward(9, `hs_${hs.id}`, 5);
                      }}
                    />
                  </div>
                }
              />
            ) : safeIndex === 11 ? (
              <TwoZoneWorkspace
                lessonIndex={safeIndex}
                sectionKey="schemes"
                onNavigate={onNavigate}
                panelTitle="VR/AR · Түйін төлқұжаты"
                subsectionLabel="2. «VR/AR және 3D панорама аппараттық-бағдарламалық жүйесі» (4 түйін)"
                extraControls={
                  <div className="space-y-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {activeHotspot.badge} · {activeHotspot.status}
                      </span>
                      <div className="text-sm font-extrabold text-[#0f1b4d]">{activeHotspot.title}</div>
                      <p className="text-xs text-slate-700 leading-relaxed">{activeHotspot.desc}</p>
                    </div>
                    <div className="space-y-1.5">
                      {LESSON51_HOTSPOTS.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => {
                            setActiveHotspot(hs);
                            onAward(11, `hs_${hs.id}`, 5);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            activeHotspot.id === hs.id
                              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                              : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                          }`}
                        >
                          {hs.title}
                        </button>
                      ))}
                    </div>
                  </div>
                }
                stage={
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-bold text-[#526291] mb-1">
                        Цифрлық диагностика · 5.1 · Exploded View
                      </div>
                      <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                        VR/AR және 3D панорама аппараттық-бағдарламалық жүйесі
                      </h2>
                    </div>
                    <VRARPipelineInspector3D
                      activeId={activeHotspot.id}
                      onSelect={(hs) => {
                        setActiveHotspot(hs);
                        onAward(11, `hs_${hs.id}`, 5);
                      }}
                    />
                  </div>
                }
              />
            ) : safeIndex === 13 ? (
              <TwoZoneWorkspace
                lessonIndex={safeIndex}
                sectionKey="schemes"
                onNavigate={onNavigate}
                panelTitle="Иммерсивті экожүйе · Төлқұжат"
                subsectionLabel="2. «Білім берудегі иммерсивті жүйелер экожүйесі» (4 түйін)"
                extraControls={
                  <div className="space-y-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {activeHotspot.badge} · {activeHotspot.status}
                      </span>
                      <div className="text-sm font-extrabold text-[#0f1b4d]">{activeHotspot.title}</div>
                      <p className="text-xs text-slate-700 leading-relaxed">{activeHotspot.desc}</p>
                    </div>
                    <div className="space-y-1.5">
                      {LESSON53_HOTSPOTS.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => {
                            setActiveHotspot(hs);
                            onAward(13, `hs_${hs.id}`, 5);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            activeHotspot.id === hs.id
                              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                              : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                          }`}
                        >
                          {hs.title}
                        </button>
                      ))}
                    </div>
                  </div>
                }
                stage={
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-bold text-[#526291] mb-1">
                        Цифрлық диагностика · 5.3 · Exploded View
                      </div>
                      <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                        Білім берудегі иммерсивті жүйелер экожүйесі
                      </h2>
                    </div>
                    <ImmersiveEcosystemInspector3D
                      activeId={activeHotspot.id}
                      onSelect={(hs) => {
                        setActiveHotspot(hs);
                        onAward(13, `hs_${hs.id}`, 5);
                      }}
                    />
                  </div>
                }
              />
            ) : safeIndex === 14 ? (
              <TwoZoneWorkspace
                lessonIndex={safeIndex}
                sectionKey="schemes"
                onNavigate={onNavigate}
                panelTitle="Веб-макет · Түйін төлқұжаты"
                subsectionLabel="2. «Веб-бет дизайны және 4 компонент анатомиясы» (4 түйін)"
                extraControls={
                  <div className="space-y-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {activeHotspot.badge} · {activeHotspot.status}
                      </span>
                      <div className="text-sm font-extrabold text-[#0f1b4d]">{activeHotspot.title}</div>
                      <p className="text-xs text-slate-700 leading-relaxed">{activeHotspot.desc}</p>
                    </div>
                    <div className="space-y-1.5">
                      {LESSON61_HOTSPOTS.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => {
                            setActiveHotspot(hs);
                            onAward(14, `hs_${hs.id}`, 5);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            activeHotspot.id === hs.id
                              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                              : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                          }`}
                        >
                          {hs.title}
                        </button>
                      ))}
                    </div>
                  </div>
                }
                stage={
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-bold text-[#526291] mb-1">
                        Цифрлық диагностика · 6.1 · Exploded View
                      </div>
                      <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                        Веб-бет дизайны және 4 компонент анатомиясы
                      </h2>
                    </div>
                    <WebLayoutInspector3D
                      activeId={activeHotspot.id}
                      onSelect={(hs) => {
                        setActiveHotspot(hs);
                        onAward(14, `hs_${hs.id}`, 5);
                      }}
                    />
                  </div>
                }
              />
            ) : safeIndex === 0 ? (
              <TwoZoneWorkspace
                lessonIndex={safeIndex}
                sectionKey="schemes"
                onNavigate={onNavigate}
                panelTitle="IT-Workstation Inspector · Төлқұжат"
                subsectionLabel="2. «IT-Workstation Inspector» — 6 бақылау нүктесі (Hotspots)"
                extraControls={
                  <div className="space-y-3">
                    <div className="rounded-xl border border-blue-200 bg-white p-3 space-y-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {activeHotspot.badge} · {activeHotspot.status}
                      </span>
                      <div className="text-sm font-extrabold text-[#0f1b4d]">{activeHotspot.title}</div>
                      <p className="text-xs text-slate-700 leading-relaxed">{activeHotspot.desc}</p>
                    </div>
                    <div className="space-y-1.5">
                      {LESSON11_HOTSPOTS.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => {
                            setActiveHotspot(hs);
                            onAward(0, `hs_${hs.id}`, 5);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            activeHotspot.id === hs.id
                              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                              : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                          }`}
                        >
                          {hs.title}
                        </button>
                      ))}
                    </div>
                  </div>
                }
                stage={
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-bold text-[#526291] mb-1">
                        Цифрлық диагностика · 6 Hotspot нүктесі
                      </div>
                      <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                        «IT-Workstation Inspector» интерактивті диагностикалық сұлбасы
                      </h2>
                    </div>

                    <div className="rounded-2xl border border-blue-200/80 bg-[#f4f9ff] p-4 overflow-x-auto">
                      <svg
                        viewBox="0 0 500 265"
                        className="w-full h-auto min-w-[400px]"
                        role="img"
                        aria-label="IT-жұмыс орнының 6 нүктелі диагностикалық сұлбасы"
                      >
                        {/* Left window */}
                        <rect x="24" y="34" width="46" height="106" rx="8" fill="#dbeafe" stroke="#0284c7" strokeWidth="2.5" />
                        <path d="M70,46 L185,95 L185,155 L70,126 Z" fill="#fef08a" opacity="0.26" />
                        {/* Uniform ceiling lamp */}
                        <rect x="210" y="14" width="110" height="12" rx="6" fill="#fef08a" stroke="#eab308" strokeWidth="2" />
                        {/* Desk & Keyboard Shelf */}
                        <rect x="145" y="155" width="175" height="12" rx="5" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
                        <rect x="235" y="170" width="60" height="8" rx="3" fill="#64748b" />
                        <rect x="160" y="167" width="8" height="65" fill="#94a3b8" />
                        <rect x="302" y="167" width="8" height="65" fill="#94a3b8" />
                        {/* Monitor */}
                        <rect x="176" y="88" width="14" height="58" rx="4" fill="#0f172a" />
                        <rect x="180" y="146" width="22" height="9" rx="2" fill="#475569" />
                        {/* Eye distance beam 60-70 cm */}
                        <line x1="194" y1="95" x2="368" y2="85" stroke="#10b981" strokeWidth="2.5" strokeDasharray="5 4" />
                        <rect x="246" y="72" width="64" height="18" rx="5" fill="#ecfdf5" stroke="#10b981" />
                        <text x="278" y="84" textAnchor="middle" fill="#047857" fontSize="10" fontWeight="800">
                          60–70 см
                        </text>
                        {/* Student + Ergonomic Chair */}
                        <circle cx="382" cy="84" r="15" fill="#2563eb" />
                        <path d="M372,102 L386,154 L334,154" fill="none" stroke="#1d4ed8" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M334,154 L332,226" fill="none" stroke="#1e3a8a" strokeWidth="12" strokeLinecap="round" />
                        {/* 90 deg angle marker */}
                        <path d="M350,154 L350,170 L334,170" fill="none" stroke="#10b981" strokeWidth="2.5" />
                        <text x="362" y="182" fill="#047857" fontSize="10" fontWeight="800">
                          90°
                        </text>
                        {/* Cable channel under desk */}
                        <rect x="155" y="218" width="44" height="14" rx="4" fill="#10b981" />
                        <text x="177" y="246" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700">
                          Кабель-канал
                        </text>

                        {/* 6 Clickable Hotspots */}
                        {LESSON11_HOTSPOTS.map((hs, idx) => {
                          const isSel = activeHotspot.id === hs.id;
                          return (
                            <g
                              key={hs.id}
                              className="cursor-pointer"
                              onClick={() => {
                                setActiveHotspot(hs);
                                onAward(0, `hs_${hs.id}`, 5);
                              }}
                            >
                              <circle
                                cx={hs.x}
                                cy={hs.y}
                                r={isSel ? 15 : 12}
                                fill={isSel ? '#c99142' : '#0284c7'}
                                stroke="#ffffff"
                                strokeWidth="3"
                              />
                              <text
                                x={hs.x}
                                y={hs.y + 4}
                                textAnchor="middle"
                                fill="#ffffff"
                                fontSize="11"
                                fontWeight="800"
                              >
                                {idx + 1}
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  </div>
                }
              />
            ) : (
            <TwoZoneWorkspace
              lessonIndex={safeIndex}
              sectionKey="schemes"
              onNavigate={onNavigate}
              panelTitle="Телеметрия және болжам панелі"
              subsectionLabel="2. Электр жабдықтары мен гидравликалық жүйелердің интерактивті схемалары"
              extraControls={
                <div className="space-y-3.5">
                  <div>
                    <label htmlFor="diag-mode" className="block text-xs font-extrabold text-[#0f1b4d] mb-1">
                      Зерттеу режимі
                    </label>
                    <select
                      id="diag-mode"
                      value={modeId}
                      onChange={(e) => {
                        stopTimer();
                        setModeId(e.target.value);
                        setSteps(0);
                        setHypothesis('');
                        setFeedback(null);
                      }}
                      className="tk-input w-full !text-xs"
                    >
                      {modes.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {metrics.map((m) => (
                      <div key={m.label} className="rounded-xl border border-blue-200/80 bg-white p-2.5">
                        <div className="text-sm font-extrabold text-[#0284c7] tabular-nums leading-tight">
                          {m.val}
                        </div>
                        <div className="text-[10px] text-[#526291] font-semibold mt-0.5">{m.label}</div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSteps((p) => Math.min(6, p + 1))}
                      className="px-3 py-1.5 rounded-xl bg-[#f5b041] hover:bg-[#e59f30] text-[#3d2502] font-extrabold text-xs cursor-pointer"
                    >
                      {scheme === 'electric'
                        ? 'Қуат беру'
                        : scheme === 'hydraulic'
                          ? 'Сорғы жүрісі'
                          : scheme === 'network'
                            ? 'Пакет жіберу'
                            : 'Жүктеме беру'}
                    </button>
                    <button
                      type="button"
                      disabled={observing}
                      onClick={handleObserve}
                      className="tk-btn !rounded-xl !text-xs !px-3 !py-1.5"
                    >
                      {observing ? 'Бақылануда…' : '3 с бақылау'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSteps((p) => Math.max(0, p - 1))}
                      className="tk-btn !rounded-xl !text-xs !px-3 !py-1.5"
                    >
                      {scheme === 'hardware' ? 'Салқындату' : 'Қайтару'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopTimer();
                        setSteps(0);
                        setHypothesis('');
                        setFeedback(null);
                      }}
                      className="tk-btn !rounded-xl !text-xs !px-3 !py-1.5"
                    >
                      Тазалау
                    </button>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">
                    <b className="text-[#0f1b4d]">Модель:</b> {activeMode.note}
                  </p>

                  <details className="border-t border-blue-200/70 pt-2">
                    <summary className="cursor-pointer font-bold text-[#0284c7] text-xs">
                      Әрекетке кеңес
                    </summary>
                    <p className="mt-1 text-xs text-slate-600">{activeMode.hint}</p>
                  </details>

                  <div className="pt-2 border-t border-blue-200/70 space-y-2">
                    <label htmlFor="diag-hyp" className="block text-xs font-extrabold text-[#0f1b4d]">
                      Сіздің болжамыңыз
                    </label>
                    <select
                      id="diag-hyp"
                      value={hypothesis}
                      onChange={(e) => {
                        setHypothesis(e.target.value);
                        setFeedback(null);
                      }}
                      className="tk-input w-full !text-xs"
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
                      onClick={() => {
                        const ok = hypothesis === activeMode.hypothesisCorrect;
                        const pickedLabel =
                          HYPOTHESIS_OPTIONS[scheme].find((o) => o.value === hypothesis)?.label ||
                          hypothesis;
                        const correctLabel =
                          HYPOTHESIS_OPTIONS[scheme].find(
                            (o) => o.value === activeMode.hypothesisCorrect
                          )?.label || activeMode.hypothesisCorrect;
                        setFeedback({
                          ok,
                          msg: ok
                            ? 'Дұрыс болжам! (+15 XP)'
                            : 'Сәйкес емес. Көрсеткіштерді қайта салыстырыңыз.',
                        });
                        if (ok) onAward(-1, `diag_lab_${scheme}_${modeId}`, 15);
                        onSubmitWork?.({
                          lessonIndex: safeIndex,
                          workKey: `diag_lab_${scheme}_${modeId}`,
                          workType: 'lab',
                          workTitle: `${lessonNum(safeIndex)} · Схема бойынша болжам (${activeMode.label})`,
                          summaryAnswer: pickedLabel,
                          items: [
                            {
                              q: `Схема: ${scheme} · Режим: ${activeMode.label}`,
                              a: pickedLabel,
                              c: correctLabel,
                              ok,
                              xp: ok ? 15 : 0,
                            },
                          ],
                          score: ok ? 100 : 0,
                          earnedXp: ok ? 15 : 0,
                        });
                      }}
                      className="w-full tk-btn tk-btn-primary !rounded-xl !text-xs"
                    >
                      Болжамды тексеру
                    </button>
                    {feedback && (
                      <div className={`tk-feedback !mt-2 !text-xs ${feedback.ok ? 'good' : 'bad'}`}>
                        {feedback.msg}
                      </div>
                    )}
                  </div>
                </div>
              }
              stage={
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-bold text-[#526291] mb-1">
                      Интерактивті сұлбалар · Болжамды тексеру
                    </div>
                    <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                      Электр жабдықтары мен гидравликалық жүйелердің интерактивті схемалары
                    </h2>
                  </div>

                  {/* 4 scheme pills */}
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'electric', label: 'Электр жабдығы сұлбасы' },
                        { id: 'hydraulic', label: 'Гидравликалық жүйе сұлбасы' },
                        { id: 'network', label: 'Желілік сұлба' },
                        { id: 'hardware', label: 'Жүйелік архитектура сұлбасы' },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => switchScheme(item.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                          scheme === item.id
                            ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                            : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>

                  {/* Interactive SVG stage */}
                  <section className="rounded-2xl border border-blue-100 bg-white p-4 sm:p-5 flex flex-col justify-between gap-4">
                    <h3 className="text-lg font-extrabold text-[#0f1b4d]">
                      {scheme === 'electric'
                        ? 'Электр тізбегі: кернеу, ток және қорғаныс'
                        : scheme === 'hydraulic'
                          ? 'Гидродомкрат: қысым және күш'
                          : scheme === 'network'
                            ? 'Желі: кідіріс және қауіпсіздік'
                            : 'Компьютер: жүктеме және температура'}
                    </h3>

                    <div className="rounded-2xl border border-blue-200/80 bg-[#f4f9ff] p-3 overflow-x-auto">
                      {scheme === 'electric' && (
                        <svg viewBox="0 0 560 250" className="w-full h-auto min-w-[360px]">
                          <line x1="100" y1="120" x2="180" y2="120" stroke="#0284c7" strokeWidth="4" />
                          <line
                            x1="250"
                            y1="120"
                            x2="320"
                            y2="120"
                            stroke={modeId === 'overload' && s > 3 ? '#e11d48' : '#0284c7'}
                            strokeWidth="4"
                            strokeDasharray={modeId === 'overload' && s > 3 ? '6 5' : undefined}
                          />
                          <line x1="395" y1="120" x2="450" y2="120" stroke="#0284c7" strokeWidth="4" />
                          <line x1="490" y1="155" x2="490" y2="195" stroke="#10b981" strokeWidth="4" />

                          <g className="cursor-pointer" onClick={() => setSelectedEl(elements[0])}>
                            <circle cx="65" cy="120" r="35" fill="#fff" stroke={strokeFor('source', modeId === 'voltage_drop')} strokeWidth="3" />
                            <text x="65" y="125" textAnchor="middle" fill="#0f1b4d" fontSize="13" fontWeight="800">220 В</text>
                            <text x="65" y="176" textAnchor="middle" fill="#0f1b4d" fontSize="12" fontWeight="700">Қорек көзі</text>
                          </g>
                          <g className="cursor-pointer" onClick={() => setSelectedEl(elements[1])}>
                            <rect x="180" y="92" width="70" height="56" rx="10" fill="#fff" stroke={strokeFor('breaker', modeId === 'overload')} strokeWidth="3" />
                            <text x="215" y="124" textAnchor="middle" fill="#0f1b4d" fontSize="12" fontWeight="800">QF</text>
                            <text x="215" y="176" textAnchor="middle" fill="#0f1b4d" fontSize="12" fontWeight="700">Ажыратқыш</text>
                          </g>
                          <g className="cursor-pointer" onClick={() => setSelectedEl(elements[2])}>
                            <rect x="320" y="92" width="75" height="56" rx="10" fill="#fff" stroke={strokeFor('relay')} strokeWidth="3" />
                            <text x="357" y="124" textAnchor="middle" fill="#0f1b4d" fontSize="12" fontWeight="800">Реле</text>
                            <text x="357" y="176" textAnchor="middle" fill="#0f1b4d" fontSize="12" fontWeight="700">Қорғаныс</text>
                          </g>
                          <g className="cursor-pointer" onClick={() => setSelectedEl(elements[3])}>
                            <circle cx="490" cy="120" r="35" fill="#fff" stroke={strokeFor('motor')} strokeWidth="3" />
                            <text x="490" y="125" textAnchor="middle" fill="#0f1b4d" fontSize="15" fontWeight="800">M</text>
                            <text x="490" y="75" textAnchor="middle" fill="#0f1b4d" fontSize="12" fontWeight="700">Қозғалтқыш</text>
                          </g>
                          <g className="cursor-pointer" onClick={() => setSelectedEl(elements[4])}>
                            <line x1="468" y1="195" x2="512" y2="195" stroke={strokeFor('ground')} strokeWidth="4" />
                            <line x1="476" y1="205" x2="504" y2="205" stroke={strokeFor('ground')} strokeWidth="4" />
                            <line x1="484" y1="215" x2="496" y2="215" stroke={strokeFor('ground')} strokeWidth="4" />
                            <text x="490" y="236" textAnchor="middle" fill="#0f1b4d" fontSize="12" fontWeight="700">Жерге тұйықтау</text>
                          </g>
                        </svg>
                      )}

                      {scheme === 'hydraulic' && (
                        <svg viewBox="0 0 560 260" className="w-full h-auto min-w-[360px]">
                          <polyline points="85,180 85,105 140,105" fill="none" stroke="#0284c7" strokeWidth="4" />
                          <line x1="215" y1="105" x2="275" y2="105" stroke="#0284c7" strokeWidth="4" />
                          <line x1="315" y1="105" x2="415" y2="105" stroke="#0284c7" strokeWidth="4" />
                          <polyline points="120,195 450,195 450,145" fill="none" stroke="#94a3b8" strokeWidth="4" />

                          <g className="cursor-pointer" onClick={() => setSelectedEl(elements[0])}>
                            <rect x="45" y="180" width="75" height="45" rx="6" fill="#fff" stroke={strokeFor('tank')} strokeWidth="3" />
                            <text x="82" y="207" textAnchor="middle" fill="#0f1b4d" fontSize="12" fontWeight="700">Бак</text>
                          </g>
                          <g className="cursor-pointer" onClick={() => setSelectedEl(elements[1])}>
                            <circle cx="178" cy="105" r="35" fill="#fff" stroke={strokeFor('pump')} strokeWidth="3" />
                            <polygon points="178,86 196,118 160,118" fill="none" stroke="#0284c7" strokeWidth="2.5" />
                            <text x="178" y="158" textAnchor="middle" fill="#0f1b4d" fontSize="12" fontWeight="700">Сорғы</text>
                          </g>
                          <g className="cursor-pointer" onClick={() => setSelectedEl(elements[2])}>
                            <polygon points="275,85 315,105 275,125" fill="#fff" stroke={strokeFor('valve', modeId === 'leak')} strokeWidth="3" />
                            <text x="295" y="74" textAnchor="middle" fill="#0f1b4d" fontSize="12" fontWeight="700">Клапан</text>
                          </g>
                          <g className="cursor-pointer" onClick={() => setSelectedEl(elements[3])}>
                            <polygon points="275,178 295,195 275,212" fill="#fff" stroke={strokeFor('return')} strokeWidth="3" />
                            <polygon points="315,178 295,195 315,212" fill="#fff" stroke={strokeFor('return')} strokeWidth="3" />
                            <text x="295" y="234" textAnchor="middle" fill="#0f1b4d" fontSize="12" fontWeight="700">Қайтару</text>
                          </g>
                          <g className="cursor-pointer" onClick={() => setSelectedEl(elements[4])}>
                            <rect x="415" y="65" width="70" height="80" rx="8" fill="#fff" stroke={strokeFor('cylinder')} strokeWidth="3" />
                            <line x1="425" y1={120 - s * 4} x2="475" y2={120 - s * 4} stroke="#0284c7" strokeWidth="4" />
                            <line x1="450" y1={120 - s * 4} x2="450" y2={50 - s * 4} stroke="#0284c7" strokeWidth="4" />
                            <line x1="430" y1={50 - s * 4} x2="470" y2={50 - s * 4} stroke="#0284c7" strokeWidth="4" />
                            <text x="450" y="166" textAnchor="middle" fill="#0f1b4d" fontSize="12" fontWeight="700">Цилиндр</text>
                          </g>
                        </svg>
                      )}

                      {scheme === 'network' && (
                        <svg viewBox="0 0 560 250" className="w-full h-auto min-w-[360px]">
                          <line x1="100" y1="125" x2="180" y2="125" stroke="#94a3b8" strokeWidth="4" />
                          <line
                            x1="250"
                            y1="125"
                            x2="310"
                            y2="125"
                            stroke={modeId === 'firewall' ? '#e11d48' : '#0ea5e9'}
                            strokeWidth="4"
                          />
                          <line x1="370" y1="125" x2="430" y2="125" stroke="#94a3b8" strokeWidth="4" />
                          <line x1="470" y1="165" x2="470" y2="195" stroke="#94a3b8" strokeWidth="4" />
                          <g className="cursor-pointer" onClick={() => setSelectedEl(elements[0])}>
                            <rect x="25" y="90" width="80" height="70" rx="10" fill="#fff" stroke={strokeFor('client')} strokeWidth="3" />
                            <text x="65" y="182" textAnchor="middle" fill="#0f1b4d" fontSize="12" fontWeight="700">Клиент</text>
                          </g>
                          <g className="cursor-pointer" onClick={() => setSelectedEl(elements[1])}>
                            <circle cx="215" cy="125" r="35" fill="#fff" stroke={strokeFor('router', modeId === 'congestion')} strokeWidth="3" />
                            <text x="215" y="182" textAnchor="middle" fill="#0f1b4d" fontSize="12" fontWeight="700">Маршрутизатор</text>
                          </g>
                          <g className="cursor-pointer" onClick={() => setSelectedEl(elements[2])}>
                            <polygon points="310,100 340,125 310,150" fill="#fff" stroke={strokeFor('firewall', modeId === 'firewall')} strokeWidth="3" />
                            <polygon points="370,100 340,125 370,150" fill="#fff" stroke={strokeFor('firewall', modeId === 'firewall')} strokeWidth="3" />
                            <text x="340" y="88" textAnchor="middle" fill="#0f1b4d" fontSize="12" fontWeight="700">Брандмауэр</text>
                          </g>
                          <g className="cursor-pointer" onClick={() => setSelectedEl(elements[3])}>
                            <rect x="430" y="85" width="80" height="80" rx="10" fill="#fff" stroke={strokeFor('server')} strokeWidth="3" />
                            <text x="470" y="75" textAnchor="middle" fill="#0f1b4d" fontSize="12" fontWeight="700">Сервер</text>
                          </g>
                          <g className="cursor-pointer" onClick={() => setSelectedEl(elements[4])}>
                            <ellipse cx="470" cy="215" rx="38" ry="14" fill="#fff" stroke={strokeFor('db')} strokeWidth="3" />
                            <text x="470" y="244" textAnchor="middle" fill="#0f1b4d" fontSize="12" fontWeight="700">Дерекқор</text>
                          </g>
                        </svg>
                      )}

                      {scheme === 'hardware' && (
                        <svg viewBox="0 0 560 250" className="w-full h-auto min-w-[360px]">
                          <line x1="105" y1="130" x2="195" y2="130" stroke="#94a3b8" strokeWidth="4" />
                          <line x1="285" y1="130" x2="365" y2="130" stroke="#0284c7" strokeWidth="4" />
                          <line x1="240" y1="85" x2="240" y2="55" stroke="#94a3b8" strokeWidth="4" />
                          <line x1="425" y1="130" x2="465" y2="130" stroke="#94a3b8" strokeWidth="4" />
                          <g className="cursor-pointer" onClick={() => setSelectedEl(elements[0])}>
                            <rect x="25" y="95" width="80" height="70" rx="10" fill="#fff" stroke={strokeFor('psu')} strokeWidth="3" />
                            <text x="65" y="135" textAnchor="middle" fill="#0284c7" fontSize="16" fontWeight="800">⚡</text>
                            <text x="65" y="185" textAnchor="middle" fill="#0f1b4d" fontSize="12" fontWeight="700">Қуат көзі</text>
                          </g>
                          <g className="cursor-pointer" onClick={() => setSelectedEl(elements[1])}>
                            <rect x="195" y="85" width="90" height="90" rx="12" fill="#fff" stroke={strokeFor('cpu', modeId === 'overheat')} strokeWidth="3" />
                            <text x="240" y="134" textAnchor="middle" fill="#0f1b4d" fontSize="15" fontWeight="800">CPU</text>
                          </g>
                          <g className="cursor-pointer" onClick={() => setSelectedEl(elements[4])}>
                            <rect x="185" y="15" width="110" height="40" rx="10" fill="#fff" stroke={strokeFor('cooler', modeId === 'overheat')} strokeWidth="3" />
                            <text x="240" y="40" textAnchor="middle" fill="#0f1b4d" fontSize="12" fontWeight="700">Салқындату</text>
                          </g>
                          <g className="cursor-pointer" onClick={() => setSelectedEl(elements[2])}>
                            <rect x="365" y="85" width="60" height="90" rx="8" fill="#fff" stroke={strokeFor('ram', modeId === 'ram_low')} strokeWidth="3" />
                            <text x="395" y="134" textAnchor="middle" fill="#0f1b4d" fontSize="13" fontWeight="800">RAM</text>
                          </g>
                          <g className="cursor-pointer" onClick={() => setSelectedEl(elements[3])}>
                            <rect x="465" y="90" width="70" height="80" rx="10" fill="#fff" stroke={strokeFor('ssd')} strokeWidth="3" />
                            <text x="500" y="134" textAnchor="middle" fill="#0f1b4d" fontSize="13" fontWeight="800">SSD</text>
                          </g>
                        </svg>
                      )}
                    </div>

                    <div className="border-l-4 border-[#0284c7] bg-sky-50/90 px-4 py-3 rounded-r-xl text-sm text-[#0f1b4d]">
                      {selectedEl ? (
                        <>
                          <b>{selectedEl.label}:</b> {selectedEl.role}
                        </>
                      ) : (
                        'Қызметін білу үшін сұлбадағы кез келген элементті басыңыз.'
                      )}
                    </div>
                  </section>
                </div>
              }
            />
            )
          )}

          {/* 3. VIRTUAL SENSORS, CONTROL PANELS & SIMULATED FAULTS */}
          {activeTab === 'sensors_faults' && (
            safeIndex === 0 ? (
              (() => {
                const sc = LESSON11_FAULT_SCENARIOS[ergoScenarioIdx] || LESSON11_FAULT_SCENARIOS[0];
                const scDone = !!progress.ans[`0:ergo_fault_${sc.id}`];
                const scRight = ergoChecked && ergoPick === sc.correctIdx;
                return (
                  <TwoZoneWorkspace
                    lessonIndex={safeIndex}
                    sectionKey="schemes"
                    onNavigate={onNavigate}
                    panelTitle="Ақауларды имитациялау панелі"
                    subsectionLabel="3. Эргономикалық және қауіпсіздік ақауларын диагностикалау (4 сценарий)"
                    extraControls={
                      <div className="space-y-2">
                        <div className="text-xs font-extrabold text-[#0f1b4d]">
                          Сценарийді таңдаңыз:
                        </div>
                        {LESSON11_FAULT_SCENARIOS.map((item, idx) => {
                          const done = !!progress.ans[`0:ergo_fault_${item.id}`];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setErgoScenarioIdx(idx);
                                setErgoPick(null);
                                setErgoChecked(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                ergoScenarioIdx === idx
                                  ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                                  : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                              }`}
                            >
                              <span>{item.title}</span>
                              {done && <span className="text-emerald-700 font-extrabold">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    }
                    stage={
                      <div className="space-y-4">
                        <div>
                          <div className="text-xs font-bold text-[#526291] mb-1">
                            Имитациялық ақаулар · Сабақ 1.1
                          </div>
                          <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                            {sc.title}
                          </h2>
                        </div>

                        <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-4 space-y-2">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                            Экрандағы бұзушылық көрінісі
                          </div>
                          <p className="text-sm text-[#0f1b4d] leading-relaxed">{sc.visualDesc}</p>
                          <div className="text-xs font-bold text-rose-700">
                            Ақау: {sc.problem}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-blue-100 bg-white p-4 space-y-3">
                          <div className="text-sm font-extrabold text-[#0f1b4d]">
                            Диагностикалық түзету шешімін таңдаңыз:
                          </div>
                          <div className="space-y-2">
                            {sc.options.map((opt, oIdx) => {
                              const selected = ergoPick === oIdx;
                              let cls = 'border-slate-200 bg-white hover:border-blue-300 text-[#0f1b4d]';
                              if (ergoChecked) {
                                if (oIdx === sc.correctIdx) {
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
                                    setErgoPick(oIdx);
                                    setErgoChecked(false);
                                  }}
                                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                              type="button"
                              disabled={ergoPick === null}
                              onClick={() => {
                                if (ergoPick === null) return;
                                const isOk = ergoPick === sc.correctIdx;
                                setErgoChecked(true);
                                if (isOk) {
                                  onAward(0, `ergo_fault_${sc.id}`, 15);
                                }
                                onSubmitWork?.({
                                  lessonIndex: 0,
                                  workKey: `ergo_fault_${sc.id}`,
                                  workType: 'case',
                                  workTitle: `1.1 · Эргономикалық ақау (${sc.title})`,
                                  summaryAnswer: sc.options[ergoPick] ?? '',
                                  items: [
                                    {
                                      q: sc.title,
                                      a: sc.options[ergoPick] ?? '',
                                      c: sc.options[sc.correctIdx] ?? '',
                                      ok: isOk,
                                      xp: isOk ? 15 : 0,
                                    },
                                  ],
                                  score: isOk ? 100 : 0,
                                  earnedXp: isOk ? 15 : 0,
                                });
                              }}
                              className="tk-btn tk-btn-primary text-xs"
                            >
                              Түзетуді қолдану (+15 XP)
                            </button>
                            {scDone && (
                              <span className="text-xs font-extrabold text-emerald-700">
                                ✔ Түзетілді
                              </span>
                            )}
                          </div>

                          {ergoChecked && (
                            <div className={`tk-feedback !mt-2 text-xs sm:text-sm ${scRight ? 'good' : 'bad'}`}>
                              {scRight ? sc.fixSummary : `Қате шешім. ${sc.fixSummary}`}
                            </div>
                          )}
                        </div>
                      </div>
                    }
                  />
                );
              })()
            ) : safeIndex === 2 ? (
              (() => {
                const sc = LESSON21_FAULT_SCENARIOS[ergoScenarioIdx] || LESSON21_FAULT_SCENARIOS[0];
                const scRight = ergoChecked && ergoPick === sc.correctIdx;
                const scDone = !!progress.ans[`2:ai_fault_${sc.id}`];
                return (
                  <TwoZoneWorkspace
                    lessonIndex={safeIndex}
                    sectionKey="schemes"
                    onNavigate={onNavigate}
                    panelTitle="ЖИ ақау симуляциясы · 4 сценарий"
                    subsectionLabel="3. Диагностикалық сценарийлер («Қателік немесе ақау симуляциясы»)"
                    extraControls={
                      <div className="space-y-2">
                        <div className="text-xs font-extrabold text-[#0f1b4d]">
                          Сценарийді таңдаңыз:
                        </div>
                        {LESSON21_FAULT_SCENARIOS.map((item, idx) => {
                          const done = !!progress.ans[`2:ai_fault_${item.id}`];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setErgoScenarioIdx(idx);
                                setErgoPick(null);
                                setErgoChecked(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                ergoScenarioIdx === idx
                                  ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                              }`}
                            >
                              <span>{item.title}</span>
                              {done && <span className="text-emerald-700 font-extrabold">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    }
                    stage={
                      <div className="space-y-4">
                        <div>
                          <div className="text-xs font-bold text-[#526291] mb-1">
                            Имитациялық ақаулар · Сабақ 2.1
                          </div>
                          <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                            {sc.title}
                          </h2>
                        </div>

                        <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-4 space-y-2">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                            Студент көретін көрініс
                          </div>
                          <p className="text-sm text-[#0f1b4d] leading-relaxed">{sc.visualDesc}</p>
                          <div className="text-xs font-bold text-rose-700">
                            Ақау себебі: {sc.problem}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                          <div className="text-sm font-extrabold text-[#0f1b4d]">
                            Дұрыс түзету жолын таңдаңыз:
                          </div>
                          <div className="space-y-2">
                            {sc.options.map((opt, oIdx) => {
                              const selected = ergoPick === oIdx;
                              let cls = 'border-slate-200 bg-white hover:border-blue-300 text-[#0f1b4d]';
                              if (ergoChecked) {
                                if (oIdx === sc.correctIdx) {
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
                                    setErgoPick(oIdx);
                                    setErgoChecked(false);
                                  }}
                                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                              type="button"
                              disabled={ergoPick === null}
                              onClick={() => {
                                if (ergoPick === null) return;
                                const isOk = ergoPick === sc.correctIdx;
                                setErgoChecked(true);
                                if (isOk) {
                                  onAward(2, `ai_fault_${sc.id}`, 15);
                                }
                                onSubmitWork?.({
                                  lessonIndex: 2,
                                  workKey: `ai_fault_${sc.id}`,
                                  workType: 'case',
                                  workTitle: `2.1 · ЖИ ақау сценарийі (${sc.title})`,
                                  summaryAnswer: sc.options[ergoPick] ?? '',
                                  items: [
                                    {
                                      q: sc.title,
                                      a: sc.options[ergoPick] ?? '',
                                      c: sc.options[sc.correctIdx] ?? '',
                                      ok: isOk,
                                      xp: isOk ? 15 : 0,
                                    },
                                  ],
                                  score: isOk ? 100 : 0,
                                  earnedXp: isOk ? 15 : 0,
                                });
                              }}
                              className="tk-btn tk-btn-primary text-xs"
                            >
                              Түзетуді қолдану (+15 XP)
                            </button>
                            {scDone && (
                              <span className="text-xs font-extrabold text-emerald-700">
                                ✔ Түзетілді
                              </span>
                            )}
                          </div>

                          {ergoChecked && (
                            <div className={`tk-feedback !mt-2 text-xs sm:text-sm ${scRight ? 'good' : 'bad'}`}>
                              {scRight ? sc.fixSummary : `Қате шешім. ${sc.fixSummary}`}
                            </div>
                          )}
                        </div>
                      </div>
                    }
                  />
                );
              })()
            ) : safeIndex === 3 ? (
              (() => {
                const sc = LESSON22_FAULT_SCENARIOS[ergoScenarioIdx] || LESSON22_FAULT_SCENARIOS[0];
                const scRight = ergoChecked && ergoPick === sc.correctIdx;
                const scDone = !!progress.ans[`3:bc_fault_${sc.id}`];
                return (
                  <TwoZoneWorkspace
                    lessonIndex={safeIndex}
                    sectionKey="schemes"
                    onNavigate={onNavigate}
                    panelTitle="Blockchain ақау симуляциясы · 4 сценарий"
                    subsectionLabel="3. Диагностикалық сценарийлер («Қателік немесе ақау симуляциясы»)"
                    extraControls={
                      <div className="space-y-2">
                        <div className="text-xs font-extrabold text-[#0f1b4d]">
                          Сценарийді таңдаңыз:
                        </div>
                        {LESSON22_FAULT_SCENARIOS.map((item, idx) => {
                          const done = !!progress.ans[`3:bc_fault_${item.id}`];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setErgoScenarioIdx(idx);
                                setErgoPick(null);
                                setErgoChecked(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                ergoScenarioIdx === idx
                                  ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                              }`}
                            >
                              <span>{item.title}</span>
                              {done && <span className="text-emerald-700 font-extrabold">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    }
                    stage={
                      <div className="space-y-4">
                        <div>
                          <div className="text-xs font-bold text-[#526291] mb-1">
                            Имитациялық ақаулар · Сабақ 2.2
                          </div>
                          <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                            {sc.title}
                          </h2>
                        </div>

                        <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-4 space-y-2">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                            Студент көретін көрініс
                          </div>
                          <p className="text-sm text-[#0f1b4d] leading-relaxed">{sc.visualDesc}</p>
                          <div className="text-xs font-bold text-rose-700">
                            Ақау себебі: {sc.problem}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                          <div className="text-sm font-extrabold text-[#0f1b4d]">
                            Дұрыс түзету жолын таңдаңыз:
                          </div>
                          <div className="space-y-2">
                            {sc.options.map((opt, oIdx) => {
                              const selected = ergoPick === oIdx;
                              let cls = 'border-slate-200 bg-white hover:border-blue-300 text-[#0f1b4d]';
                              if (ergoChecked) {
                                if (oIdx === sc.correctIdx) {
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
                                    setErgoPick(oIdx);
                                    setErgoChecked(false);
                                  }}
                                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                              type="button"
                              disabled={ergoPick === null}
                              onClick={() => {
                                if (ergoPick === null) return;
                                const isOk = ergoPick === sc.correctIdx;
                                setErgoChecked(true);
                                if (isOk) {
                                  onAward(3, `bc_fault_${sc.id}`, 15);
                                }
                                onSubmitWork?.({
                                  lessonIndex: 3,
                                  workKey: `bc_fault_${sc.id}`,
                                  workType: 'case',
                                  workTitle: `2.2 · Blockchain ақау сценарийі (${sc.title})`,
                                  summaryAnswer: sc.options[ergoPick] ?? '',
                                  items: [
                                    {
                                      q: sc.title,
                                      a: sc.options[ergoPick] ?? '',
                                      c: sc.options[sc.correctIdx] ?? '',
                                      ok: isOk,
                                      xp: isOk ? 15 : 0,
                                    },
                                  ],
                                  score: isOk ? 100 : 0,
                                  earnedXp: isOk ? 15 : 0,
                                });
                              }}
                              className="tk-btn tk-btn-primary text-xs"
                            >
                              Түзетуді қолдану (+15 XP)
                            </button>
                            {scDone && (
                              <span className="text-xs font-extrabold text-emerald-700">
                                ✔ Түзетілді
                              </span>
                            )}
                          </div>

                          {ergoChecked && (
                            <div className={`tk-feedback !mt-2 text-xs sm:text-sm ${scRight ? 'good' : 'bad'}`}>
                              {scRight ? sc.fixSummary : `Қате шешім. ${sc.fixSummary}`}
                            </div>
                          )}
                        </div>
                      </div>
                    }
                  />
                );
              })()
            ) : safeIndex === 6 ? (
              (() => {
                const sc = LESSON32_FAULT_SCENARIOS[ergoScenarioIdx] || LESSON32_FAULT_SCENARIOS[0];
                const scRight = ergoChecked && ergoPick === sc.correctIdx;
                const scDone = !!progress.ans[`6:gd_fault_${sc.id}`];
                return (
                  <TwoZoneWorkspace
                    lessonIndex={safeIndex}
                    sectionKey="schemes"
                    onNavigate={onNavigate}
                    panelTitle="Google Docs ақау симуляциясы · 4 сценарий"
                    subsectionLabel="3. Диагностикалық сценарийлер («Қателік немесе ақау симуляциясы»)"
                    extraControls={
                      <div className="space-y-2">
                        <div className="text-xs font-extrabold text-[#0f1b4d]">
                          Сценарийді таңдаңыз:
                        </div>
                        {LESSON32_FAULT_SCENARIOS.map((item, idx) => {
                          const done = !!progress.ans[`6:gd_fault_${item.id}`];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setErgoScenarioIdx(idx);
                                setErgoPick(null);
                                setErgoChecked(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                ergoScenarioIdx === idx
                                  ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                              }`}
                            >
                              <span>{item.title}</span>
                              {done && <span className="text-emerald-700 font-extrabold">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    }
                    stage={
                      <div className="space-y-4">
                        <div>
                          <div className="text-xs font-bold text-[#526291] mb-1">
                            Имитациялық ақаулар · Сабақ 3.2
                          </div>
                          <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                            {sc.title}
                          </h2>
                        </div>

                        <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-4 space-y-2">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                            Студент көретін көрініс
                          </div>
                          <p className="text-sm text-[#0f1b4d] leading-relaxed">{sc.visualDesc}</p>
                          <div className="text-xs font-bold text-rose-700">
                            Ақау себебі: {sc.problem}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                          <div className="text-sm font-extrabold text-[#0f1b4d]">
                            Дұрыс түзету жолын таңдаңыз:
                          </div>
                          <div className="space-y-2">
                            {sc.options.map((opt, oIdx) => {
                              const selected = ergoPick === oIdx;
                              let cls = 'border-slate-200 bg-white hover:border-blue-300 text-[#0f1b4d]';
                              if (ergoChecked) {
                                if (oIdx === sc.correctIdx) {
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
                                    setErgoPick(oIdx);
                                    setErgoChecked(false);
                                  }}
                                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                              type="button"
                              disabled={ergoPick === null}
                              onClick={() => {
                                if (ergoPick === null) return;
                                const isOk = ergoPick === sc.correctIdx;
                                setErgoChecked(true);
                                if (isOk) {
                                  onAward(6, `gd_fault_${sc.id}`, 15);
                                }
                                onSubmitWork?.({
                                  lessonIndex: 6,
                                  workKey: `gd_fault_${sc.id}`,
                                  workType: 'case',
                                  workTitle: `3.2 · Google Docs ақау сценарийі (${sc.title})`,
                                  summaryAnswer: sc.options[ergoPick] ?? '',
                                  items: [
                                    {
                                      q: sc.title,
                                      a: sc.options[ergoPick] ?? '',
                                      c: sc.options[sc.correctIdx] ?? '',
                                      ok: isOk,
                                      xp: isOk ? 15 : 0,
                                    },
                                  ],
                                  score: isOk ? 100 : 0,
                                  earnedXp: isOk ? 15 : 0,
                                });
                              }}
                              className="tk-btn tk-btn-primary text-xs"
                            >
                              Түзетуді қолдану (+15 XP)
                            </button>
                            {scDone && (
                              <span className="text-xs font-extrabold text-emerald-700">
                                ✔ Түзетілді
                              </span>
                            )}
                          </div>

                          {ergoChecked && (
                            <div className={`tk-feedback !mt-2 text-xs sm:text-sm ${scRight ? 'good' : 'bad'}`}>
                              {scRight ? sc.fixSummary : `Қате шешім. ${sc.fixSummary}`}
                            </div>
                          )}
                        </div>
                      </div>
                    }
                  />
                );
              })()
            ) : safeIndex === 10 ? (
              (() => {
                const sc = LESSON42_FAULT_SCENARIOS[ergoScenarioIdx] || LESSON42_FAULT_SCENARIOS[0];
                const scRight = ergoChecked && ergoPick === sc.correctIdx;
                const scDone = !!progress.ans[`10:vc_fault_${sc.id}`];
                return (
                  <TwoZoneWorkspace
                    lessonIndex={safeIndex}
                    sectionKey="schemes"
                    onNavigate={onNavigate}
                    panelTitle="Бейнемонтаж ақау симуляциясы · 4 сценарий"
                    subsectionLabel="3. Диагностикалық сценарийлер («Қателік немесе ақау симуляциясы»)"
                    extraControls={
                      <div className="space-y-2">
                        <div className="text-xs font-extrabold text-[#0f1b4d]">
                          Сценарийді таңдаңыз:
                        </div>
                        {LESSON42_FAULT_SCENARIOS.map((item, idx) => {
                          const done = !!progress.ans[`10:vc_fault_${item.id}`];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setErgoScenarioIdx(idx);
                                setErgoPick(null);
                                setErgoChecked(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                ergoScenarioIdx === idx
                                  ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                              }`}
                            >
                              <span>{item.title}</span>
                              {done && <span className="text-emerald-700 font-extrabold">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    }
                    stage={
                      <div className="space-y-4">
                        <div>
                          <div className="text-xs font-bold text-[#526291] mb-1">
                            Имитациялық ақаулар · Сабақ 4.2
                          </div>
                          <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                            {sc.title}
                          </h2>
                        </div>

                        <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-4 space-y-2">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                            Студент көретін көрініс
                          </div>
                          <p className="text-sm text-[#0f1b4d] leading-relaxed">{sc.visualDesc}</p>
                          <div className="text-xs font-bold text-rose-700">
                            Ақау себебі: {sc.problem}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                          <div className="text-sm font-extrabold text-[#0f1b4d]">
                            Дұрыс түзету жолын таңдаңыз:
                          </div>
                          <div className="space-y-2">
                            {sc.options.map((opt, oIdx) => {
                              const selected = ergoPick === oIdx;
                              let cls = 'border-slate-200 bg-white hover:border-blue-300 text-[#0f1b4d]';
                              if (ergoChecked) {
                                if (oIdx === sc.correctIdx) {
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
                                    setErgoPick(oIdx);
                                    setErgoChecked(false);
                                  }}
                                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                              type="button"
                              disabled={ergoPick === null}
                              onClick={() => {
                                if (ergoPick === null) return;
                                const isOk = ergoPick === sc.correctIdx;
                                setErgoChecked(true);
                                if (isOk) {
                                  onAward(10, `vc_fault_${sc.id}`, 15);
                                }
                                onSubmitWork?.({
                                  lessonIndex: 10,
                                  workKey: `vc_fault_${sc.id}`,
                                  workType: 'case',
                                  workTitle: `4.2 · Бейнемонтаж ақау сценарийі (${sc.title})`,
                                  summaryAnswer: sc.options[ergoPick] ?? '',
                                  items: [
                                    {
                                      q: sc.title,
                                      a: sc.options[ergoPick] ?? '',
                                      c: sc.options[sc.correctIdx] ?? '',
                                      ok: isOk,
                                      xp: isOk ? 15 : 0,
                                    },
                                  ],
                                  score: isOk ? 100 : 0,
                                  earnedXp: isOk ? 15 : 0,
                                });
                              }}
                              className="tk-btn tk-btn-primary text-xs"
                            >
                              Түзетуді қолдану (+15 XP)
                            </button>
                            {scDone && (
                              <span className="text-xs font-extrabold text-emerald-700">
                                ✔ Түзетілді
                              </span>
                            )}
                          </div>

                          {ergoChecked && (
                            <div className={`tk-feedback !mt-2 text-xs sm:text-sm ${scRight ? 'good' : 'bad'}`}>
                              {scRight ? sc.fixSummary : `Қате шешім. ${sc.fixSummary}`}
                            </div>
                          )}
                        </div>
                      </div>
                    }
                  />
                );
              })()
            ) : safeIndex === 12 ? (
              (() => {
                const sc = LESSON52_FAULT_SCENARIOS[ergoScenarioIdx] || LESSON52_FAULT_SCENARIOS[0];
                const scRight = ergoChecked && ergoPick === sc.correctIdx;
                const scDone = !!progress.ans[`12:pano_fault_${sc.id}`];
                return (
                  <TwoZoneWorkspace
                    lessonIndex={safeIndex}
                    sectionKey="schemes"
                    onNavigate={onNavigate}
                    panelTitle="Панорама ақау симуляциясы · 4 сценарий"
                    subsectionLabel="3. Диагностикалық сценарийлер («Қателік немесе ақау симуляциясы»)"
                    extraControls={
                      <div className="space-y-2">
                        <div className="text-xs font-extrabold text-[#0f1b4d]">
                          Сценарийді таңдаңыз:
                        </div>
                        {LESSON52_FAULT_SCENARIOS.map((item, idx) => {
                          const done = !!progress.ans[`12:pano_fault_${item.id}`];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setErgoScenarioIdx(idx);
                                setErgoPick(null);
                                setErgoChecked(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                ergoScenarioIdx === idx
                                  ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                              }`}
                            >
                              <span>{item.title}</span>
                              {done && <span className="text-emerald-700 font-extrabold">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    }
                    stage={
                      <div className="space-y-4">
                        <div>
                          <div className="text-xs font-bold text-[#526291] mb-1">
                            Имитациялық ақаулар · Сабақ 5.2
                          </div>
                          <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                            {sc.title}
                          </h2>
                        </div>

                        <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-4 space-y-2">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                            Студент көретін көрініс
                          </div>
                          <p className="text-sm text-[#0f1b4d] leading-relaxed">{sc.visualDesc}</p>
                          <div className="text-xs font-bold text-rose-700">
                            Ақау себебі: {sc.problem}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                          <div className="text-sm font-extrabold text-[#0f1b4d]">
                            Дұрыс түзету жолын таңдаңыз:
                          </div>
                          <div className="space-y-2">
                            {sc.options.map((opt, oIdx) => {
                              const selected = ergoPick === oIdx;
                              let cls = 'border-slate-200 bg-white hover:border-blue-300 text-[#0f1b4d]';
                              if (ergoChecked) {
                                if (oIdx === sc.correctIdx) {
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
                                    setErgoPick(oIdx);
                                    setErgoChecked(false);
                                  }}
                                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                              type="button"
                              disabled={ergoPick === null}
                              onClick={() => {
                                if (ergoPick === null) return;
                                const isOk = ergoPick === sc.correctIdx;
                                setErgoChecked(true);
                                if (isOk) {
                                  onAward(12, `pano_fault_${sc.id}`, 15);
                                }
                                onSubmitWork?.({
                                  lessonIndex: 12,
                                  workKey: `pano_fault_${sc.id}`,
                                  workType: 'case',
                                  workTitle: `5.2 · Панорама ақау сценарийі (${sc.title})`,
                                  summaryAnswer: sc.options[ergoPick] ?? '',
                                  items: [
                                    {
                                      q: sc.title,
                                      a: sc.options[ergoPick] ?? '',
                                      c: sc.options[sc.correctIdx] ?? '',
                                      ok: isOk,
                                      xp: isOk ? 15 : 0,
                                    },
                                  ],
                                  score: isOk ? 100 : 0,
                                  earnedXp: isOk ? 15 : 0,
                                });
                              }}
                              className="tk-btn tk-btn-primary text-xs"
                            >
                              Түзетуді қолдану (+15 XP)
                            </button>
                            {scDone && (
                              <span className="text-xs font-extrabold text-emerald-700">
                                ✔ Түзетілді
                              </span>
                            )}
                          </div>

                          {ergoChecked && (
                            <div className={`tk-feedback !mt-2 text-xs sm:text-sm ${scRight ? 'good' : 'bad'}`}>
                              {scRight ? sc.fixSummary : `Қате шешім. ${sc.fixSummary}`}
                            </div>
                          )}
                        </div>
                      </div>
                    }
                  />
                );
              })()
            ) : safeIndex === 15 ? (
              (() => {
                const sc = LESSON62_FAULT_SCENARIOS[ergoScenarioIdx] || LESSON62_FAULT_SCENARIOS[0];
                const scRight = ergoChecked && ergoPick === sc.correctIdx;
                const scDone = !!progress.ans[`15:web_fault_${sc.id}`];
                return (
                  <TwoZoneWorkspace
                    lessonIndex={safeIndex}
                    sectionKey="schemes"
                    onNavigate={onNavigate}
                    panelTitle="Веб-құрылым ақау симуляциясы · 4 сценарий"
                    subsectionLabel="3. Диагностикалық сценарийлер («Қателік немесе ақау симуляциясы»)"
                    extraControls={
                      <div className="space-y-2">
                        <div className="text-xs font-extrabold text-[#0f1b4d]">
                          Сценарийді таңдаңыз:
                        </div>
                        {LESSON62_FAULT_SCENARIOS.map((item, idx) => {
                          const done = !!progress.ans[`15:web_fault_${item.id}`];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setErgoScenarioIdx(idx);
                                setErgoPick(null);
                                setErgoChecked(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                ergoScenarioIdx === idx
                                  ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                              }`}
                            >
                              <span>{item.title}</span>
                              {done && <span className="text-emerald-700 font-extrabold">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    }
                    stage={
                      <div className="space-y-4">
                        <div>
                          <div className="text-xs font-bold text-[#526291] mb-1">
                            Имитациялық ақаулар · Сабақ 6.2
                          </div>
                          <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                            {sc.title}
                          </h2>
                        </div>

                        <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-4 space-y-2">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                            Студент көретін көрініс
                          </div>
                          <p className="text-sm text-[#0f1b4d] leading-relaxed">{sc.visualDesc}</p>
                          <div className="text-xs font-bold text-rose-700">
                            Ақау себебі: {sc.problem}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                          <div className="text-sm font-extrabold text-[#0f1b4d]">
                            Дұрыс түзету жолын таңдаңыз:
                          </div>
                          <div className="space-y-2">
                            {sc.options.map((opt, oIdx) => {
                              const selected = ergoPick === oIdx;
                              let cls = 'border-slate-200 bg-white hover:border-blue-300 text-[#0f1b4d]';
                              if (ergoChecked) {
                                if (oIdx === sc.correctIdx) {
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
                                    setErgoPick(oIdx);
                                    setErgoChecked(false);
                                  }}
                                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                              type="button"
                              disabled={ergoPick === null}
                              onClick={() => {
                                if (ergoPick === null) return;
                                const isOk = ergoPick === sc.correctIdx;
                                setErgoChecked(true);
                                if (isOk) {
                                  onAward(15, `web_fault_${sc.id}`, 15);
                                }
                                onSubmitWork?.({
                                  lessonIndex: 15,
                                  workKey: `web_fault_${sc.id}`,
                                  workType: 'case',
                                  workTitle: `6.2 · Веб-құрылым ақау сценарийі (${sc.title})`,
                                  summaryAnswer: sc.options[ergoPick] ?? '',
                                  items: [
                                    {
                                      q: sc.title,
                                      a: sc.options[ergoPick] ?? '',
                                      c: sc.options[sc.correctIdx] ?? '',
                                      ok: isOk,
                                      xp: isOk ? 15 : 0,
                                    },
                                  ],
                                  score: isOk ? 100 : 0,
                                  earnedXp: isOk ? 15 : 0,
                                });
                              }}
                              className="tk-btn tk-btn-primary text-xs"
                            >
                              Түзетуді қолдану (+15 XP)
                            </button>
                            {scDone && (
                              <span className="text-xs font-extrabold text-emerald-700">
                                ✔ Түзетілді
                              </span>
                            )}
                          </div>

                          {ergoChecked && (
                            <div className={`tk-feedback !mt-2 text-xs sm:text-sm ${scRight ? 'good' : 'bad'}`}>
                              {scRight ? sc.fixSummary : `Қате шешім. ${sc.fixSummary}`}
                            </div>
                          )}
                        </div>
                      </div>
                    }
                  />
                );
              })()
            ) : safeIndex === 19 ? (
              (() => {
                const sc = LESSON72_FAULT_SCENARIOS[ergoScenarioIdx] || LESSON72_FAULT_SCENARIOS[0];
                const scRight = ergoChecked && ergoPick === sc.correctIdx;
                const scDone = !!progress.ans[`19:fs_fault_${sc.id}`];
                return (
                  <TwoZoneWorkspace
                    lessonIndex={safeIndex}
                    sectionKey="schemes"
                    onNavigate={onNavigate}
                    panelTitle="Файл ақау симуляциясы · 4 сценарий"
                    subsectionLabel="3. Диагностикалық сценарийлер («Қателік немесе ақау симуляциясы»)"
                    extraControls={
                      <div className="space-y-2">
                        <div className="text-xs font-extrabold text-[#0f1b4d]">
                          Сценарийді таңдаңыз:
                        </div>
                        {LESSON72_FAULT_SCENARIOS.map((item, idx) => {
                          const done = !!progress.ans[`19:fs_fault_${item.id}`];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setErgoScenarioIdx(idx);
                                setErgoPick(null);
                                setErgoChecked(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                ergoScenarioIdx === idx
                                  ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                              }`}
                            >
                              <span>{item.title}</span>
                              {done && <span className="text-emerald-700 font-extrabold">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    }
                    stage={
                      <div className="space-y-4">
                        <div>
                          <div className="text-xs font-bold text-[#526291] mb-1">
                            Имитациялық ақаулар · Сабақ 7.2
                          </div>
                          <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                            {sc.title}
                          </h2>
                        </div>

                        <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-4 space-y-2">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                            Студент көретін көрініс
                          </div>
                          <p className="text-sm text-[#0f1b4d] leading-relaxed">{sc.visualDesc}</p>
                          <div className="text-xs font-bold text-rose-700">
                            Ақау себебі: {sc.problem}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                          <div className="text-sm font-extrabold text-[#0f1b4d]">
                            Дұрыс түзету жолын таңдаңыз:
                          </div>
                          <div className="space-y-2">
                            {sc.options.map((opt, oIdx) => {
                              const selected = ergoPick === oIdx;
                              let cls = 'border-slate-200 bg-white hover:border-blue-300 text-[#0f1b4d]';
                              if (ergoChecked) {
                                if (oIdx === sc.correctIdx) {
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
                                    setErgoPick(oIdx);
                                    setErgoChecked(false);
                                  }}
                                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                              type="button"
                              disabled={ergoPick === null}
                              onClick={() => {
                                if (ergoPick === null) return;
                                const isOk = ergoPick === sc.correctIdx;
                                setErgoChecked(true);
                                if (isOk) {
                                  onAward(19, `fs_fault_${sc.id}`, 15);
                                }
                                onSubmitWork?.({
                                  lessonIndex: 19,
                                  workKey: `fs_fault_${sc.id}`,
                                  workType: 'case',
                                  workTitle: `7.2 · Файл ақау сценарийі (${sc.title})`,
                                  summaryAnswer: sc.options[ergoPick] ?? '',
                                  items: [
                                    {
                                      q: sc.title,
                                      a: sc.options[ergoPick] ?? '',
                                      c: sc.options[sc.correctIdx] ?? '',
                                      ok: isOk,
                                      xp: isOk ? 15 : 0,
                                    },
                                  ],
                                  score: isOk ? 100 : 0,
                                  earnedXp: isOk ? 15 : 0,
                                });
                              }}
                              className="tk-btn tk-btn-primary text-xs"
                            >
                              Түзетуді қолдану (+15 XP)
                            </button>
                            {scDone && (
                              <span className="text-xs font-extrabold text-emerald-700">
                                ✔ Түзетілді
                              </span>
                            )}
                          </div>

                          {ergoChecked && (
                            <div className={`tk-feedback !mt-2 text-xs sm:text-sm ${scRight ? 'good' : 'bad'}`}>
                              {scRight ? sc.fixSummary : `Қате шешім. ${sc.fixSummary}`}
                            </div>
                          )}
                        </div>
                      </div>
                    }
                  />
                );
              })()
            ) : safeIndex === 22 ? (
              (() => {
                const sc = LESSON82_FAULT_SCENARIOS[ergoScenarioIdx] || LESSON82_FAULT_SCENARIOS[0];
                const scRight = ergoChecked && ergoPick === sc.correctIdx;
                const scDone = !!progress.ans[`22:ai_fault_${sc.id}`];
                return (
                  <TwoZoneWorkspace
                    lessonIndex={safeIndex}
                    sectionKey="schemes"
                    onNavigate={onNavigate}
                    panelTitle="Мобильді қосымша ақау симуляциясы · 4 сценарий"
                    subsectionLabel="3. Диагностикалық сценарийлер («Қателік немесе ақау симуляциясы»)"
                    extraControls={
                      <div className="space-y-2">
                        <div className="text-xs font-extrabold text-[#0f1b4d]">
                          Сценарийді таңдаңыз:
                        </div>
                        {LESSON82_FAULT_SCENARIOS.map((item, idx) => {
                          const done = !!progress.ans[`22:ai_fault_${item.id}`];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setErgoScenarioIdx(idx);
                                setErgoPick(null);
                                setErgoChecked(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                ergoScenarioIdx === idx
                                  ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                              }`}
                            >
                              <span>{item.title}</span>
                              {done && <span className="text-emerald-700 font-extrabold">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    }
                    stage={
                      <div className="space-y-4">
                        <div>
                          <div className="text-xs font-bold text-[#526291] mb-1">
                            Имитациялық ақаулар · Сабақ 8.2
                          </div>
                          <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                            {sc.title}
                          </h2>
                        </div>

                        <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-4 space-y-2">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                            Студент көретін көрініс
                          </div>
                          <p className="text-sm text-[#0f1b4d] leading-relaxed">{sc.visualDesc}</p>
                          <div className="text-xs font-bold text-rose-700">
                            Ақау себебі: {sc.problem}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                          <div className="text-sm font-extrabold text-[#0f1b4d]">
                            Дұрыс түзету жолын таңдаңыз:
                          </div>
                          <div className="space-y-2">
                            {sc.options.map((opt, oIdx) => {
                              const selected = ergoPick === oIdx;
                              let cls = 'border-slate-200 bg-white hover:border-blue-300 text-[#0f1b4d]';
                              if (ergoChecked) {
                                if (oIdx === sc.correctIdx) {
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
                                    setErgoPick(oIdx);
                                    setErgoChecked(false);
                                  }}
                                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                              type="button"
                              disabled={ergoPick === null}
                              onClick={() => {
                                if (ergoPick === null) return;
                                const isOk = ergoPick === sc.correctIdx;
                                setErgoChecked(true);
                                if (isOk) {
                                  onAward(22, `ai_fault_${sc.id}`, 15);
                                }
                                onSubmitWork?.({
                                  lessonIndex: 22,
                                  workKey: `ai_fault_${sc.id}`,
                                  workType: 'case',
                                  workTitle: `8.2 · Мобильді қосымша ақау сценарийі (${sc.title})`,
                                  summaryAnswer: sc.options[ergoPick] ?? '',
                                  items: [
                                    {
                                      q: sc.title,
                                      a: sc.options[ergoPick] ?? '',
                                      c: sc.options[sc.correctIdx] ?? '',
                                      ok: isOk,
                                      xp: isOk ? 15 : 0,
                                    },
                                  ],
                                  score: isOk ? 100 : 0,
                                  earnedXp: isOk ? 15 : 0,
                                });
                              }}
                              className="tk-btn tk-btn-primary text-xs"
                            >
                              Түзетуді қолдану (+15 XP)
                            </button>
                            {scDone && (
                              <span className="text-xs font-extrabold text-emerald-700">
                                ✔ Түзетілді
                              </span>
                            )}
                          </div>

                          {ergoChecked && (
                            <div className={`tk-feedback !mt-2 text-xs sm:text-sm ${scRight ? 'good' : 'bad'}`}>
                              {scRight ? sc.fixSummary : `Қате шешім. ${sc.fixSummary}`}
                            </div>
                          )}
                        </div>
                      </div>
                    }
                  />
                );
              })()
            ) : safeIndex === 25 ? (
              (() => {
                const sc = LESSON92_FAULT_SCENARIOS[ergoScenarioIdx] || LESSON92_FAULT_SCENARIOS[0];
                const scRight = ergoChecked && ergoPick === sc.correctIdx;
                const scDone = !!progress.ans[`25:st_fault_${sc.id}`];
                return (
                  <TwoZoneWorkspace
                    lessonIndex={safeIndex}
                    sectionKey="schemes"
                    onNavigate={onNavigate}
                    panelTitle="Стартап ақау симуляциясы · 4 сценарий"
                    subsectionLabel="3. Диагностикалық сценарийлер («Қателік немесе ақау симуляциясы»)"
                    extraControls={
                      <div className="space-y-2">
                        <div className="text-xs font-extrabold text-[#0f1b4d]">
                          Сценарийді таңдаңыз:
                        </div>
                        {LESSON92_FAULT_SCENARIOS.map((item, idx) => {
                          const done = !!progress.ans[`25:st_fault_${item.id}`];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setErgoScenarioIdx(idx);
                                setErgoPick(null);
                                setErgoChecked(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                ergoScenarioIdx === idx
                                  ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                              }`}
                            >
                              <span>{item.title}</span>
                              {done && <span className="text-emerald-700 font-extrabold">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    }
                    stage={
                      <div className="space-y-4">
                        <div>
                          <div className="text-xs font-bold text-[#526291] mb-1">
                            Имитациялық ақаулар · Сабақ 9.2
                          </div>
                          <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                            {sc.title}
                          </h2>
                        </div>

                        <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-4 space-y-2">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                            Студент көретін көрініс
                          </div>
                          <p className="text-sm text-[#0f1b4d] leading-relaxed">{sc.visualDesc}</p>
                          <div className="text-xs font-bold text-rose-700">
                            Ақау себебі: {sc.problem}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                          <div className="text-sm font-extrabold text-[#0f1b4d]">
                            Дұрыс түзету жолын таңдаңыз:
                          </div>
                          <div className="space-y-2">
                            {sc.options.map((opt, oIdx) => {
                              const selected = ergoPick === oIdx;
                              let cls = 'border-slate-200 bg-white hover:border-blue-300 text-[#0f1b4d]';
                              if (ergoChecked) {
                                if (oIdx === sc.correctIdx) {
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
                                    setErgoPick(oIdx);
                                    setErgoChecked(false);
                                  }}
                                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                              type="button"
                              disabled={ergoPick === null}
                              onClick={() => {
                                if (ergoPick === null) return;
                                const isOk = ergoPick === sc.correctIdx;
                                setErgoChecked(true);
                                if (isOk) {
                                  onAward(25, `st_fault_${sc.id}`, 15);
                                }
                                onSubmitWork?.({
                                  lessonIndex: 25,
                                  workKey: `st_fault_${sc.id}`,
                                  workType: 'case',
                                  workTitle: `9.2 · Стартап ақау сценарийі (${sc.title})`,
                                  summaryAnswer: sc.options[ergoPick] ?? '',
                                  items: [
                                    {
                                      q: sc.title,
                                      a: sc.options[ergoPick] ?? '',
                                      c: sc.options[sc.correctIdx] ?? '',
                                      ok: isOk,
                                      xp: isOk ? 15 : 0,
                                    },
                                  ],
                                  score: isOk ? 100 : 0,
                                  earnedXp: isOk ? 15 : 0,
                                });
                              }}
                              className="tk-btn tk-btn-primary text-xs"
                            >
                              Түзетуді қолдану (+15 XP)
                            </button>
                            {scDone && (
                              <span className="text-xs font-extrabold text-emerald-700">
                                ✔ Түзетілді
                              </span>
                            )}
                          </div>

                          {ergoChecked && (
                            <div className={`tk-feedback !mt-2 text-xs sm:text-sm ${scRight ? 'good' : 'bad'}`}>
                              {scRight ? sc.fixSummary : `Қате шешім. ${sc.fixSummary}`}
                            </div>
                          )}
                        </div>
                      </div>
                    }
                  />
                );
              })()
            ) : safeIndex === 28 ? (
              (() => {
                const sc = LESSON102_FAULT_SCENARIOS[ergoScenarioIdx] || LESSON102_FAULT_SCENARIOS[0];
                const scRight = ergoChecked && ergoPick === sc.correctIdx;
                const scDone = !!progress.ans[`28:net_fault_${sc.id}`];
                return (
                  <TwoZoneWorkspace
                    lessonIndex={safeIndex}
                    sectionKey="schemes"
                    onNavigate={onNavigate}
                    panelTitle="Желі ақау симуляциясы · 4 сценарий"
                    subsectionLabel="3. Диагностикалық сценарийлер («Қателік немесе ақау симуляциясы»)"
                    extraControls={
                      <div className="space-y-2">
                        <div className="text-xs font-extrabold text-[#0f1b4d]">
                          Сценарийді таңдаңыз:
                        </div>
                        {LESSON102_FAULT_SCENARIOS.map((item, idx) => {
                          const done = !!progress.ans[`28:net_fault_${item.id}`];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setErgoScenarioIdx(idx);
                                setErgoPick(null);
                                setErgoChecked(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                ergoScenarioIdx === idx
                                  ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                              }`}
                            >
                              <span>{item.title}</span>
                              {done && <span className="text-emerald-700 font-extrabold">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    }
                    stage={
                      <div className="space-y-4">
                        <div>
                          <div className="text-xs font-bold text-[#526291] mb-1">
                            Имитациялық ақаулар · Сабақ 10.2
                          </div>
                          <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                            {sc.title}
                          </h2>
                        </div>

                        <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-4 space-y-2">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                            Студент көретін көрініс
                          </div>
                          <p className="text-sm text-[#0f1b4d] leading-relaxed">{sc.visualDesc}</p>
                          <div className="text-xs font-bold text-rose-700">
                            Ақау себебі: {sc.problem}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                          <div className="text-sm font-extrabold text-[#0f1b4d]">
                            Дұрыс түзету жолын таңдаңыз:
                          </div>
                          <div className="space-y-2">
                            {sc.options.map((opt, oIdx) => {
                              const selected = ergoPick === oIdx;
                              let cls = 'border-slate-200 bg-white hover:border-blue-300 text-[#0f1b4d]';
                              if (ergoChecked) {
                                if (oIdx === sc.correctIdx) {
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
                                    setErgoPick(oIdx);
                                    setErgoChecked(false);
                                  }}
                                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                              type="button"
                              disabled={ergoPick === null}
                              onClick={() => {
                                if (ergoPick === null) return;
                                const isOk = ergoPick === sc.correctIdx;
                                setErgoChecked(true);
                                if (isOk) {
                                  onAward(28, `net_fault_${sc.id}`, 15);
                                }
                                onSubmitWork?.({
                                  lessonIndex: 28,
                                  workKey: `net_fault_${sc.id}`,
                                  workType: 'case',
                                  workTitle: `10.2 · Желі ақау сценарийі (${sc.title})`,
                                  summaryAnswer: sc.options[ergoPick] ?? '',
                                  items: [
                                    {
                                      q: sc.title,
                                      a: sc.options[ergoPick] ?? '',
                                      c: sc.options[sc.correctIdx] ?? '',
                                      ok: isOk,
                                      xp: isOk ? 15 : 0,
                                    },
                                  ],
                                  score: isOk ? 100 : 0,
                                  earnedXp: isOk ? 15 : 0,
                                });
                              }}
                              className="tk-btn tk-btn-primary text-xs"
                            >
                              Түзетуді қолдану (+15 XP)
                            </button>
                            {scDone && (
                              <span className="text-xs font-extrabold text-emerald-700">
                                ✔ Түзетілді
                              </span>
                            )}
                          </div>

                          {ergoChecked && (
                            <div className={`tk-feedback !mt-2 text-xs sm:text-sm ${scRight ? 'good' : 'bad'}`}>
                              {scRight ? sc.fixSummary : `Қате шешім. ${sc.fixSummary}`}
                            </div>
                          )}
                        </div>
                      </div>
                    }
                  />
                );
              })()
            ) : safeIndex === 4 ? (
              (() => {
                const sc = LESSON23_FAULT_SCENARIOS[ergoScenarioIdx] || LESSON23_FAULT_SCENARIOS[0];
                const scRight = ergoChecked && ergoPick === sc.correctIdx;
                const scDone = !!progress.ans[`4:egov_fault_${sc.id}`];
                return (
                  <TwoZoneWorkspace
                    lessonIndex={safeIndex}
                    sectionKey="schemes"
                    onNavigate={onNavigate}
                    panelTitle="eGov.kz ақау симуляциясы · 4 сценарий"
                    subsectionLabel="3. Диагностикалық сценарийлер («Ақау симуляциясы»)"
                    extraControls={
                      <div className="space-y-2">
                        <div className="text-xs font-extrabold text-[#0f1b4d]">
                          Сценарийді таңдаңыз:
                        </div>
                        {LESSON23_FAULT_SCENARIOS.map((item, idx) => {
                          const done = !!progress.ans[`4:egov_fault_${item.id}`];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setErgoScenarioIdx(idx);
                                setErgoPick(null);
                                setErgoChecked(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                ergoScenarioIdx === idx
                                  ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                              }`}
                            >
                              <span>{item.title}</span>
                              {done && <span className="text-emerald-700 font-extrabold">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    }
                    stage={
                      <div className="space-y-4">
                        <div>
                          <div className="text-xs font-bold text-[#526291] mb-1">
                            Имитациялық ақаулар · Сабақ 2.3
                          </div>
                          <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                            {sc.title}
                          </h2>
                        </div>

                        <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-4 space-y-2">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                            Студент көретін көрініс
                          </div>
                          <p className="text-sm text-[#0f1b4d] leading-relaxed">{sc.visualDesc}</p>
                          <div className="text-xs font-bold text-rose-700">
                            Ақау себебі: {sc.problem}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                          <div className="text-sm font-extrabold text-[#0f1b4d]">
                            Дұрыс түзету жолын таңдаңыз:
                          </div>
                          <div className="space-y-2">
                            {sc.options.map((opt, oIdx) => {
                              const selected = ergoPick === oIdx;
                              let cls = 'border-slate-200 bg-white hover:border-blue-300 text-[#0f1b4d]';
                              if (ergoChecked) {
                                if (oIdx === sc.correctIdx) {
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
                                    setErgoPick(oIdx);
                                    setErgoChecked(false);
                                  }}
                                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                              type="button"
                              disabled={ergoPick === null}
                              onClick={() => {
                                if (ergoPick === null) return;
                                const isOk = ergoPick === sc.correctIdx;
                                setErgoChecked(true);
                                if (isOk) {
                                  onAward(4, `egov_fault_${sc.id}`, 15);
                                }
                                onSubmitWork?.({
                                  lessonIndex: 4,
                                  workKey: `egov_fault_${sc.id}`,
                                  workType: 'case',
                                  workTitle: `2.3 · eGov.kz ақау сценарийі (${sc.title})`,
                                  summaryAnswer: sc.options[ergoPick] ?? '',
                                  items: [
                                    {
                                      q: sc.title,
                                      a: sc.options[ergoPick] ?? '',
                                      c: sc.options[sc.correctIdx] ?? '',
                                      ok: isOk,
                                      xp: isOk ? 15 : 0,
                                    },
                                  ],
                                  score: isOk ? 100 : 0,
                                  earnedXp: isOk ? 15 : 0,
                                });
                              }}
                              className="tk-btn tk-btn-primary text-xs"
                            >
                              Түзетуді қолдану (+15 XP)
                            </button>
                            {scDone && (
                              <span className="text-xs font-extrabold text-emerald-700">
                                ✔ Түзетілді
                              </span>
                            )}
                          </div>

                          {ergoChecked && (
                            <div className={`tk-feedback !mt-2 text-xs sm:text-sm ${scRight ? 'good' : 'bad'}`}>
                              {scRight ? sc.fixSummary : `Қате шешім. ${sc.fixSummary}`}
                            </div>
                          )}
                        </div>
                      </div>
                    }
                  />
                );
              })()
            ) : safeIndex === 7 ? (
              (() => {
                const sc = LESSON33_FAULT_SCENARIOS[ergoScenarioIdx] || LESSON33_FAULT_SCENARIOS[0];
                const scRight = ergoChecked && ergoPick === sc.correctIdx;
                const scDone = !!progress.ans[`7:gs_fault_${sc.id}`];
                return (
                  <TwoZoneWorkspace
                    lessonIndex={safeIndex}
                    sectionKey="schemes"
                    onNavigate={onNavigate}
                    panelTitle="Google Кесте ақау симуляциясы · 4 сценарий"
                    subsectionLabel="3. Диагностикалық сценарийлер («Ақау симуляциясы»)"
                    extraControls={
                      <div className="space-y-2">
                        <div className="text-xs font-extrabold text-[#0f1b4d]">
                          Сценарийді таңдаңыз:
                        </div>
                        {LESSON33_FAULT_SCENARIOS.map((item, idx) => {
                          const done = !!progress.ans[`7:gs_fault_${item.id}`];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setErgoScenarioIdx(idx);
                                setErgoPick(null);
                                setErgoChecked(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                ergoScenarioIdx === idx
                                  ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                              }`}
                            >
                              <span>{item.title}</span>
                              {done && <span className="text-emerald-700 font-extrabold">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    }
                    stage={
                      <div className="space-y-4">
                        <div>
                          <div className="text-xs font-bold text-[#526291] mb-1">
                            Имитациялық ақаулар · Сабақ 3.3
                          </div>
                          <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                            {sc.title}
                          </h2>
                        </div>

                        <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-4 space-y-2">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                            Студент көретін көрініс
                          </div>
                          <p className="text-sm text-[#0f1b4d] leading-relaxed">{sc.visualDesc}</p>
                          <div className="text-xs font-bold text-rose-700">
                            Ақау себебі: {sc.problem}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                          <div className="text-sm font-extrabold text-[#0f1b4d]">
                            Дұрыс түзету жолын таңдаңыз:
                          </div>
                          <div className="space-y-2">
                            {sc.options.map((opt, oIdx) => {
                              const selected = ergoPick === oIdx;
                              let cls = 'border-slate-200 bg-white hover:border-blue-300 text-[#0f1b4d]';
                              if (ergoChecked) {
                                if (oIdx === sc.correctIdx) {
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
                                    setErgoPick(oIdx);
                                    setErgoChecked(false);
                                  }}
                                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                              type="button"
                              disabled={ergoPick === null}
                              onClick={() => {
                                if (ergoPick === null) return;
                                const isOk = ergoPick === sc.correctIdx;
                                setErgoChecked(true);
                                if (isOk) {
                                  onAward(7, `gs_fault_${sc.id}`, 15);
                                }
                                onSubmitWork?.({
                                  lessonIndex: 7,
                                  workKey: `gs_fault_${sc.id}`,
                                  workType: 'case',
                                  workTitle: `3.3 · Google Кесте ақау сценарийі (${sc.title})`,
                                  summaryAnswer: sc.options[ergoPick] ?? '',
                                  items: [
                                    {
                                      q: sc.title,
                                      a: sc.options[ergoPick] ?? '',
                                      c: sc.options[sc.correctIdx] ?? '',
                                      ok: isOk,
                                      xp: isOk ? 15 : 0,
                                    },
                                  ],
                                  score: isOk ? 100 : 0,
                                  earnedXp: isOk ? 15 : 0,
                                });
                              }}
                              className="tk-btn tk-btn-primary text-xs"
                            >
                              Түзетуді қолдану (+15 XP)
                            </button>
                            {scDone && (
                              <span className="text-xs font-extrabold text-emerald-700">
                                ✔ Түзетілді
                              </span>
                            )}
                          </div>

                          {ergoChecked && (
                            <div className={`tk-feedback !mt-2 text-xs sm:text-sm ${scRight ? 'good' : 'bad'}`}>
                              {scRight ? sc.fixSummary : `Қате шешім. ${sc.fixSummary}`}
                            </div>
                          )}
                        </div>
                      </div>
                    }
                  />
                );
              })()
            ) : safeIndex === 8 ? (
              (() => {
                const sc = LESSON34_FAULT_SCENARIOS[ergoScenarioIdx] || LESSON34_FAULT_SCENARIOS[0];
                const scRight = ergoChecked && ergoPick === sc.correctIdx;
                const scDone = !!progress.ans[`8:sl_fault_${sc.id}`];
                return (
                  <TwoZoneWorkspace
                    lessonIndex={safeIndex}
                    sectionKey="schemes"
                    onNavigate={onNavigate}
                    panelTitle="Google Презентация ақау симуляциясы · 4 сценарий"
                    subsectionLabel="3. Диагностикалық сценарийлер («Ақау симуляциясы»)"
                    extraControls={
                      <div className="space-y-2">
                        <div className="text-xs font-extrabold text-[#0f1b4d]">
                          Сценарийді таңдаңыз:
                        </div>
                        {LESSON34_FAULT_SCENARIOS.map((item, idx) => {
                          const done = !!progress.ans[`8:sl_fault_${item.id}`];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setErgoScenarioIdx(idx);
                                setErgoPick(null);
                                setErgoChecked(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                ergoScenarioIdx === idx
                                  ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                              }`}
                            >
                              <span>{item.title}</span>
                              {done && <span className="text-emerald-700 font-extrabold">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    }
                    stage={
                      <div className="space-y-4">
                        <div>
                          <div className="text-xs font-bold text-[#526291] mb-1">
                            Имитациялық ақаулар · Сабақ 3.4
                          </div>
                          <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                            {sc.title}
                          </h2>
                        </div>

                        <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-4 space-y-2">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                            Студент көретін көрініс
                          </div>
                          <p className="text-sm text-[#0f1b4d] leading-relaxed">{sc.visualDesc}</p>
                          <div className="text-xs font-bold text-rose-700">
                            Ақау себебі: {sc.problem}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                          <div className="text-sm font-extrabold text-[#0f1b4d]">
                            Дұрыс түзету жолын таңдаңыз:
                          </div>
                          <div className="space-y-2">
                            {sc.options.map((opt, oIdx) => {
                              const selected = ergoPick === oIdx;
                              let cls = 'border-slate-200 bg-white hover:border-blue-300 text-[#0f1b4d]';
                              if (ergoChecked) {
                                if (oIdx === sc.correctIdx) {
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
                                    setErgoPick(oIdx);
                                    setErgoChecked(false);
                                  }}
                                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                              type="button"
                              disabled={ergoPick === null}
                              onClick={() => {
                                if (ergoPick === null) return;
                                const isOk = ergoPick === sc.correctIdx;
                                setErgoChecked(true);
                                if (isOk) {
                                  onAward(8, `sl_fault_${sc.id}`, 15);
                                }
                                onSubmitWork?.({
                                  lessonIndex: 8,
                                  workKey: `sl_fault_${sc.id}`,
                                  workType: 'case',
                                  workTitle: `3.4 · Google Презентация ақау сценарийі (${sc.title})`,
                                  summaryAnswer: sc.options[ergoPick] ?? '',
                                  items: [
                                    {
                                      q: sc.title,
                                      a: sc.options[ergoPick] ?? '',
                                      c: sc.options[sc.correctIdx] ?? '',
                                      ok: isOk,
                                      xp: isOk ? 15 : 0,
                                    },
                                  ],
                                  score: isOk ? 100 : 0,
                                  earnedXp: isOk ? 15 : 0,
                                });
                              }}
                              className="tk-btn tk-btn-primary text-xs"
                            >
                              Түзетуді қолдану (+15 XP)
                            </button>
                            {scDone && (
                              <span className="text-xs font-extrabold text-emerald-700">
                                ✔ Түзетілді
                              </span>
                            )}
                          </div>

                          {ergoChecked && (
                            <div className={`tk-feedback !mt-2 text-xs sm:text-sm ${scRight ? 'good' : 'bad'}`}>
                              {scRight ? sc.fixSummary : `Қате шешім. ${sc.fixSummary}`}
                            </div>
                          )}
                        </div>
                      </div>
                    }
                  />
                );
              })()
            ) : safeIndex === 9 ? (
              (() => {
                const sc = LESSON41_FAULT_SCENARIOS[ergoScenarioIdx] || LESSON41_FAULT_SCENARIOS[0];
                const scRight = ergoChecked && ergoPick === sc.correctIdx;
                const scDone = !!progress.ans[`9:vid_fault_${sc.id}`];
                return (
                  <TwoZoneWorkspace
                    lessonIndex={safeIndex}
                    sectionKey="schemes"
                    onNavigate={onNavigate}
                    panelTitle="Бейнемонтаж ақау симуляциясы · 4 сценарий"
                    subsectionLabel="3. Диагностикалық сценарийлер («Ақау симуляциясы»)"
                    extraControls={
                      <div className="space-y-2">
                        <div className="text-xs font-extrabold text-[#0f1b4d]">
                          Сценарийді таңдаңыз:
                        </div>
                        {LESSON41_FAULT_SCENARIOS.map((item, idx) => {
                          const done = !!progress.ans[`9:vid_fault_${item.id}`];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setErgoScenarioIdx(idx);
                                setErgoPick(null);
                                setErgoChecked(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                ergoScenarioIdx === idx
                                  ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                              }`}
                            >
                              <span>{item.title}</span>
                              {done && <span className="text-emerald-700 font-extrabold">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    }
                    stage={
                      <div className="space-y-4">
                        <div>
                          <div className="text-xs font-bold text-[#526291] mb-1">
                            Имитациялық ақаулар · Сабақ 4.1
                          </div>
                          <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                            {sc.title}
                          </h2>
                        </div>

                        <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-4 space-y-2">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                            Студент көретін көрініс
                          </div>
                          <p className="text-sm text-[#0f1b4d] leading-relaxed">{sc.visualDesc}</p>
                          <div className="text-xs font-bold text-rose-700">
                            Ақау себебі: {sc.problem}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                          <div className="text-sm font-extrabold text-[#0f1b4d]">
                            Дұрыс түзету жолын таңдаңыз:
                          </div>
                          <div className="space-y-2">
                            {sc.options.map((opt, oIdx) => {
                              const selected = ergoPick === oIdx;
                              let cls = 'border-slate-200 bg-white hover:border-blue-300 text-[#0f1b4d]';
                              if (ergoChecked) {
                                if (oIdx === sc.correctIdx) {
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
                                    setErgoPick(oIdx);
                                    setErgoChecked(false);
                                  }}
                                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                              type="button"
                              disabled={ergoPick === null}
                              onClick={() => {
                                if (ergoPick === null) return;
                                const isOk = ergoPick === sc.correctIdx;
                                setErgoChecked(true);
                                if (isOk) {
                                  onAward(9, `vid_fault_${sc.id}`, 15);
                                }
                                onSubmitWork?.({
                                  lessonIndex: 9,
                                  workKey: `vid_fault_${sc.id}`,
                                  workType: 'case',
                                  workTitle: `4.1 · Бейнемонтаж ақау сценарийі (${sc.title})`,
                                  summaryAnswer: sc.options[ergoPick] ?? '',
                                  items: [
                                    {
                                      q: sc.title,
                                      a: sc.options[ergoPick] ?? '',
                                      c: sc.options[sc.correctIdx] ?? '',
                                      ok: isOk,
                                      xp: isOk ? 15 : 0,
                                    },
                                  ],
                                  score: isOk ? 100 : 0,
                                  earnedXp: isOk ? 15 : 0,
                                });
                              }}
                              className="tk-btn tk-btn-primary text-xs"
                            >
                              Түзетуді қолдану (+15 XP)
                            </button>
                            {scDone && (
                              <span className="text-xs font-extrabold text-emerald-700">
                                ✔ Түзетілді
                              </span>
                            )}
                          </div>

                          {ergoChecked && (
                            <div className={`tk-feedback !mt-2 text-xs sm:text-sm ${scRight ? 'good' : 'bad'}`}>
                              {scRight ? sc.fixSummary : `Қате шешім. ${sc.fixSummary}`}
                            </div>
                          )}
                        </div>
                      </div>
                    }
                  />
                );
              })()
            ) : safeIndex === 11 ? (
              (() => {
                const sc = LESSON51_FAULT_SCENARIOS[ergoScenarioIdx] || LESSON51_FAULT_SCENARIOS[0];
                const scRight = ergoChecked && ergoPick === sc.correctIdx;
                const scDone = !!progress.ans[`11:vr_fault_${sc.id}`];
                return (
                  <TwoZoneWorkspace
                    lessonIndex={safeIndex}
                    sectionKey="schemes"
                    onNavigate={onNavigate}
                    panelTitle="VR/AR ақау симуляциясы · 4 сценарий"
                    subsectionLabel="3. Диагностикалық сценарийлер («Ақау симуляциясы»)"
                    extraControls={
                      <div className="space-y-2">
                        <div className="text-xs font-extrabold text-[#0f1b4d]">
                          Сценарийді таңдаңыз:
                        </div>
                        {LESSON51_FAULT_SCENARIOS.map((item, idx) => {
                          const done = !!progress.ans[`11:vr_fault_${item.id}`];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setErgoScenarioIdx(idx);
                                setErgoPick(null);
                                setErgoChecked(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                ergoScenarioIdx === idx
                                  ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                              }`}
                            >
                              <span>{item.title}</span>
                              {done && <span className="text-emerald-700 font-extrabold">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    }
                    stage={
                      <div className="space-y-4">
                        <div>
                          <div className="text-xs font-bold text-[#526291] mb-1">
                            Имитациялық ақаулар · Сабақ 5.1
                          </div>
                          <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                            {sc.title}
                          </h2>
                        </div>

                        <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-4 space-y-2">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                            Студент көретін көрініс
                          </div>
                          <p className="text-sm text-[#0f1b4d] leading-relaxed">{sc.visualDesc}</p>
                          <div className="text-xs font-bold text-rose-700">
                            Ақау себебі: {sc.problem}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                          <div className="text-sm font-extrabold text-[#0f1b4d]">
                            Дұрыс түзету жолын таңдаңыз:
                          </div>
                          <div className="space-y-2">
                            {sc.options.map((opt, oIdx) => {
                              const selected = ergoPick === oIdx;
                              let cls = 'border-slate-200 bg-white hover:border-blue-300 text-[#0f1b4d]';
                              if (ergoChecked) {
                                if (oIdx === sc.correctIdx) {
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
                                    setErgoPick(oIdx);
                                    setErgoChecked(false);
                                  }}
                                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                              type="button"
                              disabled={ergoPick === null}
                              onClick={() => {
                                if (ergoPick === null) return;
                                const isOk = ergoPick === sc.correctIdx;
                                setErgoChecked(true);
                                if (isOk) {
                                  onAward(11, `vr_fault_${sc.id}`, 15);
                                }
                                onSubmitWork?.({
                                  lessonIndex: 11,
                                  workKey: `vr_fault_${sc.id}`,
                                  workType: 'case',
                                  workTitle: `5.1 · VR/AR ақау сценарийі (${sc.title})`,
                                  summaryAnswer: sc.options[ergoPick] ?? '',
                                  items: [
                                    {
                                      q: sc.title,
                                      a: sc.options[ergoPick] ?? '',
                                      c: sc.options[sc.correctIdx] ?? '',
                                      ok: isOk,
                                      xp: isOk ? 15 : 0,
                                    },
                                  ],
                                  score: isOk ? 100 : 0,
                                  earnedXp: isOk ? 15 : 0,
                                });
                              }}
                              className="tk-btn tk-btn-primary text-xs"
                            >
                              Түзетуді қолдану (+15 XP)
                            </button>
                            {scDone && (
                              <span className="text-xs font-extrabold text-emerald-700">
                                ✔ Түзетілді
                              </span>
                            )}
                          </div>

                          {ergoChecked && (
                            <div className={`tk-feedback !mt-2 text-xs sm:text-sm ${scRight ? 'good' : 'bad'}`}>
                              {scRight ? sc.fixSummary : `Қате шешім. ${sc.fixSummary}`}
                            </div>
                          )}
                        </div>
                      </div>
                    }
                  />
                );
              })()
            ) : safeIndex === 13 ? (
              (() => {
                const sc = LESSON53_FAULT_SCENARIOS[ergoScenarioIdx] || LESSON53_FAULT_SCENARIOS[0];
                const scRight = ergoChecked && ergoPick === sc.correctIdx;
                const scDone = !!progress.ans[`13:imm_fault_${sc.id}`];
                return (
                  <TwoZoneWorkspace
                    lessonIndex={safeIndex}
                    sectionKey="schemes"
                    onNavigate={onNavigate}
                    panelTitle="VR/AR ақау симуляциясы · 4 сценарий"
                    subsectionLabel="3. Диагностикалық сценарийлер («Ақау симуляциясы»)"
                    extraControls={
                      <div className="space-y-2">
                        <div className="text-xs font-extrabold text-[#0f1b4d]">
                          Сценарийді таңдаңыз:
                        </div>
                        {LESSON53_FAULT_SCENARIOS.map((item, idx) => {
                          const done = !!progress.ans[`13:imm_fault_${item.id}`];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setErgoScenarioIdx(idx);
                                setErgoPick(null);
                                setErgoChecked(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                ergoScenarioIdx === idx
                                  ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                              }`}
                            >
                              <span>{item.title}</span>
                              {done && <span className="text-emerald-700 font-extrabold">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    }
                    stage={
                      <div className="space-y-4">
                        <div>
                          <div className="text-xs font-bold text-[#526291] mb-1">
                            Имитациялық ақаулар · Сабақ 5.3
                          </div>
                          <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                            {sc.title}
                          </h2>
                        </div>

                        <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-4 space-y-2">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                            Студент көретін көрініс
                          </div>
                          <p className="text-sm text-[#0f1b4d] leading-relaxed">{sc.visualDesc}</p>
                          <div className="text-xs font-bold text-rose-700">
                            Ақау себебі: {sc.problem}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                          <div className="text-sm font-extrabold text-[#0f1b4d]">
                            Дұрыс түзету жолын таңдаңыз:
                          </div>
                          <div className="space-y-2">
                            {sc.options.map((opt, oIdx) => {
                              const selected = ergoPick === oIdx;
                              let cls = 'border-slate-200 bg-white hover:border-blue-300 text-[#0f1b4d]';
                              if (ergoChecked) {
                                if (oIdx === sc.correctIdx) {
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
                                    setErgoPick(oIdx);
                                    setErgoChecked(false);
                                  }}
                                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                              type="button"
                              disabled={ergoPick === null}
                              onClick={() => {
                                if (ergoPick === null) return;
                                const isOk = ergoPick === sc.correctIdx;
                                setErgoChecked(true);
                                if (isOk) {
                                  onAward(13, `imm_fault_${sc.id}`, 15);
                                }
                                onSubmitWork?.({
                                  lessonIndex: 13,
                                  workKey: `imm_fault_${sc.id}`,
                                  workType: 'case',
                                  workTitle: `5.3 · VR/AR ақау сценарийі (${sc.title})`,
                                  summaryAnswer: sc.options[ergoPick] ?? '',
                                  items: [
                                    {
                                      q: sc.title,
                                      a: sc.options[ergoPick] ?? '',
                                      c: sc.options[sc.correctIdx] ?? '',
                                      ok: isOk,
                                      xp: isOk ? 15 : 0,
                                    },
                                  ],
                                  score: isOk ? 100 : 0,
                                  earnedXp: isOk ? 15 : 0,
                                });
                              }}
                              className="tk-btn tk-btn-primary text-xs"
                            >
                              Түзетуді қолдану (+15 XP)
                            </button>
                            {scDone && (
                              <span className="text-xs font-extrabold text-emerald-700">
                                ✔ Түзетілді
                              </span>
                            )}
                          </div>

                          {ergoChecked && (
                            <div className={`tk-feedback !mt-2 text-xs sm:text-sm ${scRight ? 'good' : 'bad'}`}>
                              {scRight ? sc.fixSummary : `Қате шешім. ${sc.fixSummary}`}
                            </div>
                          )}
                        </div>
                      </div>
                    }
                  />
                );
              })()
            ) : safeIndex === 14 ? (
              (() => {
                const sc = LESSON61_FAULT_SCENARIOS[ergoScenarioIdx] || LESSON61_FAULT_SCENARIOS[0];
                const scRight = ergoChecked && ergoPick === sc.correctIdx;
                const scDone = !!progress.ans[`14:des_fault_${sc.id}`];
                return (
                  <TwoZoneWorkspace
                    lessonIndex={safeIndex}
                    sectionKey="schemes"
                    onNavigate={onNavigate}
                    panelTitle="Веб-дизайн ақау симуляциясы · 4 сценарий"
                    subsectionLabel="3. Диагностикалық сценарийлер («Ақау симуляциясы»)"
                    extraControls={
                      <div className="space-y-2">
                        <div className="text-xs font-extrabold text-[#0f1b4d]">
                          Сценарийді таңдаңыз:
                        </div>
                        {LESSON61_FAULT_SCENARIOS.map((item, idx) => {
                          const done = !!progress.ans[`14:des_fault_${item.id}`];
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setErgoScenarioIdx(idx);
                                setErgoPick(null);
                                setErgoChecked(false);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                ergoScenarioIdx === idx
                                  ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                              }`}
                            >
                              <span>{item.title}</span>
                              {done && <span className="text-emerald-700 font-extrabold">✓</span>}
                            </button>
                          );
                        })}
                      </div>
                    }
                    stage={
                      <div className="space-y-4">
                        <div>
                          <div className="text-xs font-bold text-[#526291] mb-1">
                            Имитациялық ақаулар · Сабақ 6.1
                          </div>
                          <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                            {sc.title}
                          </h2>
                        </div>

                        <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-4 space-y-2">
                          <div className="text-xs font-extrabold uppercase tracking-wider text-rose-800">
                            Студент көретін көрініс
                          </div>
                          <p className="text-sm text-[#0f1b4d] leading-relaxed">{sc.visualDesc}</p>
                          <div className="text-xs font-bold text-rose-700">
                            Ақау себебі: {sc.problem}
                          </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                          <div className="text-sm font-extrabold text-[#0f1b4d]">
                            Дұрыс түзету жолын таңдаңыз:
                          </div>
                          <div className="space-y-2">
                            {sc.options.map((opt, oIdx) => {
                              const selected = ergoPick === oIdx;
                              let cls = 'border-slate-200 bg-white hover:border-blue-300 text-[#0f1b4d]';
                              if (ergoChecked) {
                                if (oIdx === sc.correctIdx) {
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
                                    setErgoPick(oIdx);
                                    setErgoChecked(false);
                                  }}
                                  className={`w-full text-left px-4 py-3 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${cls}`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                              type="button"
                              disabled={ergoPick === null}
                              onClick={() => {
                                if (ergoPick === null) return;
                                const isOk = ergoPick === sc.correctIdx;
                                setErgoChecked(true);
                                if (isOk) {
                                  onAward(14, `des_fault_${sc.id}`, 15);
                                }
                                onSubmitWork?.({
                                  lessonIndex: 14,
                                  workKey: `des_fault_${sc.id}`,
                                  workType: 'case',
                                  workTitle: `6.1 · Веб-дизайн ақау сценарийі (${sc.title})`,
                                  summaryAnswer: sc.options[ergoPick] ?? '',
                                  items: [
                                    {
                                      q: sc.title,
                                      a: sc.options[ergoPick] ?? '',
                                      c: sc.options[sc.correctIdx] ?? '',
                                      ok: isOk,
                                      xp: isOk ? 15 : 0,
                                    },
                                  ],
                                  score: isOk ? 100 : 0,
                                  earnedXp: isOk ? 15 : 0,
                                });
                              }}
                              className="tk-btn tk-btn-primary text-xs"
                            >
                              Түзетуді қолдану (+15 XP)
                            </button>
                            {scDone && (
                              <span className="text-xs font-extrabold text-emerald-700">
                                ✔ Түзетілді
                              </span>
                            )}
                          </div>

                          {ergoChecked && (
                            <div className={`tk-feedback !mt-2 text-xs sm:text-sm ${scRight ? 'good' : 'bad'}`}>
                              {scRight ? sc.fixSummary : `Қате шешім. ${sc.fixSummary}`}
                            </div>
                          )}
                        </div>
                      </div>
                    }
                  />
                );
              })()
            ) : (
            <TwoZoneWorkspace
              lessonIndex={safeIndex}
              sectionKey="schemes"
              onNavigate={onNavigate}
              panelTitle="Оператордың басқару тақтасы"
              subsectionLabel="3. Виртуалды сенсорлар, басқару тақталары және имитациялық ақаулар құралдары"
              extraControls={
                <div className="space-y-3.5">
                  <div>
                    <div className="flex justify-between text-xs font-bold text-[#0f1b4d] mb-1">
                      <span>Жүйе жүктемесі</span>
                      <span className="tabular-nums text-blue-700">{loadPct}%</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={loadPct}
                      onChange={(e) => setLoadPct(Number(e.target.value))}
                      className="w-full accent-blue-600"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-bold text-[#0f1b4d] mb-1">
                      <span>Салқындату / Баптау қарқыны</span>
                      <span className="tabular-nums text-blue-700">{coolerPct}%</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={coolerPct}
                      onChange={(e) => setCoolerPct(Number(e.target.value))}
                      className="w-full accent-cyan-600"
                    />
                  </div>

                  <div className="pt-2 border-t border-blue-200/70 space-y-2">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#526291]">
                      Ақауға реакцияны таңдаңыз:
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <button
                        type="button"
                        onClick={() => checkSensorAction('continue')}
                        className="w-full tk-btn !text-xs"
                      >
                        Жұмысты жалғастыру
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCoolerPct(100);
                          setLoadPct(30);
                          checkSensorAction('cool');
                        }}
                        className="w-full tk-btn !text-xs"
                      >
                        Салқындатуды күшейту (100%)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLoadPct(20);
                          checkSensorAction('reduce');
                        }}
                        className="w-full tk-btn !text-xs"
                      >
                        Трафик / жүктемені түсіру
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEstopActive(true);
                          checkSensorAction('estop');
                        }}
                        className="w-full px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer"
                      >
                        Апаттық тоқтату (STOP)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEstopActive(false);
                          setFault('none');
                          setLoadPct(45);
                          setCoolerPct(70);
                          setPanelFeedback(null);
                        }}
                        className="w-full tk-btn !text-xs"
                      >
                        Қалпына келтіру
                      </button>
                    </div>
                    {panelFeedback && (
                      <div className={`tk-feedback !mt-2 !text-xs ${panelFeedback.ok ? 'good' : 'bad'}`}>
                        {panelFeedback.msg}
                      </div>
                    )}
                  </div>
                </div>
              }
              stage={
                <div className="space-y-5">
                  <div>
                    <div className="text-xs font-bold text-[#526291] mb-1">
                      Басқару тақтасы · Имитациялық ақаулар
                    </div>
                    <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0f1b4d] leading-tight">
                      Виртуалды сенсорлар, басқару тақталары және имитациялық ақаулар құралдары
                    </h2>
                  </div>

                  {/* Fault Injection Selector */}
                  <div className="rounded-2xl border border-blue-100 bg-sky-50/75 p-4 space-y-2.5">
                    <div className="block text-sm font-extrabold text-[#0f1b4d]">
                      Имитациялық ақау сценарийін таңдаңыз
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {FAULT_SCENARIOS.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => {
                            setFault(f.id);
                            setEstopActive(false);
                            setPanelFeedback(null);
                          }}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            fault === f.id
                              ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                              : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 4 Virtual Sensor Gauges */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div
                      className={`rounded-2xl border p-4 ${
                        sensorTemp >= 80
                          ? 'border-rose-300 bg-rose-50/80'
                          : 'border-blue-100 bg-white'
                      }`}
                    >
                      <div className="text-xs font-bold text-[#526291]">Температура сенсоры</div>
                      <div
                        className={`text-2xl font-extrabold tabular-nums mt-1 ${
                          sensorTemp >= 80 ? 'text-rose-700' : 'text-blue-700'
                        }`}
                      >
                        {sensorTemp} °C
                      </div>
                      <div className="text-[11px] font-bold mt-1 text-slate-600">
                        Шекті мән: ≤ 80 °C
                      </div>
                    </div>

                    <div
                      className={`rounded-2xl border p-4 ${
                        sensorVolt > 0 && sensorVolt < 190
                          ? 'border-rose-300 bg-rose-50/80'
                          : 'border-blue-100 bg-white'
                      }`}
                    >
                      <div className="text-xs font-bold text-[#526291]">Кернеу сенсоры</div>
                      <div
                        className={`text-2xl font-extrabold tabular-nums mt-1 ${
                          sensorVolt > 0 && sensorVolt < 190 ? 'text-rose-700' : 'text-blue-700'
                        }`}
                      >
                        {sensorVolt} В
                      </div>
                      <div className="text-[11px] font-bold mt-1 text-slate-600">
                        Қалыпты: 205–235 В
                      </div>
                    </div>

                    <div
                      className={`rounded-2xl border p-4 ${
                        fault === 'hydraulic_leak' && !estopActive
                          ? 'border-rose-300 bg-rose-50/80'
                          : 'border-blue-100 bg-white'
                      }`}
                    >
                      <div className="text-xs font-bold text-[#526291]">Қысым сенсоры</div>
                      <div
                        className={`text-2xl font-extrabold tabular-nums mt-1 ${
                          fault === 'hydraulic_leak' && !estopActive ? 'text-rose-700' : 'text-blue-700'
                        }`}
                      >
                        {sensorPressure} МПа
                      </div>
                      <div className="text-[11px] font-bold mt-1 text-slate-600">
                        Жұмыстық: 4.0–25.0 МПа
                      </div>
                    </div>

                    <div
                      className={`rounded-2xl border p-4 ${
                        sensorLatency > 150
                          ? 'border-rose-300 bg-rose-50/80'
                          : 'border-blue-100 bg-white'
                      }`}
                    >
                      <div className="text-xs font-bold text-[#526291]">Шина кідірісі</div>
                      <div
                        className={`text-2xl font-extrabold tabular-nums mt-1 ${
                          sensorLatency > 150 ? 'text-rose-700' : 'text-blue-700'
                        }`}
                      >
                        {sensorLatency} мс
                      </div>
                      <div className="text-[11px] font-bold mt-1 text-slate-600">
                        Қалыпты: &lt; 60 мс
                      </div>
                    </div>
                  </div>
                </div>
              }
            />
            )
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
              onClick={() => onNavigate(`#/library/${safeIndex}`)}
            >
              Электрондық кітапханаға өту →
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
