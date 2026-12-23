import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  CheckCircle2,
  Layers,
  Link2,
  Play,
  Presentation,
  RotateCcw,
  Share2,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type { HotspotSpec } from '../data/lesson11Content';
import { LESSON34_HOTSPOTS } from '../data/lesson34Content';
import type { WorkAnswerItem } from '../types/curriculum';

const SLIDE_LEVELS = [
  {
    id: 0,
    title: '1. Статикалық презентация',
    color: '#2563eb',
    badge: 'Мәтін + сурет',
    desc: 'Ақпарат тек суреттер мен мәтін түрінде беріледі. Қарапайым баяндамалар мен есептерге қолайлы.',
  },
  {
    id: 1,
    title: '2. Анимацияланған презентация',
    color: '#d97706',
    badge: 'Динамика + траектория',
    desc: 'Слайдтағы объектілердің динамикасы мен анимациясы қолданылады; аудитория назарын кезең-кезеңімен аударады.',
  },
  {
    id: 2,
    title: '3. Мультимедиялық презентация',
    color: '#059669',
    badge: 'Бейне + аудио + интерактив',
    desc: 'Аудио-бейне эффектілері (YouTube), анимация, графика, мәтін және интерактивті өту батырмалары қатар қолданылады.',
  },
];

/* ============================================================================
   1. THREE.JS 3D SCENE: 3 EVOLUTIONARY LEVELS OF PRESENTATIONS (PURE WHITE)
   ============================================================================ */
