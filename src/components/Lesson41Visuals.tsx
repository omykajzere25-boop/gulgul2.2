import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  CheckCircle2,
  Film,
  RotateCcw,
  Scissors,
  Sliders,
  XCircle,
} from 'lucide-react';
import type { HotspotSpec } from '../data/lesson11Content';
import { LESSON41_HOTSPOTS } from '../data/lesson41Content';
import type { WorkAnswerItem } from '../types/curriculum';

const AVS_ZONES = [
  {
    id: 0,
    title: '1. Медиа кітапхана',
    color: '#2563eb',
    desc: 'Түсірілген бейнефайлдар, фотосуреттер және аудиожолдарды импорттау және сақтау аймағы.',
  },
  {
    id: 1,
    title: '2. Алдын ала қарау (Жоба терезесі)',
    color: '#7c3aed',
    desc: 'Оң жақтағы жоба терезесі: монтаж бен түс түзетудің нәтижесін нақты уақытта бақылау.',
  },
  {
    id: 2,
    title: '3. Уақыт шкаласы (Таймлайн)',
    color: '#059669',
    desc: 'Төменгі жұмыс алаңы: әсерлер, дыбыс жолдары (әуен/түсіндірме) және мәтін (титр) қосу.',
  },
  {
    id: 3,
    title: '4. Кадрлау алаңы (Раскадровка)',
    color: '#d97706',
    desc: 'Екі бейне немесе бейне мен сурет арасындағы өтулерді (төртбұрыш ұяшыққа) орнату алаңы.',
  },
];

/* ============================================================================
   1. THREE.JS 3D SCENE: AVS VIDEO EDITOR INTERFACE (PURE WHITE, SOLID GEOM)
   ============================================================================ */
