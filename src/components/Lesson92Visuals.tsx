import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  CheckCircle2,
  Filter,
  Megaphone,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react';
import type { HotspotSpec } from '../data/lesson11Content';
import { LESSON92_HOTSPOTS } from '../data/lesson92Content';
import type { WorkAnswerItem } from '../types/curriculum';

const STAGE_META = [
  {
    key: 'preseed',
    name: '1. Pre-Seed',
    kz: 'Енгізу кезеңі',
    color: '#64748b',
    desc: 'Идеяларды және оларды жүзеге асыру әдістерін іздеу, нарықты талдау.',
  },
  {
    key: 'startup',
    name: '2. Startup Stage',
    kz: 'Іске қосу',
    color: '#2563eb',
    desc: 'Инвестордың қатысуымен аналогтарынан артық өнімді нарыққа шығару.',
  },
  {
    key: 'growth',
    name: '3. Growth Stage',
    kz: 'Өсуі',
    color: '#7c3aed',
    desc: 'Нарықтағы сұранысты арттыру, бета-тесттен кейін тұтынушылар жинау.',
  },
  {
    key: 'expansion',
    name: '4. Expansion Stage',
    kz: 'Кеңейту',
    color: '#d97706',
    desc: 'Бизнес-жоспар мақсаттарына жету және жаңа нарықтарды игеру.',
  },
  {
    key: 'exit',
    name: '5. Exit Stage',
    kz: 'Шығу',
    color: '#059669',
    desc: 'Компания даму шыңына жетіп, инвесторлар үлестерін ірі компанияларға сатады.',
  },
];

/* ============================================================================
   1. THREE.JS WHITE-STUDIO SOLID 3D STARTUP 5-STAGE STAIRCASE
   ============================================================================ */
function StartupStaircaseViewport({ activeStage }: { activeStage: number }) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeStageRef = useRef(activeStage);
  const pillarRefs = useRef<THREE.Mesh[]>([]);
  const beaconRefs = useRef<THREE.Mesh[]>([]);

  useEffect(() => {
    activeStageRef.current = activeStage;
    pillarRefs.current.forEach((mesh, idx) => {
      if (mesh.material instanceof THREE.MeshStandardMaterial) {
        mesh.material.color.set(idx === activeStage ? STAGE_META[idx].color : '#cbd5e1');
        mesh.material.roughness = idx === activeStage ? 0.3 : 0.65;
      }
    });
    beaconRefs.current.forEach((mesh, idx) => {
      if (mesh.material instanceof THREE.MeshStandardMaterial) {
        mesh.material.color.set(STAGE_META[idx].color);
        mesh.material.emissive.set(idx === activeStage ? STAGE_META[idx].color : '#000000');
        mesh.material.emissiveIntensity = idx === activeStage ? 0.25 : 0;
      }
    });
  }, [activeStage]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 350;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#ffffff');

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(1.6, 4.1, 8.6);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 1.15, 0);
    controls.minDistance = 4.5;
    controls.maxDistance = 13;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    scene.add(new THREE.AmbientLight('#ffffff', 0.92));
    const keyLight = new THREE.DirectionalLight('#ffffff', 1.35);
    keyLight.position.set(6, 9, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#e0f2fe', 0.55);
    fillLight.position.set(-6, 4, 2);
    scene.add(fillLight);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(22, 22),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.95 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(16, 32, '#e2e8f0', '#f1f5f9');
    grid.position.y = 0.01;
    scene.add(grid);

    const pillars: THREE.Mesh[] = [];
    const beacons: THREE.Mesh[] = [];
    const beaconGeos = [
      new THREE.SphereGeometry(0.32, 24, 24),
      new THREE.BoxGeometry(0.56, 0.56, 0.56),
      new THREE.OctahedronGeometry(0.38, 0),
      new THREE.TorusGeometry(0.32, 0.11, 16, 32),
      new THREE.ConeGeometry(0.38, 0.72, 6),
    ];

    STAGE_META.forEach((meta, idx) => {
      const h = 0.8 + idx * 0.68;
      const x = -3.4 + idx * 1.7;
      const z = Math.sin(idx * 0.65) * 0.65;

      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, h, 1.15),
        new THREE.MeshStandardMaterial({
          color: idx === activeStageRef.current ? meta.color : '#cbd5e1',
          roughness: idx === activeStageRef.current ? 0.3 : 0.65,
          metalness: 0.08,
        })
      );
      pillar.position.set(x, h / 2, z);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      scene.add(pillar);
      pillars.push(pillar);

      // Solid top cap trim
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(1.24, 0.12, 1.24),
        new THREE.MeshStandardMaterial({ color: meta.color, roughness: 0.35 })
      );
      cap.position.set(x, h + 0.06, z);
      cap.castShadow = true;
      scene.add(cap);

      // Artifact beacon floating solidly above cap
      const beacon = new THREE.Mesh(
        beaconGeos[idx],
        new THREE.MeshStandardMaterial({
          color: meta.color,
          roughness: 0.32,
          metalness: 0.18,
          emissive: idx === activeStageRef.current ? meta.color : '#000000',
          emissiveIntensity: idx === activeStageRef.current ? 0.25 : 0,
        })
      );
      beacon.position.set(x, h + 0.75, z);
      beacon.castShadow = true;
      scene.add(beacon);
      beacons.push(beacon);

      // Connecting bridge bar to next pillar
      if (idx < STAGE_META.length - 1) {
        const nextH = 0.8 + (idx + 1) * 0.68;
        const nextX = -3.4 + (idx + 1) * 1.7;
        const nextZ = Math.sin((idx + 1) * 0.65) * 0.65;
        const start = new THREE.Vector3(x, h + 0.06, z);
        const end = new THREE.Vector3(nextX, nextH + 0.06, nextZ);
        const dist = start.distanceTo(end);
        const bar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.06, dist, 12),
          new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.45 })
        );
        bar.position.copy(start).lerp(end, 0.5);
        bar.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          end.clone().sub(start).normalize()
        );
        scene.add(bar);
      }
    });

    pillarRefs.current = pillars;
    beaconRefs.current = beacons;

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 350;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      beacons.forEach((b, i) => {
        const baseY = 0.8 + i * 0.68 + 0.75;
        b.position.y = baseY + Math.sin(t * 2 + i * 0.8) * (i === activeStageRef.current ? 0.14 : 0.06);
        b.rotation.y = t * (i === activeStageRef.current ? 1.2 : 0.45);
      });
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="w-full h-[340px] sm:h-[370px] rounded-2xl border border-slate-200 bg-white overflow-hidden" />;
}