export function PresentationLevels3DScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [activeLevel, setActiveLevel] = useState<number>(2);
  const activeLevelRef = useRef<number>(2);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  useEffect(() => {
    activeLevelRef.current = activeLevel;
  }, [activeLevel]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = 380;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#ffffff');

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 3.6, 10.2);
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
    dir.position.set(5, 10, 7);
    scene.add(dir);
    const fill = new THREE.DirectionalLight('#e2e8f0', 0.45);
    fill.position.set(-6, 3, -5);
    scene.add(fill);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 1.35, 0);
    controls.maxPolarAngle = Math.PI / 2.02;
    controls.minDistance = 5;
    controls.maxDistance = 16;
    controls.update();
    controlsRef.current = controls;

    const grid = new THREE.GridHelper(14, 14, '#cbd5e1', '#e2e8f0');
    grid.position.y = 0;
    scene.add(grid);

    const screenGroups: THREE.Group[] = [];
    const screenFrames: THREE.Mesh[] = [];
    const animatedObjs: THREE.Mesh[] = [];
    const eqBars: THREE.Mesh[] = [];

    SLIDE_LEVELS.forEach((lvl, idx) => {
      const grp = new THREE.Group();
      const xPos = (idx - 1) * 3.6;
      grp.position.set(xPos, 0, 0);

      // Solid pedestal base
      const ped = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.25, 1.2),
        new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5 })
      );
      ped.position.set(0, 0.125, 0);
      grp.add(ped);

      // Support pillar
      const post = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.65, 0.28),
        new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.4 })
      );
      post.position.set(0, 0.55, 0);
      grp.add(post);

      // Outer screen frame (color-coded)
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(2.95, 1.95, 0.18),
        new THREE.MeshStandardMaterial({ color: lvl.color, roughness: 0.35, metalness: 0.1 })
      );
      frame.position.set(0, 1.85, 0);
      grp.add(frame);
      screenFrames.push(frame);

      // Inner white slide canvas
      const canvas = new THREE.Mesh(
        new THREE.BoxGeometry(2.68, 1.68, 0.05),
        new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 })
      );
      canvas.position.set(0, 1.85, 0.09);
      grp.add(canvas);

      if (idx === 0) {
        // Static: title bar, text lines, solid picture rectangle
        const titleBar = new THREE.Mesh(
          new THREE.BoxGeometry(2.2, 0.22, 0.05),
          new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.4 })
        );
        titleBar.position.set(0, 2.4, 0.14);
        grp.add(titleBar);

        [2.0, 1.75, 1.5].forEach((ly) => {
          const line = new THREE.Mesh(
            new THREE.BoxGeometry(1.05, 0.09, 0.04),
            new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.6 })
          );
          line.position.set(-0.55, ly, 0.14);
          grp.add(line);
        });

        const imgBox = new THREE.Mesh(
          new THREE.BoxGeometry(0.95, 0.78, 0.06),
          new THREE.MeshStandardMaterial({ color: '#60a5fa', roughness: 0.45 })
        );
        imgBox.position.set(0.62, 1.75, 0.14);
        grp.add(imgBox);
      } else if (idx === 1) {
        // Animated: motion track + 2 sliding/bouncing solid blocks
        const track = new THREE.Mesh(
          new THREE.BoxGeometry(2.1, 0.07, 0.04),
          new THREE.MeshStandardMaterial({ color: '#fde68a', roughness: 0.5 })
        );
        track.position.set(0, 1.85, 0.14);
        grp.add(track);

        const cubeA = new THREE.Mesh(
          new THREE.BoxGeometry(0.45, 0.45, 0.16),
          new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.35 })
        );
        cubeA.position.set(-0.6, 2.1, 0.22);
        grp.add(cubeA);
        animatedObjs.push(cubeA);

        const cubeB = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.28, 0),
          new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.3 })
        );
        cubeB.position.set(0.55, 1.6, 0.22);
        grp.add(cubeB);
        animatedObjs.push(cubeB);
      } else {
        // Multimedia: YouTube video window + play triangle + equalizer bars + nav buttons
        const vidWin = new THREE.Mesh(
          new THREE.BoxGeometry(1.55, 0.96, 0.08),
          new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.4 })
        );
        vidWin.position.set(-0.35, 2.02, 0.14);
        grp.add(vidWin);

        const playBtn = new THREE.Mesh(
          new THREE.ConeGeometry(0.2, 0.34, 3),
          new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.3 })
        );
        playBtn.rotation.z = -Math.PI / 2;
        playBtn.position.set(-0.35, 2.02, 0.2);
        grp.add(playBtn);

        // Soundwave equalizer bars
        [0, 1, 2, 3].forEach((bi) => {
          const bar = new THREE.Mesh(
            new THREE.BoxGeometry(0.11, 0.4, 0.09),
            new THREE.MeshStandardMaterial({ color: '#059669', roughness: 0.35 })
          );
          bar.position.set(0.65 + bi * 0.15, 1.72, 0.16);
          grp.add(bar);
          eqBars.push(bar);
        });

        // Interactive nav buttons along bottom of slide
        [-0.75, 0, 0.75].forEach((bx, bi) => {
          const btn = new THREE.Mesh(
            new THREE.BoxGeometry(0.58, 0.22, 0.08),
            new THREE.MeshStandardMaterial({
              color: bi === 1 ? '#059669' : '#2563eb',
              roughness: 0.35,
            })
          );
          btn.position.set(bx, 1.25, 0.15);
          grp.add(btn);
        });
      }

      scene.add(grp);
      screenGroups.push(grp);
    });

    let rafId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const sel = activeLevelRef.current;

      screenGroups.forEach((g, i) => {
        const targetZ = i === sel ? 0.55 : 0;
        g.position.z += (targetZ - g.position.z) * 0.1;
      });
      screenFrames.forEach((f, i) => {
        const mat = f.material as THREE.MeshStandardMaterial;
        mat.emissive.set(i === sel ? SLIDE_LEVELS[i].color : '#000000');
        mat.emissiveIntensity = i === sel ? 0.15 : 0;
      });

      if (animatedObjs[0]) {
        animatedObjs[0].position.x = -0.6 + Math.sin(t * 2.1) * 0.42;
      }
      if (animatedObjs[1]) {
        animatedObjs[1].rotation.y = t * 1.8;
        animatedObjs[1].position.y = 1.62 + Math.cos(t * 2.5) * 0.12;
      }
      eqBars.forEach((b, i) => {
        const s = 0.45 + Math.abs(Math.sin(t * 3.5 + i * 0.9)) * 1.1;
        b.scale.y = s;
        b.position.y = 1.58 + (0.4 * s) / 2;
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
      cameraRef.current.position.set(0, 3.6, 10.2);
      controlsRef.current.target.set(0, 1.35, 0);
      controlsRef.current.update();
    }
  };

  const current = SLIDE_LEVELS[activeLevel];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 bg-slate-50">
        <div className="flex items-center gap-2">
          <Presentation className="w-4 h-4 text-blue-600" />
          <span className="text-sm font-extrabold text-[#0f1b4d]">
            3D-сахна: Презентацияның 3 эволюциялық деңгейі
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
          {SLIDE_LEVELS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveLevel(s.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                activeLevel === s.id
                  ? 'text-white border-transparent'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
              style={activeLevel === s.id ? { backgroundColor: s.color } : undefined}
            >
              {s.title}
            </button>
          ))}
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-sm font-extrabold text-[#0f1b4d]">{current.title}</div>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{current.desc}</p>
          </div>
          <span
            className="px-3 py-1 rounded-lg text-xs font-extrabold text-white shrink-0"
            style={{ backgroundColor: current.color }}
          >
            {current.badge}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. 2D INTERACTIVE: 4 SLIDE LAYERS & COLLABORATION FLOW
   ============================================================================ */
export function SlideLayersAndCollab2D() {
  const [tab, setTab] = useState<'layers' | 'collab'>('layers');
  const [exportFmt, setExportFmt] = useState<'cloud' | 'pptx' | 'pdf'>('cloud');

  const slideLayers = [
    { num: 1, title: '1-қабат · Фон', detail: 'Түс, текстура немесе суретті толтыру', color: '#64748b', bg: '#f8fafc' },
    { num: 2, title: '2-қабат · Негізгі контент', detail: 'Мәтін, диаграмма, фотосурет, дәйексөз', color: '#2563eb', bg: '#eff6ff' },
    { num: 3, title: '3-қабат · Интерактив', detail: 'Фигуралар, гиперсілтеме, өту батырмалары', color: '#d97706', bg: '#fffbeb' },
    { num: 4, title: '4-қабат · Динамика', detail: 'Анимация, YouTube бейне, слайд аралық өту', color: '#059669', bg: '#ecfdf5' },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex flex-wrap gap-2 px-4 py-3 border-b border-slate-200 bg-slate-50">
        <button
          type="button"
          onClick={() => setTab('layers')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
            tab === 'layers'
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Слайдтың 4 қабаты (Exploded View)
        </button>
        <button
          type="button"
          onClick={() => setTab('collab')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
            tab === 'collab'
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
          }`}
        >
          <Share2 className="w-3.5 h-3.5" />
          Бірлескен жұмыс және пікірлер ағыны
        </button>
      </div>

      {tab === 'layers' ? (
        <div className="p-4 sm:p-5 space-y-2.5 bg-white">
          {slideLayers.map((l) => (
            <div
              key={l.num}
              className="rounded-xl border-2 p-3 flex flex-wrap items-center justify-between gap-2"
              style={{ borderColor: l.color, backgroundColor: l.bg }}
            >
              <div>
                <div className="text-sm font-extrabold text-[#0f1b4d]">{l.title}</div>
                <div className="text-xs text-slate-600">{l.detail}</div>
              </div>
              <span
                className="px-2.5 py-1 rounded-md text-xs font-extrabold text-white"
                style={{ backgroundColor: l.color }}
              >
                Қабат {l.num}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-4 sm:p-5 space-y-4 bg-white">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { title: 'Өңдеу (Editor)', desc: 'Барлық слайдты өзгерту, YouTube және анимация қосу', color: '#2563eb', bg: '#eff6ff' },
              { title: 'Пікір жазу (Commenter)', desc: 'Дизайнды бұзбай, слайдқа ескерту/пікір қалдыру', color: '#d97706', bg: '#fffbeb' },
              { title: 'Қарап шығу (Viewer)', desc: 'Google аккаунтсыз да сілтеме арқылы көру', color: '#059669', bg: '#ecfdf5' },
            ].map((role) => (
              <div
                key={role.title}
                className="rounded-xl border p-3"
                style={{ borderColor: role.color, backgroundColor: role.bg }}
              >
                <div className="text-xs font-extrabold" style={{ color: role.color }}>
                  {role.title}
                </div>
                <p className="text-xs text-slate-700 mt-1">{role.desc}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
            <div className="text-xs font-extrabold text-[#0f1b4d]">
              Экспорт кезінде пікірлер мен YouTube бейнесіне не болады?
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'cloud', label: 'Google Бұлт (Онлайн)' },
                { id: 'pptx', label: 'MS PowerPoint (.pptx)' },
                { id: 'pdf', label: 'PDF (.pdf)' },
              ].map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setExportFmt(btn.id as 'cloud' | 'pptx' | 'pdf')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    exportFmt === btn.id
                      ? 'bg-[#0f1b4d] text-white border-[#0f1b4d]'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-700">
              {exportFmt === 'cloud' &&
                '✔ Нақты уақыттағы пікірлер тармағы, YouTube бейнесі және гиперсілтемелер толық жұмыс істейді.'}
              {exportFmt === 'pptx' &&
                '⚠ Пікірлер тиісті слайдқа байланысқан түсіндірме түрінде сақталады, бірақ онлайн талқылау мүмкіндігі жоғалады.'}
              {exportFmt === 'pdf' &&
                '✖ Статикалық формат: пікірлер көрінбейді, ал YouTube бейнесі қозғалмайтын суретке айналады.'}
            </p>
          </div>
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

const SLIDE_CHECK_ITEMS = [
  '1. ІТ_Презентация_[Тегі] атауымен дайын үлгіден 6 слайдтық Google Презентация құрдым.',
  '2. Кемінде 1 слайдқа текстура немесе суретті толтыру фонын қолдандым (контраст сақталды).',
  '3. 2-слайдтағы мәзірден 3–5-слайдтарға гиперсілтеме және әр слайдқа «Басты бетке» батырмасын қойдым.',
  '4. Объектілерге анимация, өту аралықтары және 6-слайдқа YouTube бейнеролигін кіріктірдім.',
  '5. Топтасыма «Пікір жазу» құқығын ашып 2 пікір алмастым және оқытушыға сілтеме жібердім.',
];

export function InteractiveSlidesChecklist34({
  onSave,
}: {
  onSave: (payload: ChecklistSavePayload) => void;
}) {
  const [checked, setChecked] = useState<boolean[]>(() => SLIDE_CHECK_ITEMS.map(() => false));
  const [saved, setSaved] = useState(false);

  const count = checked.filter(Boolean).length;
  const score = Math.round((count / SLIDE_CHECK_ITEMS.length) * 100);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
            Практикалық тапсырма №1 · slide_proj_34
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d]">
            «Заманауи ІТ-технологиялар» интерактивті презентация чек-парағы
          </h3>
        </div>
        <span className="px-3 py-1 rounded-lg bg-slate-100 text-xs font-extrabold text-slate-700">
          {count}/{SLIDE_CHECK_ITEMS.length} · {score}%
        </span>
      </div>

      <div className="space-y-2">
        {SLIDE_CHECK_ITEMS.map((label, idx) => (
          <label
            key={idx}
            className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
              checked[idx]
                ? 'border-blue-300 bg-blue-50/70'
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
              className="mt-0.5 w-4 h-4 accent-blue-600 cursor-pointer"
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
              workKey: 'slide_proj_34',
              title: '3.4 · Интерактивті презентация чек-парағы',
              summaryAnswer: `${count}/${SLIDE_CHECK_ITEMS.length} қадам орындалды (${score}%)`,
              items: SLIDE_CHECK_ITEMS.map((q, i) => ({
                q,
                a: checked[i] ? 'Орындалды' : 'Орындалмады',
                c: 'Орындалды',
                ok: checked[i],
                xp: checked[i] ? 6 : 0,
              })),
              score,
              earnedXp: count === SLIDE_CHECK_ITEMS.length ? 30 : Math.round((count / 5) * 30),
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
   4. VIRTUAL LAB SIMULATOR (2.2): SlideCraft Lab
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

export function SlideCraftLabSim({
  onComplete,
}: {
  onComplete: (payload: SimCompletePayload) => void;
}) {
  const [bgStyle, setBgStyle] = useState<'none' | 'texture_contrast' | 'busy_unreadable'>('none');
  const [navLink, setNavLink] = useState<'none' | 'slide_link' | 'broken'>('none');
  const [videoEmbed, setVideoEmbed] = useState<'none' | 'youtube_embed' | 'plain_url'>('none');
  const [shareMode, setShareMode] = useState<'none' | 'anyone_view' | 'restricted'>('none');
  const [result, setResult] = useState<{ score: number; passed: boolean; feedback: string } | null>(null);

  const evaluate = () => {
    let score = 0;
    const checks: WorkAnswerItem[] = [];

    const c1 = bgStyle === 'texture_contrast';
    if (c1) score += 25;
    checks.push({
      q: '1. Текстуралық фон және контраст',
      a: bgStyle,
      c: 'texture_contrast',
      ok: c1,
      xp: c1 ? 25 : 0,
    });

    const c2 = navLink === 'slide_link';
    if (c2) score += 25;
    checks.push({
      q: '2. Гиперсілтеме мен өту батырмасы',
      a: navLink,
      c: 'slide_link',
      ok: c2,
      xp: c2 ? 25 : 0,
    });

    const c3 = videoEmbed === 'youtube_embed';
    if (c3) score += 25;
    checks.push({
      q: '3. YouTube бейнеролигін кіріктіру',
      a: videoEmbed,
      c: 'youtube_embed',
      ok: c3,
      xp: c3 ? 25 : 0,
    });

    const c4 = shareMode === 'anyone_view';
    if (c4) score += 25;
    checks.push({
      q: '4. Сыртқы аудиторияға қолжетімділік режимі',
      a: shareMode,
      c: 'anyone_view',
      ok: c4,
      xp: c4 ? 25 : 0,
    });

    const passed = score >= 75;
    const feedback = passed
      ? `Жарайсыз! SlideCraft Lab сәтті аяқталды (${score}/100). Презентация мультимедиялық деңгейге жетті!`
      : `Нәтиже: ${score}/100. Өту шегі — 75%. Қате баптауларды қайта тексеріңіз.`;

    setResult({ score, passed, feedback });
    onComplete({
      workKey: 'm3_sim_34',
      title: '3.4 · SlideCraft Lab: Мультимедиялық презентация тренажері',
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
            Виртуалды зертхана · SlideCraft Lab (m3_sim_34)
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d]">
            Шикі статикалық слайдты мультимедиялық деңгейге жеткізіңіз
          </h3>
        </div>
        <span className="px-3 py-1 rounded-lg bg-blue-50 border border-blue-200 text-xs font-extrabold text-blue-800">
          Өту шегі: 75/100
        </span>
      </div>

      {/* Live Slide Preview */}
      <div
        className={`rounded-xl border-2 p-4 transition-colors ${
          bgStyle === 'texture_contrast'
            ? 'border-blue-400 bg-gradient-to-br from-slate-50 to-blue-50'
            : bgStyle === 'busy_unreadable'
              ? 'border-rose-300 bg-gradient-to-r from-amber-300 via-rose-300 to-purple-300'
              : 'border-slate-200 bg-white'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
              Слайд алдын ала қарау (2-слайд → 5-слайд)
            </div>
            <div className="text-base font-extrabold text-[#0f1b4d]">
              Заманауи ІТ-технологиялар
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border ${
                  navLink === 'slide_link'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-600 border-slate-300'
                }`}
              >
                <Link2 className="w-3 h-3" />
                {navLink === 'slide_link' ? 'Батырма → 5-слайдқа өту' : 'Өту батырмасы бапталмаған'}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border ${
                  videoEmbed === 'youtube_embed'
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-white text-slate-600 border-slate-300'
                }`}
              >
                <Play className="w-3 h-3" />
                {videoEmbed === 'youtube_embed' ? 'YouTube бейнесі кіріктірілді' : 'Тек мәтіндік сілтеме'}
              </span>
            </div>
          </div>
          <span
            className={`px-3 py-1 rounded-lg text-xs font-extrabold border ${
              shareMode === 'anyone_view'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-amber-50 border-amber-300 text-amber-800'
            }`}
          >
            {shareMode === 'anyone_view' ? '🌐 Барлығына көруге ашық' : '🔒 Шектелген қолжетімділік'}
          </span>
        </div>
      </div>

      {/* 4 Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50/60">
          <div className="text-xs font-extrabold text-[#0f1b4d] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            1) Текстуралық фон және контраст
          </div>
          <select
            value={bgStyle}
            onChange={(e) => setBgStyle(e.target.value as 'none' | 'texture_contrast' | 'busy_unreadable')}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
          >
            <option value="none">Таңдаңыз...</option>
            <option value="texture_contrast">Жеңіл текстура + жоғары контрастты мәтін</option>
            <option value="busy_unreadable">Тым жарқын шұбар фон (мәтін көрінбейді)</option>
          </select>
        </div>

        <div className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50/60">
          <div className="text-xs font-extrabold text-[#0f1b4d] flex items-center gap-1.5">
            <Link2 className="w-3.5 h-3.5 text-emerald-600" />
            2) Өту батырмасы (Гиперсілтеме)
          </div>
          <select
            value={navLink}
            onChange={(e) => setNavLink(e.target.value as 'none' | 'slide_link' | 'broken')}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
          >
            <option value="none">Таңдаңыз...</option>
            <option value="slide_link">Осы презентациядағы слайдқа байлау (5-слайд)</option>
            <option value="broken">Қарапайым мәтін ретінде қалдыру</option>
          </select>
        </div>

        <div className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50/60">
          <div className="text-xs font-extrabold text-[#0f1b4d] flex items-center gap-1.5">
            <Play className="w-3.5 h-3.5 text-rose-600" />
            3) Бейнеролик қосу
          </div>
          <select
            value={videoEmbed}
            onChange={(e) => setVideoEmbed(e.target.value as 'none' | 'youtube_embed' | 'plain_url')}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
          >
            <option value="none">Таңдаңыз...</option>
            <option value="youtube_embed">YouTube қорынан слайдқа тікелей кіріктіру</option>
            <option value="plain_url">Тек сілтеме мәтінін қою</option>
          </select>
        </div>

        <div className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50/60">
          <div className="text-xs font-extrabold text-[#0f1b4d] flex items-center gap-1.5">
            <Share2 className="w-3.5 h-3.5 text-purple-600" />
            4) Сыртқы аудиторияға жариялау
          </div>
          <select
            value={shareMode}
            onChange={(e) => setShareMode(e.target.value as 'none' | 'anyone_view' | 'restricted')}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
          >
            <option value="none">Таңдаңыз...</option>
            <option value="anyone_view">Сілтемесі бар кез келген пайдаланушы — Қарап шығу</option>
            <option value="restricted">Шектелген (тек мен аша аламын)</option>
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
   5. DIAGNOSTICS 5.1: EXPLODED VIEW — GOOGLE SLIDES INTERACTIVE ARCHITECTURE
   ============================================================================ */
export function SlidesArchInspector3D({
  activeId,
  onSelect,
}: {
  activeId: string;
  onSelect: (hs: HotspotSpec) => void;
}) {
  const [faultMode, setFaultMode] = useState(false);

  const layers = [
    { hs: LESSON34_HOTSPOTS[0], fill: '#f8fafc', stroke: '#475569', badge: 'Фон / Үлгі' },
    { hs: LESSON34_HOTSPOTS[1], fill: '#eff6ff', stroke: '#2563eb', badge: 'Навигация' },
    { hs: LESSON34_HOTSPOTS[2], fill: '#fffbeb', stroke: '#d97706', badge: 'YouTube' },
    { hs: LESSON34_HOTSPOTS[3], fill: '#ecfdf5', stroke: '#059669', badge: 'Chrome / 3 рөл' },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm font-extrabold text-[#0f1b4d]">
          Exploded View: «Google Презентацияның интерактивті архитектурасы» (4 қабат)
        </div>
        <button
          type="button"
          onClick={() => setFaultMode((v) => !v)}
          className={`px-3 py-1 rounded-lg text-xs font-extrabold border cursor-pointer ${
            faultMode
              ? 'bg-rose-600 text-white border-rose-600'
              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
          }`}
        >
          {faultMode ? 'Ақау: Қолжетімділік жабық (қызыл)' : 'Гиперсілтеме траекториясы: Жасыл'}
        </button>
      </div>

      <svg viewBox="0 0 600 280" className="w-full h-auto rounded-xl border border-slate-200 bg-white">
        <line
          x1="300"
          y1="26"
          x2="300"
          y2="254"
          stroke={faultMode ? '#dc2626' : '#059669'}
          strokeWidth="4"
          strokeDasharray={faultMode ? '8 6' : undefined}
        />
        {layers.map((layer, idx) => {
          const y = 20 + idx * 62;
          const isActive = activeId === layer.hs.id;
          const stroke = faultMode && idx === 3 ? '#dc2626' : isActive ? layer.stroke : '#cbd5e1';
          const fill = faultMode && idx === 3 ? '#fef2f2' : layer.fill;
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
              <circle cx="26" cy="24" r="9" fill={faultMode && idx === 3 ? '#dc2626' : layer.stroke} />
              <text x="46" y="21" fontSize="12.5" fontWeight="800" fill="#0f1b4d">
                {layer.hs.title}
              </text>
              <text x="46" y="37" fontSize="10.5" fill="#475569">
                {layer.hs.status}
              </text>
              <rect x="385" y="13" width="110" height="22" rx="6" fill="#ffffff" stroke={stroke} strokeWidth="1" />
              <text x="440" y="28" textAnchor="middle" fontSize="10" fontWeight="800" fill={faultMode && idx === 3 ? '#dc2626' : layer.stroke}>
                {layer.badge}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