export function AVSEditor3DScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [activeZone, setActiveZone] = useState<number>(2);
  const activeZoneRef = useRef<number>(2);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  useEffect(() => {
    activeZoneRef.current = activeZone;
  }, [activeZone]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = 380;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#ffffff');

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 6.2, 8.6);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    scene.add(new THREE.AmbientLight('#ffffff', 0.85));
    const dir = new THREE.DirectionalLight('#ffffff', 1.15);
    dir.position.set(6, 12, 6);
    scene.add(dir);
    const fill = new THREE.DirectionalLight('#e2e8f0', 0.45);
    fill.position.set(-6, 4, -5);
    scene.add(fill);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 0.5, 0);
    controls.maxPolarAngle = Math.PI / 2.05;
    controls.minDistance = 5;
    controls.maxDistance = 15;
    controls.update();
    controlsRef.current = controls;

    const grid = new THREE.GridHelper(14, 14, '#cbd5e1', '#e2e8f0');
    grid.position.y = -0.15;
    scene.add(grid);

    // Base chassis plate representing AVS Video Editor window
    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(8.8, 0.2, 5.4),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.45 })
    );
    chassis.position.set(0, -0.05, 0);
    scene.add(chassis);

    const zoneGroups: THREE.Group[] = [];
    const zonePlates: THREE.Mesh[] = [];

    // Zone 0: Media Library (top-left)
    const g0 = new THREE.Group();
    const p0 = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.35, 2.2),
      new THREE.MeshStandardMaterial({ color: '#dbeafe', roughness: 0.4 })
    );
    p0.position.set(-2.2, 0.22, -1.25);
    g0.add(p0);
    zonePlates.push(p0);
    [-3.3, -2.2, -1.1].forEach((tx, i) => {
      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.14, 0.65),
        new THREE.MeshStandardMaterial({ color: i === 1 ? '#3b82f6' : '#2563eb', roughness: 0.35 })
      );
      tile.position.set(tx, 0.46, -1.55);
      g0.add(tile);
      const tile2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.14, 0.65),
        new THREE.MeshStandardMaterial({ color: '#60a5fa', roughness: 0.35 })
      );
      tile2.position.set(tx, 0.46, -0.75);
      g0.add(tile2);
    });
    scene.add(g0);
    zoneGroups.push(g0);

    // Zone 1: Preview Window (top-right)
    const g1 = new THREE.Group();
    const p1 = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.35, 2.2),
      new THREE.MeshStandardMaterial({ color: '#ede9fe', roughness: 0.4 })
    );
    p1.position.set(2.2, 0.22, -1.25);
    g1.add(p1);
    zonePlates.push(p1);
    const monitor = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.45, 0.18),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.35 })
    );
    monitor.position.set(2.2, 1.12, -1.3);
    g1.add(monitor);
    const screenFace = new THREE.Mesh(
      new THREE.BoxGeometry(2.35, 1.22, 0.05),
      new THREE.MeshStandardMaterial({ color: '#7c3aed', roughness: 0.3 })
    );
    screenFace.position.set(2.2, 1.12, -1.19);
    g1.add(screenFace);
    scene.add(g1);
    zoneGroups.push(g1);

    // Zone 2: Timeline (bottom-front multi-track)
    const g2 = new THREE.Group();
    const p2 = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 0.35, 1.35),
      new THREE.MeshStandardMaterial({ color: '#d1fae5', roughness: 0.4 })
    );
    p2.position.set(0, 0.22, 0.72);
    g2.add(p2);
    zonePlates.push(p2);
    // 3 tracks: video, audio, text
    const trackConfigs = [
      { z: 0.36, color: '#059669', blocks: [[-2.6, 2.2], [0.2, 2.6], [2.8, 1.6]] },
      { z: 0.72, color: '#0284c7', blocks: [[-1.5, 4.4], [2.4, 2.6]] },
      { z: 1.08, color: '#9333ea', blocks: [[-3.1, 1.4], [2.9, 1.4]] },
    ];
    trackConfigs.forEach((tc) => {
      tc.blocks.forEach(([bx, bw]) => {
        const blk = new THREE.Mesh(
          new THREE.BoxGeometry(bw, 0.16, 0.26),
          new THREE.MeshStandardMaterial({ color: tc.color, roughness: 0.35 })
        );
        blk.position.set(bx, 0.46, tc.z);
        g2.add(blk);
      });
    });
    scene.add(g2);
    zoneGroups.push(g2);

    // Zone 3: Storyboard / Transitions (very front strip)
    const g3 = new THREE.Group();
    const p3 = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 0.35, 0.95),
      new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.4 })
    );
    p3.position.set(0, 0.22, 2.02);
    g3.add(p3);
    zonePlates.push(p3);
    [-2.7, -0.9, 0.9, 2.7].forEach((cx) => {
      const clip = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.2, 0.62),
        new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.35 })
      );
      clip.position.set(cx, 0.48, 2.02);
      g3.add(clip);
    });
    [-1.8, 0, 1.8].forEach((tx) => {
      const tr = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.26, 0.42),
        new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.3 })
      );
      tr.position.set(tx, 0.52, 2.02);
      g3.add(tr);
    });
    scene.add(g3);
    zoneGroups.push(g3);

    // Drag & Drop conduit bar connecting Media Library -> Timeline
    const conduit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 1.9, 12),
      new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.3 })
    );
    conduit.rotation.x = Math.PI / 2;
    conduit.position.set(-2.2, 0.42, -0.25);
    scene.add(conduit);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const sel = activeZoneRef.current;
      zoneGroups.forEach((g, i) => {
        const targetY = i === sel ? 0.32 : 0;
        g.position.y += (targetY - g.position.y) * 0.1;
      });
      zonePlates.forEach((pl, i) => {
        const mat = pl.material as THREE.MeshStandardMaterial;
        mat.emissive.set(i === sel ? AVS_ZONES[i].color : '#000000');
        mat.emissiveIntensity = i === sel ? 0.14 : 0;
      });
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const w = container.clientWidth || 640;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  const resetCam = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(0, 6.2, 8.6);
      controlsRef.current.target.set(0, 0.5, 0);
      controlsRef.current.update();
    }
  };

  const current = AVS_ZONES[activeZone];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 bg-slate-50">
        <div className="flex items-center gap-2">
          <Film className="w-4 h-4 text-emerald-600" />
          <span className="text-sm font-extrabold text-[#0f1b4d]">
            3D-сұлба: AVS Video Editor интерфейсі (4 аймақ)
          </span>
        </div>
        <button
          type="button"
          onClick={resetCam}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Бастапқы ракурс
        </button>
      </div>

      <div ref={mountRef} className="w-full h-[380px] bg-white" />

      <div className="p-4 border-t border-slate-200 bg-white space-y-3">
        <div className="flex flex-wrap gap-2">
          {AVS_ZONES.map((z) => (
            <button
              key={z.id}
              type="button"
              onClick={() => setActiveZone(z.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                activeZone === z.id
                  ? 'text-white border-transparent'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
              style={activeZone === z.id ? { backgroundColor: z.color } : undefined}
            >
              {z.title}
            </button>
          ))}
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="text-sm font-extrabold text-[#0f1b4d]">{current.title}</div>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{current.desc}</p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. 2D INTERACTIVE: 9-STEP EDITING PIPELINE & 6-PARAMETER COLOR GRADING
   ============================================================================ */
const NINE_STEPS = [
  '1. Монтаждау жоспары',
  '2. Кадрларды іріктеу',
  '3. Импорттау',
  '4. Әсерлер және өтулер',
  '5. Алдын ала қарау',
  '6. Кемшіліктерді түзету',
  '7. Титрлер қосу',
  '8. Дыбыстау',
  '9. Сақтау (.mp4)',
];

export function PipelineAndColorGrading2D() {
  const [tab, setTab] = useState<'pipeline' | 'color'>('color');
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [hue, setHue] = useState(0);
  const [temp, setTemp] = useState(0); // negative=cool, positive=warm
  const [gamma, setGamma] = useState(100);

  const applyPreset = (p: 'auto' | 'indoor_red' | 'outdoor_blue') => {
    if (p === 'auto') {
      setBrightness(102);
      setContrast(108);
      setSaturate(106);
      setHue(0);
      setTemp(0);
      setGamma(102);
    } else if (p === 'indoor_red') {
      setBrightness(96);
      setContrast(100);
      setSaturate(122);
      setHue(-14);
      setTemp(28);
      setGamma(98);
    } else {
      setBrightness(104);
      setContrast(105);
      setSaturate(112);
      setHue(16);
      setTemp(-30);
      setGamma(100);
    }
  };

  const cssFilter = `brightness(${Math.round((brightness * gamma) / 100)}%) contrast(${contrast}%) saturate(${saturate}%) hue-rotate(${hue}deg) sepia(${Math.max(0, temp) * 0.6}%)`;
  const coolTint = temp < 0 ? Math.abs(temp) * 0.008 : 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex flex-wrap gap-2 px-4 py-3 border-b border-slate-200 bg-slate-50">
        <button
          type="button"
          onClick={() => setTab('color')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
            tab === 'color'
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          6 параметрлі түс корректоры
        </button>
        <button
          type="button"
          onClick={() => setTab('pipeline')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
            tab === 'pipeline'
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
          }`}
        >
          <Scissors className="w-3.5 h-3.5" />
          9 қадамдық монтаждау конвейері
        </button>
      </div>

      {tab === 'color' ? (
        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => applyPreset('auto')}
              className="px-3 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-pointer"
            >
              Автотүзету (Эталон)
            </button>
            <button
              type="button"
              onClick={() => applyPreset('indoor_red')}
              className="px-3 py-1 rounded-lg text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 cursor-pointer"
            >
              Ақау: Ғимарат іші (қызыл ығысу)
            </button>
            <button
              type="button"
              onClick={() => applyPreset('outdoor_blue')}
              className="px-3 py-1 rounded-lg text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200 cursor-pointer"
            >
              Ақау: Сыртта (көк ығысу)
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="relative rounded-xl border border-slate-200 overflow-hidden bg-slate-100 aspect-video flex items-center justify-center">
              <div
                className="absolute inset-0 flex flex-col justify-between p-4"
                style={{
                  filter: cssFilter,
                  background: 'linear-gradient(135deg, #bae6fd 0%, #f8fafc 52%, #e2e8f0 100%)',
                }}
              >
                <div className="flex justify-between items-center">
                  <span className="px-2 py-0.5 rounded bg-white/85 text-[10px] font-extrabold text-slate-800">
                    REC · 1080p · Ақ баланс
                  </span>
                  <div className="w-8 h-8 rounded-full bg-amber-400 border-2 border-white" />
                </div>
                <div className="flex items-end gap-3 justify-center">
                  <div className="w-16 h-20 rounded-t-lg bg-slate-700" />
                  <div className="w-20 h-24 rounded-t-lg bg-blue-700" />
                  <div className="w-14 h-16 rounded-t-lg bg-emerald-600" />
                  <div className="w-12 h-12 rounded-full bg-rose-200 border-2 border-white" />
                </div>
              </div>
              {coolTint > 0 && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{ backgroundColor: `rgba(59, 130, 246, ${coolTint})` }}
                />
              )}
            </div>

            <div className="space-y-2.5 text-xs font-bold text-slate-700">
              {[
                { label: `Жарықтық (${brightness}%)`, val: brightness, min: 60, max: 140, set: setBrightness },
                { label: `Температура (${temp > 0 ? `+${temp}` : temp})`, val: temp, min: -40, max: 40, set: setTemp },
                { label: `Қанықтық (${saturate}%)`, val: saturate, min: 40, max: 180, set: setSaturate },
                { label: `Контраст (${contrast}%)`, val: contrast, min: 60, max: 150, set: setContrast },
                { label: `Гамма (${gamma}%)`, val: gamma, min: 70, max: 130, set: setGamma },
                { label: `Тон (${hue}°)`, val: hue, min: -45, max: 45, set: setHue },
              ].map((s) => (
                <label key={s.label} className="block space-y-1">
                  <div className="flex justify-between">
                    <span>{s.label}</span>
                  </div>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    value={s.val}
                    onChange={(e) => s.set(Number(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 sm:p-5 space-y-3 bg-white">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {NINE_STEPS.map((st, idx) => {
              const isLoop = idx === 4 || idx === 5;
              return (
                <div
                  key={st}
                  className={`rounded-xl border p-3 text-xs font-extrabold ${
                    isLoop
                      ? 'border-amber-300 bg-amber-50 text-amber-900'
                      : idx === 0
                        ? 'border-blue-300 bg-blue-50 text-blue-900'
                        : idx === 8
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                          : 'border-slate-200 bg-slate-50 text-[#0f1b4d]'
                  }`}
                >
                  {st}
                </div>
              );
            })}
          </div>
          <p className="text-xs text-slate-600">
            Кері байланыс ілмегі: <b>5. Алдын ала қарау</b> ↔ <b>6. Кемшіліктерді түзету</b> — барлық ақау жойылғаннан кейін ғана титр, дыбыс және экспортқа өтеді.
          </p>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   3. PRACTICAL TASK CHECKLIST (2.1)
   ============================================================================ */
interface ChecklistSavePayload {
  workKey: string;
  title: string;
  summaryAnswer: string;
  items: WorkAnswerItem[];
  score: number;
  earnedXp: number;
}

const VIDEO_CHECK_ITEMS = [
  '1. «Менің бір күнім — ІТ студенті» монтаждау жоспарын (таң, түс, кеш) жаздым.',
  '2. Камераны штативке қойып, көз деңгейінде және ақ түс балансын тексеріп 3+ үзінді түсірдім.',
  '3. Файлдарды Уақыт шкаласына импорттап, жалпы → орташа → ірі жоспар ретімен қойдым.',
  '4. Кадрлау алаңында өтулер орнатып, кемінде 1 кадрға Түстерді түзету қолдандым.',
  '5. Басы/соңына титр, фондық әуен мен дауыс жолын қосып, 60–90 сек .mp4 файлын сақтадым.',
];

export function ITDayVideoChecklist41({
  onSave,
}: {
  onSave: (payload: ChecklistSavePayload) => void;
}) {
  const [checked, setChecked] = useState<boolean[]>(() => VIDEO_CHECK_ITEMS.map(() => false));
  const [saved, setSaved] = useState(false);

  const count = checked.filter(Boolean).length;
  const score = Math.round((count / VIDEO_CHECK_ITEMS.length) * 100);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
            Практикалық тапсырма №1 · vid_proj_41
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d]">
            «Менің бір күнім — ІТ студенті» бейнеролик чек-парағы
          </h3>
        </div>
        <span className="px-3 py-1 rounded-lg bg-slate-100 text-xs font-extrabold text-slate-700">
          {count}/{VIDEO_CHECK_ITEMS.length} · {score}%
        </span>
      </div>

      <div className="space-y-2">
        {VIDEO_CHECK_ITEMS.map((label, idx) => (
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
              onChange={() => {
                setSaved(false);
                setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)));
              }}
              className="mt-0.5 w-4 h-4 accent-emerald-600 cursor-pointer"
            />
            <span className="text-sm text-slate-800">{label}</span>
          </label>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => {
            setSaved(true);
            onSave({
              workKey: 'vid_proj_41',
              title: '4.1 · Бейнеролик түсіру және монтаждау чек-парағы',
              summaryAnswer: `${count}/${VIDEO_CHECK_ITEMS.length} қадам орындалды (${score}%)`,
              items: VIDEO_CHECK_ITEMS.map((q, i) => ({
                q,
                a: checked[i] ? 'Орындалды' : 'Орындалмады',
                c: 'Орындалды',
                ok: checked[i],
                xp: checked[i] ? 6 : 0,
              })),
              score,
              earnedXp: count === VIDEO_CHECK_ITEMS.length ? 30 : Math.round((count / 5) * 30),
            });
          }}
          className="tk-btn tk-btn-primary"
        >
          Прогресті сақтау (+30 XP)
        </button>
        {saved && (
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700">
            <CheckCircle2 className="w-4 h-4" />
            Мұғалімге сақталды!
          </span>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   4. VIRTUAL LAB SIMULATOR (2.2): CutMaster Sim
   ============================================================================ */
interface SimCompletePayload {
  workKey: string;
  title: string;
  summaryAnswer: string;
  items: WorkAnswerItem[];
  score: number;
  passed: boolean;
  earnedXp: number;
}

export function CutMasterSim({
  onComplete,
}: {
  onComplete: (payload: SimCompletePayload) => void;
}) {
  const [shotOrder, setShotOrder] = useState<'none' | 'wide_to_close' | 'close_only'>('none');
  const [panMatch, setPanMatch] = useState<'none' | 'same_dir' | 'opposite'>('none');
  const [transitionPlace, setTransitionPlace] = useState<'none' | 'storyboard' | 'audio_only'>('none');
  const [colorFix, setColorFix] = useState<'none' | 'temp_wb' | 'ignore'>('none');
  const [result, setResult] = useState<{ score: number; passed: boolean; feedback: string } | null>(null);

  const evaluate = () => {
    let score = 0;
    const checks: WorkAnswerItem[] = [];

    const c1 = shotOrder === 'wide_to_close';
    if (c1) score += 25;
    checks.push({ q: '1. Сахна жоспарының реті', a: shotOrder, c: 'wide_to_close', ok: c1, xp: c1 ? 25 : 0 });

    const c2 = panMatch === 'same_dir';
    if (c2) score += 25;
    checks.push({ q: '2. Панорама қозғалысының бағыты', a: panMatch, c: 'same_dir', ok: c2, xp: c2 ? 25 : 0 });

    const c3 = transitionPlace === 'storyboard';
    if (c3) score += 25;
    checks.push({ q: '3. Өтулерді орналастыру алаңы', a: transitionPlace, c: 'storyboard', ok: c3, xp: c3 ? 25 : 0 });

    const c4 = colorFix === 'temp_wb';
    if (c4) score += 25;
    checks.push({ q: '4. Қызғылт/көкшіл кадрды түзету', a: colorFix, c: 'temp_wb', ok: c4, xp: c4 ? 25 : 0 });

    const passed = score >= 75;
    const feedback = passed
      ? `Жарайсыз! CutMaster Sim сәтті өттіңіз (${score}/100). Монтаж ережелері толық сақталды.`
      : `Нәтиже: ${score}/100. Өту шегі — 75%. Қате баптауларды қайта тексеріңіз.`;

    setResult({ score, passed, feedback });
    onComplete({
      workKey: 'm4_sim_41',
      title: '4.1 · CutMaster Sim: Монтаж және түс балансы тренажері',
      summaryAnswer: `Балл: ${score}/100 (${passed ? 'Өтті' : 'Қайталау керек'})`,
      items: checks,
      score,
      passed,
      earnedXp: passed ? 40 : 10,
    });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
            Виртуалды зертхана · CutMaster Sim (m4_sim_41)
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d]">
            6 шикі клиптен монтаждау ережесіне сай ролик жинаңыз
          </h3>
        </div>
        <span className="px-3 py-1 rounded-lg bg-blue-50 border border-blue-200 text-xs font-extrabold text-blue-800">
          Өту шегі: 75/100
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50/60">
          <div className="text-xs font-extrabold text-[#0f1b4d]">1) Жоспарлар реттілігі</div>
          <select
            value={shotOrder}
            onChange={(e) => setShotOrder(e.target.value as 'none' | 'wide_to_close' | 'close_only')}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
          >
            <option value="none">Таңдаңыз...</option>
            <option value="wide_to_close">Жалпы жоспардан → жеке ірі жоспарға біртіндеп көшу</option>
            <option value="close_only">Бірден ірі жоспардан бастап қайталай беру</option>
          </select>
        </div>

        <div className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50/60">
          <div className="text-xs font-extrabold text-[#0f1b4d]">2) Панорамалық қозғалыс</div>
          <select
            value={panMatch}
            onChange={(e) => setPanMatch(e.target.value as 'none' | 'same_dir' | 'opposite')}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
          >
            <option value="none">Таңдаңыз...</option>
            <option value="same_dir">Екі кадрдағы панорама бағытын сәйкестендіру</option>
            <option value="opposite">Қарама-қарсы бағытты қатар қою</option>
          </select>
        </div>

        <div className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50/60">
          <div className="text-xs font-extrabold text-[#0f1b4d]">3) Жарықтық айырмасында өту қосу</div>
          <select
            value={transitionPlace}
            onChange={(e) => setTransitionPlace(e.target.value as 'none' | 'storyboard' | 'audio_only')}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
          >
            <option value="none">Таңдаңыз...</option>
            <option value="storyboard">Кадрлау алаңында (Раскадровка) өту орнату</option>
            <option value="audio_only">Дыбысты өшіріп тастау</option>
          </select>
        </div>

        <div className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50/60">
          <div className="text-xs font-extrabold text-[#0f1b4d]">4) Қызғылт/көкшіл кадрды түзету</div>
          <select
            value={colorFix}
            onChange={(e) => setColorFix(e.target.value as 'none' | 'temp_wb' | 'ignore')}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
          >
            <option value="none">Таңдаңыз...</option>
            <option value="temp_wb">Температура / Тон / Гамма (ақ түс балансы)</option>
            <option value="ignore">Түзетпей қалдыру</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={evaluate} className="tk-btn tk-btn-primary">
          Тексеру және нәтижені сақтау
        </button>
        {result && (
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
              result.passed
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            {result.passed ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
            <span>{result.feedback}</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   5. DIAGNOSTICS 5.1: EXPLODED VIEW — VIDEO EDITING PIPELINE & ARCHITECTURE
   ============================================================================ */
export function VideoPipelineInspector3D({
  activeId,
  onSelect,
}: {
  activeId: string;
  onSelect: (hs: HotspotSpec) => void;
}) {
  const [faultMode, setFaultMode] = useState(false);

  const layers = [
    { hs: LESSON41_HOTSPOTS[0], fill: '#eff6ff', stroke: '#2563eb', badge: 'Штатив / WB' },
    { hs: LESSON41_HOTSPOTS[1], fill: '#f5f3ff', stroke: '#7c3aed', badge: 'Импорт' },
    { hs: LESSON41_HOTSPOTS[2], fill: '#ecfdf5', stroke: '#059669', badge: '2 алаң' },
    { hs: LESSON41_HOTSPOTS[3], fill: '#fffbeb', stroke: '#d97706', badge: '6 түс / MP4' },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm font-extrabold text-[#0f1b4d]">
          Exploded View: «Бейнемонтаждау конвейері және редактор архитектурасы»
        </div>
        <button
          type="button"
          onClick={() => setFaultMode((v) => !v)}
          className={`px-3 py-1 rounded-lg text-xs font-extrabold border cursor-pointer ${
            faultMode
              ? 'bg-rose-600 text-white border-rose-600'
              : 'bg-blue-50 text-blue-700 border-blue-200'
          }`}
        >
          {faultMode ? 'Ақау: Ақ баланс ауытқуы (қызыл)' : 'Дерек ағыны: Көк'}
        </button>
      </div>

      <svg viewBox="0 0 600 280" className="w-full h-auto rounded-xl border border-slate-200 bg-white">
        <line
          x1="300"
          y1="26"
          x2="300"
          y2="254"
          stroke={faultMode ? '#dc2626' : '#2563eb'}
          strokeWidth="4"
          strokeDasharray={faultMode ? '8 6' : undefined}
        />
        {layers.map((layer, idx) => {
          const y = 20 + idx * 62;
          const isActive = activeId === layer.hs.id;
          const stroke = faultMode && idx === 0 ? '#dc2626' : isActive ? layer.stroke : '#cbd5e1';
          const fill = faultMode && idx === 0 ? '#fef2f2' : layer.fill;
          return (
            <g
              key={layer.hs.id}
              transform={`translate(45, ${y})`}
              onClick={() => onSelect(layer.hs)}
              className="cursor-pointer"
            >
              <rect
                width="510"
                height="48"
                rx="12"
                fill={fill}
                stroke={stroke}
                strokeWidth={isActive ? 3 : 1.75}
              />
              <circle cx="26" cy="24" r="9" fill={faultMode && idx === 0 ? '#dc2626' : layer.stroke} />
              <text x="46" y="21" fontSize="12.5" fontWeight="800" fill="#0f1b4d">
                {layer.hs.title}
              </text>
              <text x="46" y="37" fontSize="10.5" fill="#475569">
                {layer.hs.status}
              </text>
              <rect x="385" y="13" width="110" height="22" rx="6" fill="#ffffff" stroke={stroke} strokeWidth="1" />
              <text x="440" y="28" textAnchor="middle" fontSize="10" fontWeight="800" fill={faultMode && idx === 0 ? '#dc2626' : layer.stroke}>
                {layer.badge}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
