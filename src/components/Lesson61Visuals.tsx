import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  CheckCircle2,
  Grid,
  Layout,
  Palette,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import type { HotspotSpec } from '../data/lesson11Content';
import { LESSON61_HOTSPOTS } from '../data/lesson61Content';
import type { WorkAnswerItem } from '../types/curriculum';

const detectSoftwareGl = (): boolean => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
};

/* ============================================================================
   1. THREE.JS 3D SCENE: "GOOD DESIGN" 3 PILLARS PYRAMID & 6 ELEMENTS (WHITE)
   ============================================================================ */

const PILLAR_FOCUS = [
  {
    id: 'all',
    title: 'Барлық 3 тірек + 6 элемент',
    desc: 'Жақсы дизайн үш тірекке сүйенеді: Ыңғайлылық (қатесіздік, көлем, көрнекілік), Қарапайымдылық (таңдау, сапа, үзінді, икемділік) және Көркемдік (тартымдылық, жаңару). Негізінде дизайнның 6 элементі орналасқан.',
  },
  {
    id: 'usability',
    title: '1. Ыңғайлылық',
    desc: 'Қатесіздік (қатені болдырмау және түзету), Көлем (ақпарат көлеміне сай таңдау) және Көрнекілік (нысан формасы оның қызметін табиғи түрде түсіндіреді).',
  },
  {
    id: 'simplicity',
    title: '2. Қарапайымдылық',
    desc: 'Таңдау (ең қарапайым сапалы нұсқа), Сапа (артық сілтемелерді алып тастау), Үзінді (есте сақтау үшін қысқа бөліктерге бөлу) және Икемділік (алдын ала алгоритм).',
  },
  {
    id: 'aesthetics',
    title: '3. Көркемдік',
    desc: 'Тартымдылық (дизайн ең алдымен өз қызметін ойластырылған түрде атқаруы тиіс) және Жаңару (жүйелі толықтырылуы даму мен жылдамдық әсерін береді).',
  },
];

