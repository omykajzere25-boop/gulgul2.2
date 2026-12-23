import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  CheckCircle2,
  Gauge,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Music,
  ShieldCheck,
  Video,
  XCircle,
} from 'lucide-react';
import type { HotspotSpec } from '../data/lesson11Content';
import { LESSON62_HOTSPOTS } from '../data/lesson62Content';
import type { WorkAnswerItem } from '../types/curriculum';

type ActivePage = 'home' | 'projects' | 'news';

/* ============================================================================
   1. THREE.JS WHITE-STUDIO SOLID 3D 3-LAYER WEBSITE SKELETON
   ============================================================================ */
function WebLayersViewport({
  activePage,
  exploded,
}: {
  activePage: ActivePage;
  exploded: boolean;
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const contentGroupRef = useRef<THREE.Group | null>(null);
  const headerGroupRef = useRef<THREE.Group | null>(null);
  const footerGroupRef = useRef<THREE.Group | null>(null);
  const explodedRef = useRef(exploded);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  // Swap content card colors/bars whenever activePage changes
  useEffect(() => {
    const cg = contentGroupRef.current;
    if (!cg) return;
    const palette: Record<ActivePage, { hero: string; cardA: string; cardB: string }> = {
      home: { hero: '#2563eb', cardA: '#0284c7', cardB: '#7c3aed' },
      projects: { hero: '#0d9488', cardA: '#059669', cardB: '#2563eb' },
      news: { hero: '#d97706', cardA: '#ea580c', cardB: '#0284c7' },
    };
    const p = palette[activePage];
    const hero = cg.getObjectByName('heroCard') as THREE.Mesh | undefined;
    const cardA = cg.getObjectByName('subCardA') as THREE.Mesh | undefined;
    const cardB = cg.getObjectByName('subCardB') as THREE.Mesh | undefined;
    if (hero && hero.material instanceof THREE.MeshStandardMaterial) hero.material.color.set(p.hero);
    if (cardA && cardA.material instanceof THREE.MeshStandardMaterial) cardA.material.color.set(p.cardA);
    if (cardB && cardB.material instanceof THREE.MeshStandardMaterial) cardB.material.color.set(p.cardB);
    cg.position.z = 0.48; // brief pop forward animation
  }, [activePage]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#ffffff');

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 50);
    camera.position.set(3.8, 2.35, 6.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 3.5;
    controls.maxDistance = 12;
    controls.target.set(0, 1.55, 0);

    scene.add(new THREE.AmbientLight('#ffffff', 0.96));
    const keyLight = new THREE.DirectionalLight('#ffffff', 1.35);
    keyLight.position.set(4.5, 7.5, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#dbeafe', 0.7);
    fillLight.position.set(-4, 3, -3);
    scene.add(fillLight);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 20),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.95, metalness: 0 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(14, 28, '#cbd5e1', '#e2e8f0');
    grid.position.y = 0.002;
    scene.add(grid);

    // Solid monitor stand pedestal behind the 3 floating layers
    const frameBack = new THREE.Mesh(
      new THREE.BoxGeometry(4.4, 3.0, 0.14),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.55, metalness: 0.12 })
    );
    frameBack.position.set(0, 1.68, -0.55);
    frameBack.castShadow = true;
    frameBack.receiveShadow = true;
    scene.add(frameBack);

    const standNeck = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.65, 0.24),
      new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.4, metalness: 0.45 })
    );
    standNeck.position.set(0, 0.35, -0.62);
    standNeck.castShadow = true;
    scene.add(standNeck);

    const standBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.09, 0.9),
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.45, metalness: 0.35 })
    );
    standBase.position.set(0, 0.045, -0.55);
    standBase.receiveShadow = true;
    scene.add(standBase);

    // Layer 1: HEADER (top solid emerald slab — stays fixed across pages)
    const headerGroup = new THREE.Group();
    headerGroup.position.set(0, 2.75, 0.15);
    const headerSlab = new THREE.Mesh(
      new THREE.BoxGeometry(3.95, 0.48, 0.14),
      new THREE.MeshStandardMaterial({ color: '#10b981', roughness: 0.35, metalness: 0.12 })
    );
    headerSlab.castShadow = true;
    headerGroup.add(headerSlab);

    // Logo block (PNG indicator)
    const logoBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.26, 0.12),
      new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.25 })
    );
    logoBox.position.set(-1.48, 0, 0.1);
    headerGroup.add(logoBox);

    // 4 Navigation menu buttons
    for (let i = 0; i < 4; i++) {
      const btn = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.18, 0.1),
        new THREE.MeshStandardMaterial({ color: '#d1fae5', roughness: 0.3 })
      );
      btn.position.set(-0.2 + i * 0.62, 0, 0.1);
      headerGroup.add(btn);
    }
    scene.add(headerGroup);
    headerGroupRef.current = headerGroup;

    // Layer 2: CONTENT (middle solid white slab — updates dynamically)
    const contentGroup = new THREE.Group();
    contentGroup.position.set(0, 1.66, 0.15);
    const contentSlab = new THREE.Mesh(
      new THREE.BoxGeometry(3.95, 1.38, 0.14),
      new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.42, metalness: 0.05 })
    );
    contentSlab.castShadow = true;
    contentGroup.add(contentSlab);

    // Hero card + media slot
    const heroCard = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.66, 0.12),
      new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.32, metalness: 0.12 })
    );
    heroCard.name = 'heroCard';
    heroCard.position.set(-0.72, 0.24, 0.1);
    contentGroup.add(heroCard);

    // Right image/video card (JPEG / MP4)
    const mediaBox = new THREE.Mesh(
      new THREE.BoxGeometry(1.22, 0.66, 0.12),
      new THREE.MeshStandardMaterial({ color: '#0ea5e9', roughness: 0.32, metalness: 0.12 })
    );
    mediaBox.position.set(1.16, 0.24, 0.1);
    contentGroup.add(mediaBox);

    // Two paragraph/news cards (3–4 sentences each)
    const subCardA = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.4, 0.12),
      new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.35 })
    );
    subCardA.name = 'subCardA';
    subCardA.position.set(-0.92, -0.4, 0.1);
    contentGroup.add(subCardA);

    const subCardB = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.4, 0.12),
      new THREE.MeshStandardMaterial({ color: '#7c3aed', roughness: 0.35 })
    );
    subCardB.name = 'subCardB';
    subCardB.position.set(0.92, -0.4, 0.1);
    contentGroup.add(subCardB);

    scene.add(contentGroup);
    contentGroupRef.current = contentGroup;

    // Layer 3: FOOTER (bottom solid dark-slate slab — stays fixed across pages)
    const footerGroup = new THREE.Group();
    footerGroup.position.set(0, 0.56, 0.15);
    const footerSlab = new THREE.Mesh(
      new THREE.BoxGeometry(3.95, 0.46, 0.14),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.4, metalness: 0.25 })
    );
    footerSlab.castShadow = true;
    footerGroup.add(footerSlab);

    // Contacts block + social circles + copyright bar
    const contactBar = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.16, 0.09),
      new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.35 })
    );
    contactBar.position.set(-1.12, 0, 0.1);
    footerGroup.add(contactBar);

    for (let i = 0; i < 3; i++) {
      const dot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.08, 16),
        new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.3 })
      );
      dot.rotation.x = Math.PI / 2;
      dot.position.set(0.15 + i * 0.28, 0, 0.1);
      footerGroup.add(dot);
    }

    const copyBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.14, 0.09),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.35 })
    );
    copyBar.position.set(1.38, 0, 0.1);
    footerGroup.add(copyBar);

    scene.add(footerGroup);
    footerGroupRef.current = footerGroup;

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const targetZ = explodedRef.current ? 0.85 : 0.02;
      const targetMidZ = explodedRef.current ? 0.45 : 0.02;
      const targetFootZ = explodedRef.current ? 0.85 : 0.02;

      if (headerGroupRef.current) {
        headerGroupRef.current.position.z += (targetZ - headerGroupRef.current.position.z) * 0.1;
      }
      if (contentGroupRef.current) {
        contentGroupRef.current.position.z += (targetMidZ - contentGroupRef.current.position.z) * 0.12;
      }
      if (footerGroupRef.current) {
        footerGroupRef.current.position.z += (targetFootZ - footerGroupRef.current.position.z) * 0.1;
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      pmrem.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="w-full h-[340px] sm:h-[380px] rounded-2xl border border-slate-200 overflow-hidden bg-white"
    />
  );
}