export function StartupStages3DScene() {
  const [activeStage, setActiveStage] = useState(0);
  const current = STAGE_META[activeStage];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
            3D-инфографика · Ақ студия
          </div>
          <h3 className="text-lg font-extrabold text-[#0f1b4d]">
            IT-стартаптың 5 даму сатысы (Pre-Seed → Exit Stage)
          </h3>
        </div>
        <span className="px-3 py-1 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-[#0f1b4d]">
          12 іске қосу қадамы
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {STAGE_META.map((s, idx) => (
          <button
            key={s.key}
            type="button"
            onClick={() => setActiveStage(idx)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              activeStage === idx
                ? 'bg-[#0f1b4d] text-white border-[#0f1b4d]'
                : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      <StartupStaircaseViewport activeStage={activeStage} />

      <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3.5 text-sm text-[#0f1b4d]">
        <span className="font-extrabold">{current.name} ({current.kz}): </span>
        {current.desc}
      </div>
    </div>
  );
}

/* ============================================================================
   2. 2D INTERACTIVE CONVERSION FUNNEL: 8 CHANNELS → AUDIENCE → RESULT
   ============================================================================ */
const CHANNELS_92 = [
  { name: 'Веб-сайт', note: 'Витрина, бағасы, пікірлер мен тапсырыс беру нүктесі.' },
  { name: 'SEO', note: 'Google/Yandex іздеу нәтижелерінде (SERPs) рейтингті арттыру.' },
  { name: 'Баннер', note: 'Танымал ресурстарда өнім парақшасына сілтеме беретін сурет.' },
  { name: 'Мәнмәтіндік', note: 'Кілттік сөздер арқылы Арнайы / Кепілдікті / Динамикалық көрсету.' },
  { name: 'Таргет', note: 'Жасы мен қызығушылығына сай әлеуметтік желі жарнамасы.' },
  { name: 'SMO / SMM', note: 'Трафик тарту, контент жылжыту және танымалдықты өсіру.' },
  { name: 'Email', note: 'Жаңа өнімдер, бонустар, акциялар мен конкурстар тарату.' },
  { name: 'Бейнежарнама', note: 'YouTube пен блогерлер арқылы жоғары конверсиялы шолу.' },
];

export function MarketingFunnel2D() {
  const [activeCh, setActiveCh] = useState(0);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
      <div>
        <div className="text-xs font-extrabold uppercase tracking-wider text-violet-700">
          2D-интерактивті конверсия шұңқыры · Ақ фон
        </div>
        <h3 className="text-lg font-extrabold text-[#0f1b4d]">
          Интернетте жылжытудың 8 арнасы және мақсатты аудитория сүзгісі
        </h3>
      </div>

      {/* Layer 1: 8 Channels */}
      <div className="rounded-2xl border border-blue-200 bg-slate-50 p-4 space-y-3">
        <div className="text-xs font-extrabold text-blue-900 flex items-center gap-1.5">
          <Megaphone className="w-4 h-4" /> 1-қабат. Кіріс трафик арналары (8 құрал)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {CHANNELS_92.map((ch, idx) => (
            <button
              key={ch.name}
              type="button"
              onClick={() => setActiveCh(idx)}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                activeCh === idx
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-blue-50'
              }`}
            >
              {idx + 1}. {ch.name}
            </button>
          ))}
        </div>
        <div className="rounded-xl border border-blue-100 bg-white p-3 text-xs sm:text-sm text-[#0f1b4d]">
          <span className="font-extrabold text-blue-800">{CHANNELS_92[activeCh].name}: </span>
          {CHANNELS_92[activeCh].note}
        </div>
      </div>

      {/* Layer 2: Audience Filter */}
      <div className="max-w-xl mx-auto rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-4 text-center space-y-1">
        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-900">
          <Filter className="w-4 h-4" /> 2-қабат. Мақсатты аудитория сүзгісі
        </div>
        <p className="text-xs text-slate-700">
          Жас жобалардың <span className="font-extrabold text-rose-700">21%-ы</span> өз өнімін қолданатын мақсатты аудиторияны таба алмағандықтан сәтсіздікке ұшырайды.
        </p>
      </div>

      {/* Layer 3: Output */}
      <div className="max-w-md mx-auto rounded-2xl border-2 border-emerald-400 bg-emerald-50/80 p-4 text-center space-y-1">
        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
          <TrendingUp className="w-4 h-4" /> 3-қабат. Конверсия және кері байланыс
        </div>
        <p className="text-xs text-slate-700">
          Жүктелу саны • Сатып алу • Жазылушылар • Email-база • Оң пікірлер
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
   3. 2.1 PRACTICAL CHECKLIST: COMMERCIALIZATION PASSPORT
   ============================================================================ */
const CHECKLIST_ITEMS_92 = [
  'Идея 5 критерий бойынша бағаланды (құндылық, аудитория, аналогтар, шығындар, кіріс көздері)',
  'Даму кезеңі мен краудфандингтің 4 түрінің бірі таңдалып, шарттары жазылды',
  'Жарнамалық ұран, қысқа сипаттама және цифрлық арналар (SMM / SEO / таргет) бекітілді',
  'Жеткізу жиілігі, кері байланыс тәсілі және тиімділік метрикалары көрсетілді',
  'Бюджет кестесі ($0, $500 немесе $1000+) және «Жарнама туралы» ҚР Заңына сәйкестік тексерілді',
];

export function CommercializationChecklist92({
  onSave,
}: {
  onSave: (payload: {
    workKey: string;
    title: string;
    summaryAnswer: string;
    items: WorkAnswerItem[];
    score: number;
    earnedXp: number;
  }) => void;
}) {
  const [checked, setChecked] = useState<boolean[]>(CHECKLIST_ITEMS_92.map(() => false));
  const [saved, setSaved] = useState(false);

  const count = checked.filter(Boolean).length;
  const pct = Math.round((count / CHECKLIST_ITEMS_92.length) * 100);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
            Практика 2.1 · Өзін-өзі тексеру чек-парағы
          </div>
          <h3 className="text-lg font-extrabold text-[#0f1b4d]">
            «IT-стартапты коммерцияландыру паспорты» (6 кезеңдік жоспар)
          </h3>
        </div>
        <span className="px-3 py-1 rounded-xl bg-blue-50 border border-blue-200 text-xs font-extrabold text-blue-800">
          Дайындық: {count}/{CHECKLIST_ITEMS_92.length} ({pct}%)
        </span>
      </div>

      <div className="space-y-2">
        {CHECKLIST_ITEMS_92.map((label, idx) => (
          <label
            key={idx}
            className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
              checked[idx]
                ? 'border-emerald-300 bg-emerald-50/70'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <input
              type="checkbox"
              checked={checked[idx]}
              onChange={(e) => {
                const next = [...checked];
                next[idx] = e.target.checked;
                setChecked(next);
                setSaved(false);
              }}
              className="mt-0.5 accent-emerald-600"
            />
            <span className="text-xs sm:text-sm font-semibold text-[#0f1b4d]">{label}</span>
          </label>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => {
            const earnedXp = Math.round((pct / 100) * 30);
            setSaved(true);
            onSave({
              workKey: 'startup_proj_92',
              title: '9.2 · IT-стартапты коммерцияландыру паспорты',
              summaryAnswer: `Орындалған қадамдар: ${count}/${CHECKLIST_ITEMS_92.length} (${pct}%)`,
              items: CHECKLIST_ITEMS_92.map((q, i) => ({
                q,
                a: checked[i] ? 'Орындалды' : 'Орындалмады',
                c: 'Орындалды',
                ok: checked[i],
                xp: checked[i] ? 6 : 0,
              })),
              score: pct,
              earnedXp,
            });
          }}
          className="tk-btn tk-btn-primary text-xs"
        >
          Жоспар есебін сақтау (+30 XP дейін)
        </button>
        {saved && (
          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700">
            <CheckCircle2 className="w-4 h-4" /> Сақталды!
          </span>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   4. 2.2 VIRTUAL LAB SIMULATOR: «StartupLaunch Sim» ($500 BUDGET)
   ============================================================================ */
export function StartupLaunchSim({
  onComplete,
}: {
  onComplete: (res: { score: number; passed: boolean; items: WorkAnswerItem[] }) => void;
}) {
  const [audience, setAudience] = useState<'all' | 'students' | 'seniors'>('all');
  const [useTarget, setUseTarget] = useState(false);
  const [useSeo, setUseSeo] = useState(false);
  const [useContest, setUseContest] = useState(false);
  const [useBannerExpensive, setUseBannerExpensive] = useState(false);
  const [noAggressivePopups, setNoAggressivePopups] = useState(false);
  const [crowdModel, setCrowdModel] = useState<'reward' | 'equity' | 'loan'>('loan');
  const [result, setResult] = useState<{ score: number; passed: boolean } | null>(null);

  const checkSolution = () => {
    const okAud = audience === 'students';
    const okChannels = useTarget && useSeo && useContest && !useBannerExpensive;
    const okEthics = noAggressivePopups;
    const okCrowd = crowdModel === 'reward';

    const score = (okAud ? 25 : 0) + (okChannels ? 30 : 0) + (okEthics ? 20 : 0) + (okCrowd ? 25 : 0);
    const passed = score >= 75;
    setResult({ score, passed });

    const items: WorkAnswerItem[] = [
      {
        q: 'Мақсатты аудиторияны дәл анықтау (EduPlanner KZ)',
        a: audience === 'students' ? 'Оқушылар мен колледж студенттері' : audience === 'all' ? 'Барлығына' : 'Зейнеткерлер',
        c: 'Оқушылар мен колледж студенттері',
        ok: okAud,
        xp: okAud ? 8 : 0,
      },
      {
        q: '$500 бюджетті тиімді бөлу (Таргет + SEO + Конкурс)',
        a: okChannels ? 'Оңтайлы арналар таңдалды' : 'Қымбат баннер бар немесе арна толық емес',
        c: 'Таргет + SEO + Конкурс (қымбат баннерсіз)',
        ok: okChannels,
        xp: okChannels ? 9 : 0,
      },
      {
        q: 'Этикалық маркетинг және ҚР Заңын сақтау',
        a: okEthics ? 'Агрессивті терезелер өшірілді' : 'Қалқымалы терезелер қалды',
        c: 'Агрессивті терезелерден бас тарту',
        ok: okEthics,
        xp: okEthics ? 6 : 0,
      },
      {
        q: 'Starttime үлгісіндегі краудфандинг моделі',
        a: crowdModel === 'reward' ? 'Сыйақыға негізделген' : crowdModel === 'equity' ? 'Үлес беру' : 'Несие',
        c: 'Сыйақыға негізделген',
        ok: okCrowd,
        xp: okCrowd ? 7 : 0,
      },
    ];

    onComplete({ score, passed, items });
  };

  const reset = () => {
    setAudience('all');
    setUseTarget(false);
    setUseSeo(false);
    setUseContest(false);
    setUseBannerExpensive(false);
    setNoAggressivePopups(false);
    setCrowdModel('loan');
    setResult(null);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
            Виртуалды тренажер · Бюджет: $500 · 100 балл (өту — 75)
          </div>
          <h3 className="text-lg font-extrabold text-[#0f1b4d]">
            «StartupLaunch Sim: EduPlanner KZ нарыққа шығу және маркетинг»
          </h3>
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-[#0f1b4d] hover:bg-slate-50 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Тазалау
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-blue-200 bg-slate-50 p-4 space-y-3">
          <div className="text-xs font-extrabold text-blue-900 flex items-center gap-1.5">
            <Users className="w-4 h-4" /> 1. Мақсатты аудитория (25 балл)
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', 'Барлығына'],
                ['students', 'Оқушылар мен студенттер'],
                ['seniors', 'Зейнеткерлер'],
              ] as const
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                onClick={() => setAudience(val)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  audience === val
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white border-slate-200 text-[#0f1b4d]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="text-xs font-extrabold text-violet-900 pt-2">
            2. Жылжыту арналары — бюджет $500 (30 балл)
          </div>
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input type="checkbox" checked={useTarget} onChange={(e) => setUseTarget(e.target.checked)} className="accent-blue-600" />
              Таргеттелген жарнама ($200)
            </label>
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input type="checkbox" checked={useSeo} onChange={(e) => setUseSeo(e.target.checked)} className="accent-blue-600" />
              SEO-оңтайландыру ($150)
            </label>
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input type="checkbox" checked={useContest} onChange={(e) => setUseContest(e.target.checked)} className="accent-blue-600" />
              Конкурс және сыйлық картасы ($150)
            </label>
            <label className="flex items-center gap-2 text-xs font-bold text-rose-700 cursor-pointer">
              <input type="checkbox" checked={useBannerExpensive} onChange={(e) => setUseBannerExpensive(e.target.checked)} className="accent-rose-600" />
              Тым қымбат жалпы баннерлік желі ($800)
            </label>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-slate-50 p-4 space-y-3">
          <div className="text-xs font-extrabold text-emerald-900">
            3. Заңдылық және этикалық маркетинг (20 балл)
          </div>
          <label className="flex items-start gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={noAggressivePopups}
              onChange={(e) => setNoAggressivePopups(e.target.checked)}
              className="mt-0.5 accent-emerald-600"
            />
            «Тітіркендіргіш қалқымалы терезелер» мен агрессивті маркетингтен бас тартып, «Жарнама туралы» ҚР Заңын сақтау
          </label>

          <div className="text-xs font-extrabold text-amber-900 pt-2">
            4. Краудфандинг моделі — Starttime үлгісі (25 балл)
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['reward', 'Сыйақыға негізделген'],
                ['equity', 'Үлес (краудинвестинг)'],
                ['loan', 'Пайыздық несие'],
              ] as const
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                onClick={() => setCrowdModel(val)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                  crowdModel === val
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-white border-slate-200 text-[#0f1b4d]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={checkSolution}
          className="tk-btn tk-btn-primary text-xs inline-flex items-center gap-1.5"
        >
          <ShieldCheck className="w-4 h-4" /> Стратегияны тексеру және бағалау
        </button>
      </div>

      {result && (
        <div className={`tk-feedback !mt-2 text-xs sm:text-sm ${result.passed ? 'good' : 'bad'}`}>
          <span className="inline-flex items-center gap-1.5 font-extrabold">
            {result.passed ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
            Нәтиже: {result.score}/100 балл — {result.passed ? 'Сәтті өтті (+30 XP)!' : 'Қайта баптап көріңіз (кемінде 75 балл қажет).'}
          </span>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   5. 5.1 DIAGNOSTICS INSPECTOR: «Startup Growth & Marketing Radar»
   ============================================================================ */
export function StartupRadarInspector3D({
  activeId,
  onSelect,
}: {
  activeId: string;
  onSelect: (hs: HotspotSpec) => void;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
        Интерактивті панель · Түйінді таңдап тексеріңіз
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {LESSON92_HOTSPOTS.map((hs, idx) => {
          const isActive = hs.id === activeId;
          const accents = [
            { border: 'border-blue-500', bg: 'bg-blue-50', badge: 'bg-blue-600' },
            { border: 'border-amber-500', bg: 'bg-amber-50', badge: 'bg-amber-600' },
            { border: 'border-violet-500', bg: 'bg-violet-50', badge: 'bg-violet-600' },
            { border: 'border-emerald-500', bg: 'bg-emerald-50', badge: 'bg-emerald-600' },
          ][idx % 4];

          return (
            <button
              key={hs.id}
              type="button"
              onClick={() => onSelect(hs)}
              className={`text-left rounded-2xl border-2 p-4 transition-all cursor-pointer ${
                isActive
                  ? `${accents.border} ${accents.bg} shadow-sm`
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-extrabold text-white ${accents.badge}`}>
                  {hs.badge}
                </span>
                <span className="text-[11px] font-bold text-slate-600">{hs.status}</span>
              </div>
              <div className="text-sm font-extrabold text-[#0f1b4d]">{hs.title}</div>
              <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">{hs.desc}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