export function DesignPillars3DScene() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [focus, setFocus] = useState<'all' | 'usability' | 'simplicity' | 'aesthetics'>('all');
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const pyramidRef = useRef<THREE.Group | null>(null);
  const reqRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = el.clientWidth || 720;
    const height = 380;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 3.8, 7.6);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(0xffffff, 0xe2e8f0, 1.15);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xffffff, 1.2);
    dir.position.set(5, 9, 6);
    dir.castShadow = !isSoftwareGl;
    dir.shadow.mapSize.set(1024, 1024);
    scene.add(dir);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minDistance = 4.0;
    controls.maxDistance = 14;
    controls.target.set(0, 1.2, 0);
    controls.update();
    controlsRef.current = controls;

    // White base studio
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(8.0, 8.0, 0.08, 48),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9, metalness: 0 })
    );
    floor.position.y = -0.04;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(11, 14, 0xcbd5e1, 0xe2e8f0);
    grid.position.y = 0.002;
    scene.add(grid);

    // Central 3-sided Good Design Pyramid (composite solid geometry)
    const pyramidGroup = new THREE.Group();

    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(2.05, 2.25, 0.24, 3),
      new THREE.MeshStandardMaterial({ color: 0x0f1b4d, roughness: 0.4, metalness: 0.35 })
    );
    plinth.position.y = 0.12;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    pyramidGroup.add(plinth);

    const baseTier = new THREE.Mesh(
      new THREE.ConeGeometry(1.85, 2.4, 3),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35, metalness: 0.2 })
    );
    baseTier.position.y = 1.44;
    baseTier.castShadow = true;
    pyramidGroup.add(baseTier);

    // 3 colored pillar ribs representing Usability, Simplicity, Aesthetics
    const ribColors = [0x10b981, 0xf59e0b, 0x7c3aed];
    for (let i = 0; i < 3; i++) {
      const angle = (i * 2 * Math.PI) / 3;
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 1.35, 0.26),
        new THREE.MeshStandardMaterial({ color: ribColors[i], roughness: 0.3, metalness: 0.3 })
      );
      pillar.position.set(Math.sin(angle) * 1.15, 0.9, Math.cos(angle) * 1.15);
      pillar.rotation.y = angle;
      pillar.castShadow = true;
      pyramidGroup.add(pillar);
    }

    // Capstone at apex
    const capstone = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.5 })
    );
    capstone.position.y = 2.85;
    capstone.castShadow = true;
    pyramidGroup.add(capstone);

    scene.add(pyramidGroup);
    pyramidRef.current = pyramidGroup;

    // 6 Design Elements orbiting the pyramid (Point/Shape, Color, Typography, Space, Scale, Texture)
    const elementConfigs = [
      { label: 'Нүкте / Фигура (X,Y,Z)', color: 0x2563eb, geom: new THREE.BoxGeometry(0.42, 0.42, 0.42) },
      { label: 'Түс (>100 реңк)', color: 0xec4899, geom: new THREE.SphereGeometry(0.26, 20, 20) },
      { label: 'Типографика', color: 0x0f172a, geom: new THREE.CylinderGeometry(0.22, 0.22, 0.5, 16) },
      { label: 'Кеңістік', color: 0x10b981, geom: new THREE.TorusGeometry(0.24, 0.08, 12, 24) },
      { label: 'Масштаб', color: 0xf59e0b, geom: new THREE.ConeGeometry(0.26, 0.54, 16) },
      { label: 'Текстура', color: 0x7c3aed, geom: new THREE.DodecahedronGeometry(0.26, 0) },
    ];

    elementConfigs.forEach((cfg, idx) => {
      const a = (idx * 2 * Math.PI) / 6 + 0.35;
      const r = 3.05;
      const ped = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.38, 0.14, 18),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 })
      );
      ped.position.set(Math.sin(a) * r, 0.07, Math.cos(a) * r);
      ped.receiveShadow = true;
      scene.add(ped);

      const mesh = new THREE.Mesh(
        cfg.geom,
        new THREE.MeshStandardMaterial({ color: cfg.color, roughness: 0.32, metalness: 0.28 })
      );
      mesh.position.set(Math.sin(a) * r, 0.55, Math.cos(a) * r);
      mesh.castShadow = true;
      scene.add(mesh);
    });

    // On-demand render scheduler
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }
    const requestRender = () => {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };
    reqRenderRef.current = requestRender;
    controls.addEventListener('change', requestRender);
    requestRender();

    const onResize = () => {
      if (!el) return;
      const w = el.clientWidth || 720;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('change', requestRender);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controls.dispose();
      envTex.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    const pyr = pyramidRef.current;
    if (!cam || !ctrl || !pyr) return;
    if (focus === 'usability') {
      pyr.rotation.y = 0;
      cam.position.set(0, 2.8, 5.4);
    } else if (focus === 'simplicity') {
      pyr.rotation.y = -(2 * Math.PI) / 3;
      cam.position.set(0, 2.8, 5.4);
    } else if (focus === 'aesthetics') {
      pyr.rotation.y = -(4 * Math.PI) / 3;
      cam.position.set(0, 2.8, 5.4);
    } else {
      pyr.rotation.y = 0.25;
      cam.position.set(0, 3.8, 7.6);
    }
    ctrl.target.set(0, 1.2, 0);
    ctrl.update();
    reqRenderRef.current?.();
  }, [focus]);

  const activeInfo = PILLAR_FOCUS.find((f) => f.id === focus) || PILLAR_FOCUS[0];

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap gap-1.5">
        {PILLAR_FOCUS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFocus(item.id as 'all' | 'usability' | 'simplicity' | 'aesthetics')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              focus === item.id
                ? 'bg-[#0f1b4d] text-white border-[#0f1b4d]'
                : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
            }`}
          >
            {item.title}
          </button>
        ))}
      </div>

      <div
        ref={containerRef}
        className="w-full h-[380px] rounded-xl border border-slate-200 bg-white overflow-hidden"
      />

      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <span className="font-bold text-[#0f1b4d]">{activeInfo.title}:</span> {activeInfo.desc}
      </div>
    </div>
  );
}

/* ============================================================================
   2. 2D VISUALIZER: RASTER vs VECTOR 500% ZOOM & FORMAT MATRIX (PURE WHITE)
   ============================================================================ */

const FORMAT_MATRIX = [
  { ext: 'BMP', type: 'Растрлық', note: 'Windows стандартты, сығусыз, өлшемі өте үлкен' },
  { ext: 'JPEG (.JPG)', type: 'Растрлық', note: 'Түрлі түсті фотоларды жоғары сығады, сапасы өзгеруі мүмкін' },
  { ext: 'GIF', type: 'Растрлық', note: 'Ақпарат жоғалмайды, аз түсті суреттер, мөлдірлік пен анимация' },
  { ext: 'TIFF', type: 'Растрлық', note: 'Полиграфияда қолданылады, көмекші қабаттарда дерек сақтайды' },
  { ext: 'PNG', type: 'Растрлық', note: 'Веб-графикада кең қолданылады, мөлдір фонды сақтайды' },
  { ext: 'WMF / EPS / CDR', type: 'Векторлық', note: 'Сызық параметрлері; кез келген масштабта сапасын жоғалтпайды' },
];

export function RasterVsVectorZoom2D() {
  const [zoomPct, setZoomPct] = useState(300);

  const pixelBlockSize = Math.max(2, Math.round((zoomPct / 100) * 4));
  const showPixels = zoomPct >= 200;

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-[#0f1b4d]">
          <Search className="w-4 h-4 text-blue-700" /> Растр (JPEG) vs Вектор (CDR / EPS) лупасы
        </div>
        <span className="text-xs font-mono font-bold text-slate-600 tabular-nums">
          Үлкейту: {zoomPct}%
        </span>
      </div>

      <label className="block space-y-1">
        <input
          type="range"
          min={100}
          max={500}
          step={25}
          value={zoomPct}
          onChange={(e) => setZoomPct(Number(e.target.value))}
          className="w-full accent-[#0f1b4d]"
        />
      </label>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
          <div className="text-xs font-bold text-rose-700">
            Растрлық графика (пиксельдер торы · JPEG/BMP)
          </div>
          <svg viewBox="0 0 220 140" className="w-full h-auto rounded-lg border border-slate-100 bg-white">
            <rect x="0" y="0" width="220" height="140" fill="#ffffff" />
            {showPixels ? (
              Array.from({ length: 12 }).map((_, r) =>
                Array.from({ length: 12 }).map((__, c) => {
                  const dx = c - 5.5;
                  const dy = r - 5.5;
                  const inCircle = dx * dx + dy * dy <= 25;
                  if (!inCircle) return null;
                  const cell = Math.min(9, Math.max(5, Math.round(pixelBlockSize * 0.48)));
                  return (
                    <rect
                      key={`${r}-${c}`}
                      x={56 + c * 9}
                      y={16 + r * 9}
                      width={cell}
                      height={cell}
                      fill="#2563eb"
                      stroke="#93c5fd"
                      strokeWidth="0.4"
                    />
                  );
                })
              )
            ) : (
              <circle cx="110" cy="70" r="44" fill="#2563eb" />
            )}
          </svg>
          <p className="text-xs text-slate-600">
            {showPixels
              ? `${zoomPct}% үлкейткенде растрлық кескін жеке пиксельдерге (баспалдақ торға) ыдырайды.`
              : '100%–175% аралығында пиксельдер тегіс көрінеді.'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
          <div className="text-xs font-bold text-emerald-700">
            Векторлық графика (сызық параметрлері · CDR/EPS)
          </div>
          <svg viewBox="0 0 220 140" className="w-full h-auto rounded-lg border border-slate-100 bg-white">
            <rect x="0" y="0" width="220" height="140" fill="#ffffff" />
            <circle
              cx="110"
              cy="70"
              r={Math.min(58, 30 + (zoomPct / 500) * 28)}
              fill="#059669"
            />
            <polygon
              points="110,36 144,98 76,98"
              fill="#ffffff"
              stroke="#0f1b4d"
              strokeWidth="2"
            />
          </svg>
          <p className="text-xs text-slate-600">
            Математикалық түзу мен қисық сызық параметрлері сақталғандықтан {zoomPct}% кезінде де жиектері мінсіз тегіс қалады.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
        <div className="text-xs font-bold text-[#0f1b4d] mb-2">
          Графикалық форматтар және түрлендірудің 4 жолы (Растр↔Вектор)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {FORMAT_MATRIX.map((fmt) => (
            <div key={fmt.ext} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2">
              <div className="text-xs font-bold text-[#0f1b4d]">
                {fmt.ext} · <span className="text-blue-700">{fmt.type}</span>
              </div>
              <div className="text-[11px] text-slate-600 mt-0.5">{fmt.note}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   3. 2.1 PRACTICAL CHECKLIST: COLLEGE IT-CENTER WEB LAYOUT MOCKUP
   ============================================================================ */

interface ChecklistSavePayload {
  workKey: string;
  title: string;
  summaryAnswer: string;
  items: WorkAnswerItem[];
  score: number;
  earnedXp: number;
}

const CHECKLIST_ITEMS_61 = [
  '1-қадам: Болашақ сайт сценарийі (мақсаты, аудиториясы, құрылымы) жазылды',
  '2-қадам: Жоба өлшемі 1000×1200 px, 72 px/inch және 15–20 px шегіністер орнатылды',
  '3-қадам: Header (логотип, телефон), Басты мәзір, Сол жақ мәзір, Мазмұн және Footer жеке қабаттарға бөлінді',
  '4-қадам: Жоба бастапқы .psd (немесе .fig) және веб-форматтарда (.png, .jpg) экспортталды',
];

export function WebLayoutChecklist61({
  onSave,
}: {
  onSave: (payload: ChecklistSavePayload) => void;
}) {
  const [checked, setChecked] = useState<boolean[]>(() => CHECKLIST_ITEMS_61.map(() => false));
  const [saved, setSaved] = useState(false);

  const count = checked.filter(Boolean).length;
  const pct = Math.round((count / CHECKLIST_ITEMS_61.length) * 100);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Layout className="w-5 h-5 text-emerald-700" />
          <h3 className="text-base font-extrabold text-[#0f1b4d]">
            Практикалық чек-парақ: IT-орталық сайт дизайн-макетін құру
          </h3>
        </div>
        <span className="text-xs font-mono font-bold text-slate-600 tabular-nums">
          {count}/{CHECKLIST_ITEMS_61.length} · {pct}%
        </span>
      </div>

      <div className="space-y-2">
        {CHECKLIST_ITEMS_61.map((label, idx) => (
          <label
            key={label}
            className={`flex items-start gap-3 rounded-xl border px-3 py-2.5 text-sm cursor-pointer transition-colors ${
              checked[idx]
                ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <input
              type="checkbox"
              checked={checked[idx]}
              onChange={() => {
                setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)));
                setSaved(false);
              }}
              className="mt-0.5 accent-emerald-600"
            />
            <span>{label}</span>
          </label>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-xs text-slate-500">
          Кемінде 3/4 қадамды орындағанда оқытушы тексеруіне жіберуге және +30 XP алуға болады.
        </p>
        <button
          type="button"
          disabled={count < 3}
          onClick={() => {
            setSaved(true);
            onSave({
              workKey: 'web_layout_61',
              title: '6.1 · Сайт дизайн-макеті (1000×1200 px) чек-парағы',
              summaryAnswer: `Орындалған қадамдар: ${count}/${CHECKLIST_ITEMS_61.length} (${pct}%)`,
              items: CHECKLIST_ITEMS_61.map((q, i) => ({
                q,
                a: checked[i] ? 'Орындалды' : 'Орындалмады',
                c: 'Орындалды',
                ok: checked[i],
                xp: checked[i] ? 7 : 0,
              })),
              score: pct,
              earnedXp: count >= 3 ? 30 : 0,
            });
          }}
          className={`px-4 py-2 rounded-xl text-sm font-bold cursor-pointer transition-colors ${
            count >= 3
              ? 'bg-[#0f1b4d] text-white hover:bg-[#1e3a8a]'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          {saved ? 'Сақталды ✓' : 'Нәтижені жіберу (+30 XP)'}
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
   4. 2.2 SIMULATOR: DESIGNAUDIT LAB (PRINCIPLES + LAYERS + FORMATS)
   ============================================================================ */

interface SimCompletePayload {
  score: number;
  passed: boolean;
  items: WorkAnswerItem[];
}

export function DesignAuditLabSim({
  onComplete,
}: {
  onComplete: (payload: SimCompletePayload) => void;
}) {
  const [palette, setPalette] = useState<'neon_flash' | 'clean_navy'>('neon_flash');
  const [chunkMode, setChunkMode] = useState<'wall' | 'chunked'>('wall');
  const [paddingPx, setPaddingPx] = useState(4);
  const [logoFmt, setLogoFmt] = useState<'BMP' | 'PNG'>('BMP');
  const [photoFmt, setPhotoFmt] = useState<'BMP' | 'JPEG'>('BMP');
  const [layersOk, setLayersOk] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  const checkAll = () => {
    const okPalette = palette === 'clean_navy';
    const okChunk = chunkMode === 'chunked';
    const okPad = paddingPx >= 15 && paddingPx <= 20;
    const okLogo = logoFmt === 'PNG';
    const okPhoto = photoFmt === 'JPEG';

    const total =
      (okPalette ? 20 : 0) +
      (okChunk ? 15 : 0) +
      (okPad ? 15 : 0) +
      (okLogo ? 15 : 0) +
      (okPhoto ? 15 : 0) +
      (layersOk ? 20 : 0);

    setScore(total);
    setSubmitted(true);
    onComplete({
      score: total,
      passed: total >= 75,
      items: [
        {
          q: 'Түс және анимация (назарды негізгі мақсаттан аудармау)',
          a: palette,
          c: 'clean_navy (таза үйлесім, жарқыл жоқ)',
          ok: okPalette,
          xp: okPalette ? 6 : 0,
        },
        {
          q: '«Үзінді» принципі және «Кеңістік» шегінісі',
          a: `${chunkMode} · ${paddingPx} px`,
          c: 'chunked · 15–20 px',
          ok: okChunk && okPad,
          xp: okChunk && okPad ? 8 : 0,
        },
        {
          q: 'Мөлдір логотип және фотосурет форматы',
          a: `Лого: ${logoFmt}, Фото: ${photoFmt}`,
          c: 'Лого: PNG, Фото: JPEG',
          ok: okLogo && okPhoto,
          xp: okLogo && okPhoto ? 8 : 0,
        },
        {
          q: 'Макеттің 5 құрылымдық қабаты (Header, Басты/Сол мәзір, Мазмұн, Footer)',
          a: layersOk ? 'Реттелді' : 'Реттелмеді',
          c: 'Реттелді',
          ok: layersOk,
          xp: layersOk ? 8 : 0,
        },
      ],
    });
  };

  const reset = () => {
    setPalette('neon_flash');
    setChunkMode('wall');
    setPaddingPx(4);
    setLogoFmt('BMP');
    setPhotoFmt('BMP');
    setLayersOk(false);
    setSubmitted(false);
    setScore(null);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-blue-700" />
          <h3 className="text-base font-extrabold text-[#0f1b4d]">
            DesignAudit Lab: Интерфейс, қабаттар және форматтар шеберханасы
          </h3>
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0f1b4d] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Қайта бастау
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div className="text-xs font-bold text-[#0f1b4d]">
            1. «Жақсы дизайн» принциптері (Көркемдік және Қарапайымдылық)
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPalette('neon_flash')}
              className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                palette === 'neon_flash'
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Ашық қызыл + жарқыл
            </button>
            <button
              type="button"
              onClick={() => setPalette('clean_navy')}
              className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                palette === 'clean_navy'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Таза палитра (алаңдатпау)
            </button>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setChunkMode('wall')}
              className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                chunkMode === 'wall'
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Тұтас ұзын мәтін
            </button>
            <button
              type="button"
              onClick={() => setChunkMode('chunked')}
              className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                chunkMode === 'chunked'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              «Үзінді» (қысқа бөліктер)
            </button>
          </div>

          <label className="block space-y-1">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Макет шегінісі («Кеңістік»):</span>
              <span className={`font-mono ${paddingPx >= 15 && paddingPx <= 20 ? 'text-emerald-700' : 'text-rose-700'}`}>
                {paddingPx} px
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={32}
              value={paddingPx}
              onChange={(e) => setPaddingPx(Number(e.target.value))}
              className="w-full accent-[#0f1b4d]"
            />
          </label>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div className="text-xs font-bold text-[#0f1b4d]">
            2. Графикалық форматтар және 5 қабатты құрастыру
          </div>
          <div className="space-y-1">
            <div className="text-xs text-slate-700 font-semibold">Логотип (мөлдір фон қажет):</div>
            <div className="flex gap-2">
              {(['BMP', 'PNG'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setLogoFmt(fmt)}
                  className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    logoFmt === fmt
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-xs text-slate-700 font-semibold">Фотогалерея (сығылған жылдам файл):</div>
            <div className="flex gap-2">
              {(['BMP', 'JPEG'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setPhotoFmt(fmt)}
                  className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    photoFmt === fmt
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLayersOk((v) => !v)}
            className={`w-full px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
              layersOk
                ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {layersOk
              ? '✓ 5 қабат жиналды: Header → Басты/Сол мәзір → Мазмұн → Footer'
              : '+ Макет қабаттарын реттеу (1000×1200 px, 72 px/inch)'}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={checkAll}
          className="px-5 py-2.5 rounded-xl bg-[#0f1b4d] text-white text-sm font-bold hover:bg-[#1e3a8a] cursor-pointer"
        >
          Макетті тексеру және бағалау
        </button>

        {submitted && score !== null && (
          <div
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold ${
              score >= 75
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-amber-300 bg-amber-50 text-amber-900'
            }`}
          >
            {score >= 75 ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
            Нәтиже: {score}/100 {score >= 75 ? '(Өтті · +30 XP)' : '(Қайталау қажет ≥ 75)'}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   5. 5.1 EXPLODED-VIEW INSPECTOR: WEBLAYOUT & GRAPHICS INSPECTOR 3D
   ============================================================================ */

export function WebLayoutInspector3D({
  activeId,
  onSelect,
}: {
  activeId: string;
  onSelect: (hs: HotspotSpec) => void;
}) {
  const [exploded, setExploded] = useState(true);
  const [bmpFault, setBmpFault] = useState(false);

  const layers = [
    { hs: LESSON61_HOTSPOTS[0], fill: '#eff6ff', stroke: '#2563eb', tag: '1000×1200 px · 15–20 px' },
    { hs: LESSON61_HOTSPOTS[1], fill: '#f5f3ff', stroke: '#7c3aed', tag: 'Header · Мәзір · Footer' },
    { hs: LESSON61_HOTSPOTS[2], fill: '#ecfdf5', stroke: '#059669', tag: 'Ыңғайлылық · Сапа' },
    { hs: LESSON61_HOTSPOTS[3], fill: '#fffbeb', stroke: bmpFault ? '#dc2626' : '#d97706', tag: 'Растр ↔ Вектор' },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-600 inline-flex items-center gap-1.5">
          <Grid className="w-3.5 h-3.5 text-blue-700" /> WebLayout & Graphics Inspector 3D (4 қабат)
        </span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            className="px-3 py-1 rounded-lg text-xs font-semibold border border-slate-200 bg-white text-[#0f1b4d] hover:bg-slate-50 cursor-pointer"
          >
            {exploded ? 'Жиыстыру' : 'Бөлшектеу (Exploded)'}
          </button>
          <button
            type="button"
            onClick={() => setBmpFault((v) => !v)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
              bmpFault
                ? 'border-rose-500 bg-rose-50 text-rose-800'
                : 'border-emerald-300 bg-emerald-50 text-emerald-800'
            }`}
          >
            {bmpFault ? 'Ақау: Логотип JPG / Ауыр BMP' : 'Таза стек (.psd + .png)'}
          </button>
        </div>
      </div>

      <svg viewBox="0 0 640 270" className="w-full h-auto rounded-xl border border-slate-200 bg-white">
        <rect x="0" y="0" width="640" height="270" fill="#ffffff" />
        <line
          x1="90"
          y1="135"
          x2="550"
          y2="135"
          stroke={bmpFault ? '#dc2626' : '#2563eb'}
          strokeWidth="3"
          strokeDasharray="7 5"
        />

        {layers.map((layer, idx) => {
          const isActive = activeId === layer.hs.id;
          const x = exploded ? 26 + idx * 150 : 75 + idx * 122;
          const y = exploded ? 56 + (idx % 2 === 0 ? 0 : 28) : 70;
          return (
            <g key={layer.hs.id} onClick={() => onSelect(layer.hs)} className="cursor-pointer">
              <rect
                x={x}
                y={y}
                width="136"
                height="136"
                rx="14"
                fill={layer.fill}
                stroke={isActive ? '#0f1b4d' : layer.stroke}
                strokeWidth={isActive ? 3.2 : 1.8}
              />
              <text x={x + 68} y={y + 34} fontSize="11" fontWeight="bold" fill={layer.stroke} textAnchor="middle">
                Қабат {idx + 1}
              </text>
              <text x={x + 68} y={y + 62} fontSize="11" fontWeight="bold" fill="#0f1b4d" textAnchor="middle">
                {layer.hs.title.replace(/^\d+\.\s*/, '').split(' ').slice(0, 2).join(' ')}
              </text>
              <text x={x + 68} y={y + 80} fontSize="10" fill="#334155" textAnchor="middle">
                {layer.hs.title.replace(/^\d+\.\s*/, '').split(' ').slice(2).join(' ')}
              </text>
              <rect x={x + 12} y={y + 100} width="112" height="22" rx="6" fill="#ffffff" stroke={layer.stroke} strokeWidth="1" />
              <text x={x + 68} y={y + 115} fontSize="9.5" fontWeight="bold" fill={layer.stroke} textAnchor="middle">
                {layer.tag}
              </text>
            </g>
          );
        })}

        <text x="320" y="250" fontSize="11" fontWeight="bold" fill={bmpFault ? '#b91c1c' : '#1d4ed8'} textAnchor="middle">
          {bmpFault
            ? 'Формат түйінінде ескерту: логотипке PNG (мөлдірлік), фотоға JPEG қолданыңыз!'
            : 'Барлық 4 дизайн қабаты үйлесімді: 1000×1200 px торы, 15–20 px шегініс, .psd/.png дайын.'}
        </text>
      </svg>
    </div>
  );
}