export function WebLayers3DScene() {
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [exploded, setExploded] = useState(true);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
            3D-модель · Веб-сайттың 3 қабатты қаңқасы
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d]">
            Header — Ортаңғы бөлік (Content) — Footer
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {([
            ['home', 'Басты бет'],
            ['projects', 'Жобалар'],
            ['news', 'Жаңалықтар'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActivePage(key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                activePage === key
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 bg-white text-[#0f1b4d] hover:bg-slate-50 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" />
            {exploded ? 'Қабаттарды біріктіру' : 'Қабаттарды бөлу'}
          </button>
        </div>
      </div>

      <WebLayersViewport activePage={activePage} exploded={exploded} />

      <div className="grid sm:grid-cols-3 gap-2.5 text-xs">
        <div className="rounded-xl border border-emerald-200 bg-white p-3">
          <div className="flex items-center gap-1.5 font-extrabold text-emerald-800">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" /> Header (тұрақты)
          </div>
          <p className="text-slate-600 mt-1">Логотип (PNG) және барлық бетте қайталанатын мәзір жолы.</p>
        </div>
        <div className="rounded-xl border border-blue-200 bg-white p-3">
          <div className="flex items-center gap-1.5 font-extrabold text-blue-800">
            <span className="w-2.5 h-2.5 rounded-sm bg-blue-600 inline-block" /> Ортаңғы бөлік (динамикалық)
          </div>
          <p className="text-slate-600 mt-1">Мәзірді басқанда тек осы қабат ауысады (3–4 сөйлемдік абзацтар + медиа).</p>
        </div>
        <div className="rounded-xl border border-slate-300 bg-white p-3">
          <div className="flex items-center gap-1.5 font-extrabold text-slate-800">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-800 inline-block" /> Footer (тұрақты)
          </div>
          <p className="text-slate-600 mt-1">Байланыс деректері, әлеуметтік желі белгілері және копирайт.</p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. 2D INTERACTIVE MULTIMEDIA WEIGHT & PAGE LOAD BALANCE (WHITE BG)
   ============================================================================ */
export function MediaWeightBalance2D() {
  const [imgFmt, setImgFmt] = useState<'jpeg' | 'png' | 'heavy_raw'>('jpeg');
  const [videoFmt, setVideoFmt] = useState<'none' | 'mp4' | 'avi'>('mp4');
  const [audioFmt, setAudioFmt] = useState<'none' | 'mp3' | 'wav'>('mp3');

  const imgMB = imgFmt === 'jpeg' ? 0.6 : imgFmt === 'png' ? 2.1 : 8.5;
  const vidMB = videoFmt === 'none' ? 0 : videoFmt === 'mp4' ? 10.0 : 28.0;
  const audMB = audioFmt === 'none' ? 0 : audioFmt === 'mp3' ? 3.5 : 18.0;
  const totalMB = Number((imgMB + vidMB + audMB).toFixed(1));
  const loadSec = Number((0.4 + totalMB * 0.28).toFixed(1));

  const statusColor =
    loadSec <= 4.5
      ? { badge: 'bg-emerald-600 text-white', label: 'Жылдам (оңтайлы)', bar: 'bg-emerald-500' }
      : loadSec <= 8.5
        ? { badge: 'bg-amber-500 text-white', label: 'Орташа', bar: 'bg-amber-500' }
        : { badge: 'bg-rose-600 text-white', label: 'Тым баяу!', bar: 'bg-rose-600' };

  const barPct = Math.min(100, Math.round((loadSec / 16) * 100));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
            2D интерактивті диаграмма · Мультимедиа
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d]">
            Файл салмағы мен сайттың жүктелу жылдамдығы таразысы
          </h3>
        </div>
        <span className={`px-3 py-1 rounded-xl text-xs font-extrabold ${statusColor.badge}`}>
          {totalMB} МБ · ~{loadSec} сек ({statusColor.label})
        </span>
      </div>

      {/* Format selectors */}
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0f1b4d]">
            <ImageIcon className="w-4 h-4 text-sky-600" /> Суреттер (3 фото)
          </div>
          <div className="flex flex-col gap-1.5">
            {([
              ['jpeg', 'JPEG (0.6 МБ — жылдам)'],
              ['png', 'PNG (2.1 МБ — мөлдір фон)'],
              ['heavy_raw', 'Қысылмаған (8.5 МБ)'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setImgFmt(key)}
                className={`text-left px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  imgFmt === key
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0f1b4d]">
            <Video className="w-4 h-4 text-violet-600" /> Бейне (1 минут)
          </div>
          <div className="flex flex-col gap-1.5">
            {([
              ['none', 'Қосылмаған (0 МБ)'],
              ['mp4', 'MP4 (10 МБ — вебке сай)'],
              ['avi', 'AVI (28 МБ — тым ауыр)'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setVideoFmt(key)}
                className={`text-left px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  videoFmt === key
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0f1b4d]">
            <Music className="w-4 h-4 text-amber-600" /> Дыбыс (3 минут)
          </div>
          <div className="flex flex-col gap-1.5">
            {([
              ['none', 'Қосылмаған (0 МБ)'],
              ['mp3', 'MP3 (3.5 МБ — сығылған)'],
              ['wav', 'WAV (18 МБ — ауыр)'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setAudioFmt(key)}
                className={`text-left px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  audioFmt === key
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Visual loading bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
        <div className="flex items-center justify-between text-xs font-extrabold text-[#0f1b4d]">
          <span className="inline-flex items-center gap-1.5">
            <Gauge className="w-4 h-4 text-blue-600" /> Жүктелу уақыты индикаторы
          </span>
          <span>{loadSec} сек / 16 сек</span>
        </div>
        <div className="w-full h-4 rounded-full bg-slate-100 border border-slate-200 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${statusColor.bar}`}
            style={{ width: `${barPct}%` }}
          />
        </div>
        <div className="flex justify-between text-[11px] font-semibold text-slate-500">
          <span>Жылдам (0–4.5 сек)</span>
          <span>Орташа (4.5–8.5 сек)</span>
          <span>Баяу (&gt; 8.5 сек)</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   3. PRACTICAL TASK 1 CHECKLIST / PASSPORT (LESSON 6.2)
   ============================================================================ */
export function WebSitePassport62({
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
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [siteUrl, setSiteUrl] = useState('');
  const [saved, setSaved] = useState(false);

  const reqs = [
    { id: 'sitemap5', label: '5 беттік сайт картасы дайындалды (Басты бет, Клуб туралы, Жобалар, Жаңалықтар, Байланыстар)' },
    { id: 'hdr_ftr', label: 'Барлық бетте Header (PNG логотип + мәзір) және Footer (байланыс + копирайт) бар' },
    { id: 'home5', label: 'Басты беттің 5 сипаттамасы (ақпараттылық, аудитория, құнды ұсыныс, ыңғайлылық, әрекетке шақыру) орындалды' },
    { id: 'text34', label: 'Мәтіндер 3–4 сөйлемдік абзацтарға бөлініп, ішкі сілтемелер қойылды' },
    { id: 'media_opt', label: 'Фотолар JPEG, логотип PNG, бейне MP4, аудио MP3 форматында оңтайландырылды' },
  ];

  const doneCount = reqs.filter((r) => checks[r.id]).length;
  const pct = Math.round((doneCount / reqs.length) * 100);

  const handleSave = () => {
    const items: WorkAnswerItem[] = reqs.map((r) => ({
      q: r.label,
      a: checks[r.id] ? 'Орындалды' : 'Орындалмады',
      c: 'Орындалуы тиіс',
      ok: !!checks[r.id],
      xp: checks[r.id] ? 6 : 0,
    }));
    if (siteUrl.trim()) {
      items.push({ q: 'Сайт сілтемесі / PDF-паспорт атауы', a: siteUrl.trim(), ok: true });
    }
    onSave({
      workKey: 'web_proj_62',
      title: '6.2 · Колледж IT-клубы сайтының паспорты',
      summaryAnswer: `Чек-парақ: ${doneCount}/${reqs.length} (${pct}%)`,
      items,
      score: pct,
      earnedXp: doneCount === reqs.length ? 30 : Math.round((doneCount / reqs.length) * 30),
    });
    setSaved(true);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
            Практикум 2.1 · Жоба паспорты
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d]">
            Колледж IT-клубының веб-сайт макеті чек-парағы
          </h3>
        </div>
        <span className="px-3 py-1 rounded-xl text-xs font-extrabold border border-blue-200 bg-blue-50 text-blue-800">
          {doneCount}/{reqs.length} ({pct}%)
        </span>
      </div>

      <div className="space-y-2">
        {reqs.map((r) => {
          const active = !!checks[r.id];
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                setSaved(false);
                setChecks((prev) => ({ ...prev, [r.id]: !prev[r.id] }));
              }}
              className={`w-full text-left flex items-start gap-2.5 p-3 rounded-xl border transition-colors cursor-pointer ${
                active
                  ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950'
                  : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              {active ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <span className="w-4 h-4 rounded-full border-2 border-slate-300 shrink-0 mt-0.5" />
              )}
              <span className="text-xs sm:text-sm font-medium leading-snug">{r.label}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-[#0f1b4d]">
          Жарияланған сайт сілтемесі немесе PDF-паспорт атауы:
        </label>
        <input
          type="text"
          value={siteUrl}
          onChange={(e) => {
            setSaved(false);
            setSiteUrl(e.target.value);
          }}
          placeholder="Мысалы: Тегі_Топ_6.2_Сайт.pdf немесе https://..."
          className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm text-[#0f1b4d] bg-white focus:outline-none focus:border-blue-500"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="text-xs text-slate-600">
          Барлығы орындалғанда: <strong>+30 XP</strong> және оқытушыға жіберіледі.
        </span>
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4" />
          {saved ? 'Сақталды ✓' : 'Паспортты сақтау'}
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
   4. VIRTUAL LAB SIMULATOR: «WebStruct & Media Optimizer»
   ============================================================================ */
export function WebStructMediaSim({
  onComplete,
}: {
  onComplete: (result: { score: number; passed: boolean; items: WorkAnswerItem[] }) => void;
}) {
  const [logoFile, setLogoFile] = useState<'logo.jpg' | 'logo.png'>('logo.jpg');
  const [hasFooter, setHasFooter] = useState(false);

  const [textSplit, setTextSplit] = useState<'wall12' | 'para3'>('wall12');
  const [hasInternalLink, setHasInternalLink] = useState(false);

  const [videoFile, setVideoFile] = useState<'avi' | 'mp4'>('avi');
  const [audioFile, setAudioFile] = useState<'wav' | 'mp3'>('wav');

  const [homeTraits, setHomeTraits] = useState<Record<string, boolean>>({
    info: true,
    audience: false,
    offer: false,
    usability: true,
    cta: false,
  });

  const [result, setResult] = useState<{ score: number; passed: boolean } | null>(null);

  const speedPct =
    (logoFile === 'logo.png' ? 15 : 5) +
    (videoFile === 'mp4' ? 50 : 15) +
    (audioFile === 'mp3' ? 35 : 10);

  const traitsCount = Object.values(homeTraits).filter(Boolean).length;

  const evaluate = () => {
    const step1Ok = logoFile === 'logo.png' && hasFooter;
    const step2Ok = textSplit === 'para3' && hasInternalLink;
    const step3Ok = videoFile === 'mp4' && audioFile === 'mp3';
    const step4Ok = traitsCount === 5;

    const score =
      (step1Ok ? 25 : 0) +
      (step2Ok ? 25 : 0) +
      (step3Ok ? 30 : 0) +
      (step4Ok ? 20 : 0);
    const passed = score >= 75;

    const items: WorkAnswerItem[] = [
      {
        q: '1. Header және Footer жинақтауы',
        a: `Логотип: ${logoFile} · Footer (© 2026): ${hasFooter ? 'Иә' : 'Жоқ'}`,
        c: 'logo.png (мөлдір фон) + Footer байланыс/копирайт',
        ok: step1Ok,
        xp: step1Ok ? 25 : 0,
      },
      {
        q: '2. Контент стандарты (3–4 сөйлемдік абзацтар + сілтеме)',
        a: `${textSplit === 'para3' ? '3 абзацқа бөлінді' : '12 сөйлем тұтас'} · Сілтеме: ${
          hasInternalLink ? 'Бар' : 'Жоқ'
        }`,
        c: '3–4 сөйлемдік абзацтар + ішкі сілтеме',
        ok: step2Ok,
        xp: step2Ok ? 25 : 0,
      },
      {
        q: '3. Мультимедиа форматтарын оңтайландыру',
        a: `Бейне: .${videoFile} · Дыбыс: .${audioFile}`,
        c: '.mp4 және .mp3',
        ok: step3Ok,
        xp: step3Ok ? 30 : 0,
      },
      {
        q: '4. Басты беттің 5 сипаттамасы',
        a: `${traitsCount}/5 сипаттама қосылды`,
        c: 'Барлық 5 сипаттама',
        ok: step4Ok,
        xp: step4Ok ? 20 : 0,
      },
    ];

    setResult({ score, passed });
    onComplete({ score, passed, items });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
            WebStruct & Media Optimizer · Өту шегі: 75/100
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d]">
            Сайт қаңқасын жинақтап, медиа форматтарды оңтайландырыңыз
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg text-xs font-bold border border-slate-200 bg-white text-[#0f1b4d]">
            Жылдамдық: {speedPct}%
          </span>
          {result && (
            <span
              className={`px-3 py-1 rounded-xl text-xs font-extrabold ${
                result.passed ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
              }`}
            >
              {result.score}/100 · {result.passed ? 'Өтті ✓' : 'Қайталау қажет'}
            </span>
          )}
        </div>
      </div>

      {/* Header/Content/Footer live preview */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div
          className={`px-4 py-2.5 flex items-center justify-between text-xs font-bold ${
            logoFile === 'logo.png'
              ? 'bg-emerald-600 text-white'
              : 'bg-emerald-600 text-white'
          }`}
        >
          <span
            className={`px-2 py-0.5 rounded font-extrabold ${
              logoFile === 'logo.png'
                ? 'bg-transparent border border-white/60 text-white'
                : 'bg-white text-slate-900'
            }`}
          >
            {logoFile === 'logo.png' ? 'LOGO.PNG (мөлдір)' : 'LOGO.JPG (ақ фон!)'}
          </span>
          <span>Басты бет · Жобалар · Жаңалықтар · Байланыс</span>
        </div>
        <div className="p-4 text-xs text-slate-700 space-y-2 bg-white">
          <div className="font-extrabold text-[#0f1b4d]">
            {textSplit === 'para3'
              ? '3–4 сөйлемнен тұратын 3 қысқа абзац (оқуға жеңіл)'
              : '12 сөйлемнен тұратын үзіліссіз ұзақ мәтін қабырғасы...'}
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="px-2 py-0.5 rounded border border-slate-200 bg-slate-50 font-semibold">
              Бейне: .{videoFile}
            </span>
            <span className="px-2 py-0.5 rounded border border-slate-200 bg-slate-50 font-semibold">
              Дыбыс: .{audioFile}
            </span>
            {hasInternalLink && (
              <span className="px-2 py-0.5 rounded border border-blue-200 bg-blue-50 text-blue-700 font-semibold">
                → Ішкі сілтеме белсенді
              </span>
            )}
          </div>
        </div>
        <div className="px-4 py-2 bg-slate-800 text-slate-200 text-[11px] flex justify-between">
          <span>{hasFooter ? '© 2026 IT-Клуб · info@college.kz' : 'Footer толтырылмаған!'}</span>
          <span>{traitsCount}/5 сипаттама</span>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Step 1 */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="text-xs font-extrabold text-[#0f1b4d]">
            1. Header және Footer (+25 балл)
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setLogoFile('logo.jpg')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                logoFile === 'logo.jpg'
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              logo.jpg
            </button>
            <button
              type="button"
              onClick={() => setLogoFile('logo.png')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                logoFile === 'logo.png'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              logo.png (мөлдір фон)
            </button>
          </div>
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={hasFooter}
              onChange={(e) => setHasFooter(e.target.checked)}
              className="accent-emerald-600"
            />
            Footer-ге байланыс және авторлық құқық (© 2026) қосу
          </label>
        </div>

        {/* Step 2 */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="text-xs font-extrabold text-[#0f1b4d]">
            2. Контент құрылымы (+25 балл)
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTextSplit('wall12')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                textSplit === 'wall12'
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              12 сөйлем тұтас
            </button>
            <button
              type="button"
              onClick={() => setTextSplit('para3')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                textSplit === 'para3'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              3–4 сөйлем × 3 абзац
            </button>
          </div>
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={hasInternalLink}
              onChange={(e) => setHasInternalLink(e.target.checked)}
              className="accent-blue-600"
            />
            Абзац ішіне басқа бетке өтетін сілтеме қосу
          </label>
        </div>

        {/* Step 3 */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="text-xs font-extrabold text-[#0f1b4d]">
            3. Мультимедиа форматтары (+30 балл)
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setVideoFile('avi')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                videoFile === 'avi'
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              video_1min.avi
            </button>
            <button
              type="button"
              onClick={() => setVideoFile('mp4')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                videoFile === 'mp4'
                  ? 'bg-violet-600 text-white border-violet-600'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              video_1min.mp4
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setAudioFile('wav')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                audioFile === 'wav'
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              audio.wav
            </button>
            <button
              type="button"
              onClick={() => setAudioFile('mp3')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                audioFile === 'mp3'
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              audio.mp3
            </button>
          </div>
        </div>

        {/* Step 4 */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
          <div className="text-xs font-extrabold text-[#0f1b4d]">
            4. Басты беттің 5 сипаттамасы (+20 балл)
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-xs">
            {([
              ['info', 'Ақпараттылық'],
              ['audience', 'Мақсатты аудитория'],
              ['offer', 'Құнды ұсыныс'],
              ['usability', 'Ыңғайлылық'],
              ['cta', 'Әрекетке шақыру'],
            ] as const).map(([key, label]) => (
              <label key={key} className="flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!homeTraits[key]}
                  onChange={(e) =>
                    setHomeTraits((prev) => ({ ...prev, [key]: e.target.checked }))
                  }
                  className="accent-blue-600"
                />
                {label}
              </label>
            ))}
          </div>
        </div>
      </div>

      {result && (
        <div
          className={`rounded-xl border p-3.5 flex items-start gap-2.5 text-xs ${
            result.passed
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          {result.passed ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          )}
          <div>
            <strong>Нәтиже: {result.score}/100 балл.</strong>{' '}
            {result.passed
              ? 'WebStruct & Media Optimizer сәтті аяқталды (+30 XP)! Нәтиже оқытушыға жіберілді.'
              : 'Өту шегі — 75 балл. logo.png, Footer, 3–4 сөйлемдік абзац, сілтеме, .mp4/.mp3 және 5 сипаттаманы тексеріңіз.'}
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={evaluate}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-extrabold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
        >
          <LayoutTemplate className="w-4 h-4" />
          Сайтты тексеру және бағалау
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
   5. DIGITAL DIAGNOSTICS 4-NODE INSPECTOR: «WebAnatomy 3D Inspector»
   ============================================================================ */
export function WebAnatomyInspector3D({
  activeId,
  onSelect,
}: {
  activeId: string;
  onSelect: (hs: HotspotSpec) => void;
}) {
  const nodes = [
    { hs: LESSON62_HOTSPOTS[0], x: 30, y: 28, color: '#10b981', tag: 'Логотип · Мәзір · HTML/XML Sitemap' },
    { hs: LESSON62_HOTSPOTS[1], x: 340, y: 28, color: '#2563eb', tag: '3–4 сөйлем · Сілтемелер · Жаңалықтар' },
    { hs: LESSON62_HOTSPOTS[2], x: 30, y: 150, color: '#7c3aed', tag: 'JPEG/PNG/GIF · MP4 · MP3' },
    { hs: LESSON62_HOTSPOTS[3], x: 340, y: 150, color: '#334155', tag: 'Байланыс · Әлеуметтік желі · ©' },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
      <div className="flex items-center gap-2 text-xs font-extrabold text-[#0f1b4d]">
        <Globe className="w-4 h-4 text-blue-600" />
        Интерактивті сызба: «WebAnatomy 3D Inspector» (түйінді басыңыз)
      </div>

      <svg
        viewBox="0 0 610 265"
        className="w-full rounded-xl border border-slate-200 bg-white"
      >
        <line x1="270" y1="74" x2="340" y2="74" stroke="#94a3b8" strokeWidth="2.5" />
        <line x1="150" y1="120" x2="150" y2="150" stroke="#94a3b8" strokeWidth="2.5" />
        <line x1="460" y1="120" x2="460" y2="150" stroke="#94a3b8" strokeWidth="2.5" />
        <line x1="270" y1="196" x2="340" y2="196" stroke="#94a3b8" strokeWidth="2.5" />

        {nodes.map(({ hs, x, y, color, tag }) => {
          const isActive = activeId === hs.id;
          return (
            <g
              key={hs.id}
              onClick={() => onSelect(hs)}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={x}
                y={y}
                width="240"
                height="92"
                rx="14"
                fill={isActive ? '#eff6ff' : '#ffffff'}
                stroke={isActive ? color : '#cbd5e1'}
                strokeWidth={isActive ? 3 : 1.5}
              />
              <rect x={x + 14} y={y + 14} width="12" height="12" rx="4" fill={color} />
              <text x={x + 34} y={y + 24} fontSize="11" fontWeight="800" fill="#0f1b4d">
                {hs.badge}
              </text>
              <text x={x + 14} y={y + 49} fontSize="12" fontWeight="700" fill="#0f1b4d">
                {hs.title.slice(0, 32)}
              </text>
              <text x={x + 14} y={y + 70} fontSize="10.5" fontWeight="600" fill="#475569">
                {tag}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap gap-2">
        {LESSON62_HOTSPOTS.map((hs) => (
          <button
            key={hs.id}
            type="button"
            onClick={() => onSelect(hs)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              activeId === hs.id
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-[#0f1b4d] border-slate-200 hover:bg-slate-50'
            }`}
          >
            {hs.title}
          </button>
        ))}
      </div>
    </div>
  );
}
