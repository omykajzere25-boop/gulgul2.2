import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Film,
  Image as ImageIcon,
  Music,
  Pause,
  Play,
  Scissors,
  ShieldCheck,
  Type,
  XCircle,
} from 'lucide-react';
import type { HotspotSpec } from '../data/lesson11Content';
import { LESSON42_HOTSPOTS } from '../data/lesson42Content';
import type { WorkAnswerItem } from '../types/curriculum';

/* ============================================================================
   1. THREE.JS WHITE-STUDIO SOLID 3D MULTI-LAYER TIMELINE MODEL
   ============================================================================ */
function TimelineThreeViewport({ playing }: { playing: boolean }) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const playingRef = useRef(playing);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 340;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#ffffff');

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 45);
    camera.position.set(0.15, 2.55, 6.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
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
    controls.minDistance = 3.2;
    controls.maxDistance = 11;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.target.set(0, 0.72, 0);

    // Bright studio lights
    scene.add(new THREE.AmbientLight('#ffffff', 0.92));
    const keyLight = new THREE.DirectionalLight('#ffffff', 1.35);
    keyLight.position.set(3.2, 6.0, 4.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#dbeafe', 0.7);
    fillLight.position.set(-3.6, 2.4, -2.5);
    scene.add(fillLight);

    // Pure white studio floor + crisp subtle grid
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.94, metalness: 0 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(12, 24, '#cbd5e1', '#e2e8f0');
    grid.position.y = 0.002;
    scene.add(grid);

    // Solid pedestal base representing the editor timeline dock
    const dock = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 0.14, 2.2),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.55, metalness: 0.08 })
    );
    dock.position.set(0, 0.07, 0);
    dock.receiveShadow = true;
    dock.castShadow = true;
    scene.add(dock);

    // Layer 3 (Bottom): Audio waveform bars (amber/orange solid bars)
    const audioBase = new THREE.Mesh(
      new THREE.BoxGeometry(6.7, 0.18, 0.48),
      new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.45, metalness: 0.05 })
    );
    audioBase.position.set(0, 0.23, 0.58);
    audioBase.receiveShadow = true;
    scene.add(audioBase);

    for (let i = 0; i < 28; i++) {
      const h = 0.14 + Math.abs(Math.sin(i * 0.75)) * 0.24 + (i % 3 === 0 ? 0.08 : 0);
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, h, 0.24),
        new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.32, metalness: 0.15 })
      );
      bar.position.set(-3.1 + i * 0.23, 0.32 + h / 2, 0.58);
      bar.castShadow = true;
      scene.add(bar);
    }

    // Layer 1 (Middle): Video (3) & Images (4) storyboard track
    const items: { w: number; col: string; isVideo: boolean }[] = [
      { w: 0.58, col: '#0284c7', isVideo: false }, // Img 1 (start)
      { w: 1.25, col: '#2563eb', isVideo: true },  // Video 1
      { w: 0.58, col: '#0284c7', isVideo: false }, // Img 2
      { w: 0.58, col: '#0284c7', isVideo: false }, // Img 3
      { w: 1.25, col: '#2563eb', isVideo: true },  // Video 2
      { w: 1.15, col: '#1d4ed8', isVideo: true },  // Video 3
      { w: 0.58, col: '#0284c7', isVideo: false }, // Img 4 (end)
    ];

    let curX = -3.32;
    items.forEach((it, idx) => {
      const h = it.isVideo ? 0.62 : 0.44;
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(it.w, h, 0.54),
        new THREE.MeshStandardMaterial({ color: it.col, roughness: 0.3, metalness: 0.15 })
      );
      box.position.set(curX + it.w / 2, 0.14 + h / 2, -0.05);
      box.castShadow = true;
      scene.add(box);

      // Emerald solid transition connector between clips
      if (idx < items.length - 1) {
        const trans = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.11, 0.62, 16),
          new THREE.MeshStandardMaterial({ color: '#10b981', roughness: 0.28, metalness: 0.2 })
        );
        trans.position.set(curX + it.w + 0.055, 0.46, -0.05);
        trans.rotation.x = Math.PI / 2;
        trans.castShadow = true;
        scene.add(trans);
      }
      curX += it.w + 0.11;
    });

    // Layer 2 (Back/Top): Opening & Closing Title blocks (violet solid blocks)
    const startTitle = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.34, 0.38),
      new THREE.MeshStandardMaterial({ color: '#7c3aed', roughness: 0.3, metalness: 0.18 })
    );
    startTitle.position.set(-2.78, 1.05, -0.62);
    startTitle.castShadow = true;
    scene.add(startTitle);

    const endTitle = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.34, 0.38),
      new THREE.MeshStandardMaterial({ color: '#6d28d9', roughness: 0.3, metalness: 0.18 })
    );
    endTitle.position.set(2.68, 1.05, -0.62);
    endTitle.castShadow = true;
    scene.add(endTitle);

    // Solid support rail behind titles
    const titleRail = new THREE.Mesh(
      new THREE.BoxGeometry(6.7, 0.08, 0.14),
      new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.45 })
    );
    titleRail.position.set(0, 1.05, -0.62);
    scene.add(titleRail);

    // Playhead indicator needle
    const playhead = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 1.5, 1.85),
      new THREE.MeshStandardMaterial({
        color: '#dc2626',
        emissive: '#ef4444',
        emissiveIntensity: 0.25,
        roughness: 0.25,
      })
    );
    playhead.position.set(-3.3, 0.85, 0);
    playhead.castShadow = true;
    scene.add(playhead);

    let rafId = 0;
    let progress = 0;
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      controls.update();
      if (playingRef.current) {
        progress = (progress + 0.0028) % 1;
        playhead.position.x = -3.3 + progress * 6.6;
      }
      renderer.render(scene, camera);
    };
    animate();

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 340;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      pmrem.dispose();
      envTex.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="w-full h-[330px] rounded-2xl overflow-hidden bg-white" />;
}

export function Timeline3DScene() {
  const [playing, setPlaying] = useState(true);

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
            3D Студия · Көпқабатты бейнемонтаж архитектурасы
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
            Уақыт шкаласының 3 қабатты 3D-моделі (00:00 – 03:20 / 200 сек макс.)
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Сахнаны тінтуірмен бұрап көріңіз: 1-қабат — 3 бейне + 4 сурет + өтулер; 2-қабат — бастапқы/соңғы титрлер; 3-қабат — дыбыстық толқын.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-bold flex items-center gap-2 hover:bg-slate-800 cursor-pointer"
        >
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {playing ? 'Алдын ала қарауды тоқтату' : 'Ойнатуды қосу'}
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <TimelineThreeViewport playing={playing} />
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-3.5 text-xs">
          <div className="font-extrabold text-blue-900 flex items-center gap-1.5">
            <Film className="w-4 h-4" /> 1-қабат: Кадрлау
          </div>
          <p className="text-blue-800 mt-1">3 бейне + 4 сурет (басында, арасында, соңында) + жасыл өту нүктелері.</p>
        </div>
        <div className="rounded-2xl border border-purple-200 bg-purple-50 p-3.5 text-xs">
          <div className="font-extrabold text-purple-900 flex items-center gap-1.5">
            <Type className="w-4 h-4" /> 2-қабат: Титрлер
          </div>
          <p className="text-purple-800 mt-1">Басында — атауы; соңында — аты-жөні, тобы, күн-уақыт, дыбыс атауы.</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs">
          <div className="font-extrabold text-amber-900 flex items-center gap-1.5">
            <Music className="w-4 h-4" /> 3-қабат: Дыбыс
          </div>
          <p className="text-amber-800 mt-1">Фондық әуен немесе дикторлық дауыс жолағы (≤ 200 сек).</p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. 2D WHITE-BACKGROUND VIDEO LIFECYCLE & 200s BALANCE CALCULATOR
   ============================================================================ */
const LIFECYCLE_STEPS = [
  { n: 1, title: 'Сценарий & түсіру', desc: '3 қысқа бейнефрагмент', col: '#2563eb' },
  { n: 2, title: 'Импорт & кадрлау', desc: 'Медиа кітапхана → шкала', col: '#0284c7' },
  { n: 3, title: '4 сурет & өту', desc: 'Басы, арасы, соңы', col: '#7c3aed' },
  { n: 4, title: 'Дыбыс жолағы', desc: 'Әуен / дикторлық дауыс', col: '#d97706' },
  { n: 5, title: 'Титрлер қосу', desc: 'Бастапқы + соңғы дерек', col: '#059669' },
  { n: 6, title: 'MP4 экспорт', desc: 'Тексеру → ≤ 200 сек', col: '#0f172a' },
];

export function VideoLifecycleAndBalance2D() {
  const [view, setView] = useState<'cycle' | 'balance'>('cycle');
  const [videoSec, setVideoSec] = useState(120);
  const [imageSec, setImageSec] = useState(32);
  const [transSec, setTransSec] = useState(12);
  const [titleSec, setTitleSec] = useState(18);

  const totalSec = videoSec + imageSec + transSec + titleSec;
  const overLimit = totalSec > 200;

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            2D Интерактивті сызба · Ақ фон
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
            {view === 'cycle'
              ? 'Бейнежобаның өмірлік циклі (6 қадам)'
              : '200 секундтық хронометраж балансы'}
          </h3>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setView('cycle')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              view === 'cycle' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-300'
            }`}
          >
            6 қадамдық цикл
          </button>
          <button
            type="button"
            onClick={() => setView('balance')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              view === 'balance' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-300'
            }`}
          >
            200 сек хронометраж
          </button>
        </div>
      </div>

      {view === 'cycle' ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {LIFECYCLE_STEPS.map((st, idx) => (
            <div key={st.n} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 flex items-start gap-3">
              <div
                className="w-8 h-8 rounded-xl text-white font-extrabold flex items-center justify-center shrink-0 text-xs"
                style={{ backgroundColor: st.col }}
              >
                {st.n}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1">
                  {st.title}
                  {idx < 5 && <ArrowRight className="w-3 h-3 text-slate-400" />}
                </div>
                <p className="text-xs text-slate-600 mt-0.5">{st.desc}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <div
            className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
              overLimit ? 'bg-red-50 border-red-300 text-red-900' : 'bg-emerald-50 border-emerald-300 text-emerald-900'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-extrabold">
              {overLimit ? <AlertTriangle className="w-5 h-5 text-red-600" /> : <ShieldCheck className="w-5 h-5 text-emerald-600" />}
              Жалпы ұзақтық: {totalSec} / 200 секунд
            </div>
            <span className="text-xs font-bold">
              {overLimit ? `Шектен +${totalSec - 200} сек асып кетті!` : `Қорда ${200 - totalSec} сек бар ✓`}
            </span>
          </div>

          {/* Stacked progress bar */}
          <div className="w-full h-7 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex">
            <div style={{ width: `${Math.min(100, (videoSec / 220) * 100)}%` }} className="bg-blue-600 h-full" />
            <div style={{ width: `${Math.min(100, (imageSec / 220) * 100)}%` }} className="bg-sky-500 h-full" />
            <div style={{ width: `${Math.min(100, (transSec / 220) * 100)}%` }} className="bg-emerald-500 h-full" />
            <div style={{ width: `${Math.min(100, (titleSec / 220) * 100)}%` }} className="bg-purple-600 h-full" />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {[
              { label: '3 бейнеклип', val: videoSec, set: setVideoSec, max: 180, color: 'accent-blue-600' },
              { label: '4 сурет', val: imageSec, set: setImageSec, max: 60, color: 'accent-sky-500' },
              { label: 'Өтулер мен әсерлер', val: transSec, set: setTransSec, max: 40, color: 'accent-emerald-500' },
              { label: 'Титрлер (басы/соңы)', val: titleSec, set: setTitleSec, max: 40, color: 'accent-purple-600' },
            ].map((sl) => (
              <div key={sl.label} className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-1.5">
                <div className="flex justify-between text-xs font-bold text-slate-800">
                  <span>{sl.label}</span>
                  <span className="tabular-nums">{sl.val} сек</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={sl.max}
                  value={sl.val}
                  onChange={(e) => sl.set(Number(e.target.value))}
                  className={`w-full ${sl.color}`}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   3. 2.1 PRACTICAL PROJECT PASSPORT & DEFENSE CHECKLIST (video_proj_42)
   ============================================================================ */
const PROJ_CHECKS = [
  '3 бейнеклип пен 4 сурет (басы, 1–2 бейне арасы, соңы) ретімен қойылды',
  'Суреттер мен бейнеклиптер арасына өтулер мен әсерлер қосылды',
  'Дыбыстық файл (әуен не дикторлық дауыс) дыбыстық жолақта орналасты',
  'Басында жоба атауы, соңында аты-жөнім, тобым, күн-уақыт және дыбыс атауы бар',
  'Ұзақтығы ≤ 200 сек және файл Тегі_Топ_4.2_Жоба.mp4 форматында экспортталды',
];

export function VideoProjectChecklist42({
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
  const [title, setTitle] = useState('IT-студенттің бір күні');
  const [author, setAuthor] = useState('');
  const [audioName, setAudioName] = useState('');
  const [duration, setDuration] = useState(185);
  const [checks, setChecks] = useState<boolean[]>(PROJ_CHECKS.map(() => false));
  const [saved, setSaved] = useState(false);

  const doneCount = checks.filter(Boolean).length;
  const durOk = duration <= 200 && duration > 0;
  const pct = Math.round(((doneCount + (durOk ? 1 : 0)) / (PROJ_CHECKS.length + 1)) * 100);

  const handleSubmit = () => {
    const items: WorkAnswerItem[] = PROJ_CHECKS.map((label, i) => ({
      q: label,
      a: checks[i] ? 'Орындалды' : 'Орындалмады',
      ok: checks[i],
      xp: checks[i] ? 5 : 0,
    }));
    items.push({
      q: 'Жоба паспорты (ұзақтық ≤ 200 сек)',
      a: `${title} · ${author || '—'} · Дыбыс: ${audioName || '—'} · ${duration} сек`,
      ok: durOk,
      xp: durOk ? 5 : 0,
    });
    setSaved(true);
    onSave({
      workKey: 'video_proj_42',
      title: '4.2 · Бейнежоба паспорты және қорғау',
      summaryAnswer: `${title} (${duration} сек, ${doneCount}/5 талап)`,
      items,
      score: pct,
      earnedXp: 30,
    });
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
            2.1. Практикалық жоба · Электронды қорғау
          </div>
          <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
            «IT-студенттің бір күні» бейнежоба паспорты
          </h3>
        </div>
        <span className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-700">
          Тегі_Топ_4.2_Жоба.mp4
        </span>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Жобаның атауы"
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-slate-900"
        />
        <input
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Автордың аты-жөні, тобы"
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-slate-900"
        />
        <input
          value={audioName}
          onChange={(e) => setAudioName(e.target.value)}
          placeholder="Қолданылған дыбыстық файл атауы"
          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm text-slate-900"
        />
        <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2">
          <Clock className="w-4 h-4 text-slate-500 shrink-0" />
          <input
            type="number"
            min={10}
            max={400}
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="w-full text-xs sm:text-sm text-slate-900 focus:outline-none tabular-nums"
          />
          <span className={`text-xs font-extrabold whitespace-nowrap ${durOk ? 'text-emerald-700' : 'text-red-600'}`}>
            сек {durOk ? '✓' : '> 200!'}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        {PROJ_CHECKS.map((item, idx) => (
          <label
            key={item}
            className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs sm:text-sm cursor-pointer transition ${
              checks[idx]
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-semibold'
                : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-white'
            }`}
          >
            <input
              type="checkbox"
              checked={checks[idx]}
              onChange={() => setChecks((p) => p.map((v, i) => (i === idx ? !v : v)))}
              className="accent-emerald-600 w-4 h-4 mt-0.5 shrink-0"
            />
            <span>{item}</span>
          </label>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-bold text-slate-600">Дайындық: {pct}%</span>
        <button
          type="button"
          onClick={handleSubmit}
          className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-bold hover:bg-slate-800 cursor-pointer"
        >
          Жоба паспортын тіркеу (+30 XP)
        </button>
      </div>

      {saved && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          Жоба паспорты оқытушы журналына сақталды!
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   4. 2.2 VIRTUAL LAB SIMULATOR: «VideoCut Studio 3D»
   ============================================================================ */
export function VideoCutStudioSim({
  onComplete,
}: {
  onComplete: (result: { score: number; passed: boolean; items: WorkAnswerItem[] }) => void;
}) {
  const [placedMedia, setPlacedMedia] = useState(false); // +20
  const [addedTransitionsAudio, setAddedTransitionsAudio] = useState(false); // +25
  const [filledTitles, setFilledTitles] = useState(false); // +25
  const [duration, setDuration] = useState(225); // starts OVER limit!
  const [format, setFormat] = useState<'proj' | 'mp4'>('proj');
  const [finished, setFinished] = useState(false);

  const exportOk = duration <= 200 && format === 'mp4';
  const score =
    (placedMedia ? 20 : 0) +
    (addedTransitionsAudio ? 25 : 0) +
    (filledTitles ? 25 : 0) +
    (exportOk ? 30 : 0);

  const handleExport = () => {
    const passed = score >= 75;
    const items: WorkAnswerItem[] = [
      {
        q: '1) 3 бейне + 4 суретті дұрыс ретте орналастыру',
        a: placedMedia ? 'Орналастырылды' : 'Орындалмады',
        ok: placedMedia,
        xp: placedMedia ? 20 : 0,
      },
      {
        q: '2) Өтулер мен дыбыстық жолақты баптау',
        a: addedTransitionsAudio ? 'Бапталды' : 'Орындалмады',
        ok: addedTransitionsAudio,
        xp: addedTransitionsAudio ? 25 : 0,
      },
      {
        q: '3) Бастапқы/соңғы титрлердің толықтығы',
        a: filledTitles ? 'Барлық дерек толтырылды' : 'Толық емес',
        ok: filledTitles,
        xp: filledTitles ? 25 : 0,
      },
      {
        q: '4) ≤ 200 сек хронометраж және .mp4 экспорт',
        a: `${duration} сек · .${format}`,
        c: '≤ 200 сек · .mp4',
        ok: exportOk,
        xp: exportOk ? 30 : 0,
      },
    ];
    setFinished(true);
    onComplete({ score, passed, items });
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
            2.2. Виртуалды зертхана · Интерактивті тренажер
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
            VideoCut Studio 3D: Монтаж және экспорт шебері
          </h3>
        </div>
        <span className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-extrabold tabular-nums">
          {score} / 100 балл
        </span>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
        {/* Step 1 */}
        <button
          type="button"
          onClick={() => setPlacedMedia((v) => !v)}
          className={`w-full p-4 rounded-xl border text-left flex items-center justify-between gap-3 transition cursor-pointer ${
            placedMedia ? 'bg-emerald-50 border-emerald-400' : 'bg-white border-slate-200 hover:border-blue-400'
          }`}
        >
          <div>
            <div className="text-xs font-extrabold text-slate-900">
              1. 3 бейне + 4 суретті Уақыт шкаласы ⇒ Кадрлауға орналастыру (+20 б.)
            </div>
            <p className="text-xs text-slate-600 mt-0.5">Басында, 1–2 бейне арасында және соңында 4 сурет.</p>
          </div>
          {placedMedia && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
        </button>

        {/* Step 2 */}
        <button
          type="button"
          onClick={() => setAddedTransitionsAudio((v) => !v)}
          className={`w-full p-4 rounded-xl border text-left flex items-center justify-between gap-3 transition cursor-pointer ${
            addedTransitionsAudio ? 'bg-emerald-50 border-emerald-400' : 'bg-white border-slate-200 hover:border-blue-400'
          }`}
        >
          <div>
            <div className="text-xs font-extrabold text-slate-900">
              2. Өтулер, әсерлер және дыбыстық жолақты баптау (+25 б.)
            </div>
            <p className="text-xs text-slate-600 mt-0.5">Аудиофайлды арнайы дыбыс жолағына қойып, артығын қию.</p>
          </div>
          {addedTransitionsAudio && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
        </button>

        {/* Step 3 */}
        <button
          type="button"
          onClick={() => setFilledTitles((v) => !v)}
          className={`w-full p-4 rounded-xl border text-left flex items-center justify-between gap-3 transition cursor-pointer ${
            filledTitles ? 'bg-emerald-50 border-emerald-400' : 'bg-white border-slate-200 hover:border-blue-400'
          }`}
        >
          <div>
            <div className="text-xs font-extrabold text-slate-900">
              3. Бастапқы және соңғы титрлерді толтыру (+25 б.)
            </div>
            <p className="text-xs text-slate-600 mt-0.5">Атауы, аты-жөні, тобы, түсірілген күн-уақыт, дыбыстық файл атауы.</p>
          </div>
          {filledTitles && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
        </button>

        {/* Step 4: Trim 225 -> <=200 & select MP4 */}
        <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
              <Scissors className="w-4 h-4 text-blue-600" />
              4. Уақытты 200 сек шегіне түсіріп, экспорт форматын таңдау (+30 б.)
            </div>
            <span className={`text-xs font-extrabold tabular-nums ${duration <= 200 ? 'text-emerald-700' : 'text-red-600'}`}>
              {duration} / 200 сек
            </span>
          </div>
          <input
            type="range"
            min={120}
            max={240}
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFormat('proj')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                format === 'proj' ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              Редактор жобасы (.proj)
            </button>
            <button
              type="button"
              onClick={() => setFormat('mp4')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                format === 'mp4' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              Бейнефайл (.mp4)
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-slate-500">Өту шегі: кемінде 75 / 100 балл (+30 XP).</span>
        <button
          type="button"
          onClick={handleExport}
          className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-bold hover:bg-blue-700 cursor-pointer"
        >
          Алдын ала қарау және Экспорттау
        </button>
      </div>

      {finished && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs sm:text-sm font-semibold flex items-center gap-2 ${
            score >= 75
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-amber-50 border-amber-200 text-amber-800'
          }`}
        >
          {score >= 75 ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          ) : (
            <XCircle className="w-4 h-4 text-amber-600" />
          )}
          {score >= 75
            ? `Жоба сәтті экспортталды (${score}/100 балл)! Нәтиже журналға жазылды.`
            : `Нәтиже: ${score}/100 балл. 75+ жинау үшін уақыт пен .mp4 форматын тексеріңіз.`}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   5. 5.1 INTERACTIVE INSPECTOR: «Timeline & Export Inspector 3D» (WHITE BG)
   ============================================================================ */
export function TimelineExportInspector3D({
  activeHotspot,
  onSelectHotspot,
}: {
  activeHotspot: HotspotSpec;
  onSelectHotspot: (hs: HotspotSpec) => void;
}) {
  const nodes = [
    { hs: LESSON42_HOTSPOTS[0], x: 30, y: 28, color: '#0284c7', tag: '3 бейне · 4 сурет · 1 аудио' },
    { hs: LESSON42_HOTSPOTS[1], x: 340, y: 28, color: '#2563eb', tag: 'Реттік кадрлау & өтулер' },
    { hs: LESSON42_HOTSPOTS[2], x: 30, y: 150, color: '#7c3aed', tag: 'Бастапқы/соңғы титр & әуен' },
    { hs: LESSON42_HOTSPOTS[3], x: 340, y: 150, color: '#059669', tag: 'Алдын ала қарау → .mp4' },
  ];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
      <div>
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          5.1. Интерактивті сызба · Ақ фон
        </div>
        <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
          Timeline & Export Inspector 3D (4 негізгі бөлік)
        </h3>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-3 overflow-x-auto">
        <svg viewBox="0 0 620 260" className="w-full min-w-[500px] h-auto block bg-white">
          <line x1="280" y1="74" x2="340" y2="74" stroke="#94a3b8" strokeWidth="3.5" />
          <line x1="155" y1="120" x2="155" y2="150" stroke="#94a3b8" strokeWidth="3.5" />
          <line x1="465" y1="120" x2="465" y2="150" stroke="#94a3b8" strokeWidth="3.5" />
          <line x1="280" y1="196" x2="340" y2="196" stroke="#94a3b8" strokeWidth="3.5" />

          {nodes.map((n) => {
            const active = activeHotspot.id === n.hs.id;
            return (
              <g
                key={n.hs.id}
                onClick={() => onSelectHotspot(n.hs)}
                className="cursor-pointer"
              >
                <rect
                  x={n.x}
                  y={n.y}
                  width="250"
                  height="92"
                  rx="16"
                  fill={active ? n.color : '#f8fafc'}
                  stroke={n.color}
                  strokeWidth={active ? 3.5 : 2.2}
                />
                <text
                  x={n.x + 125}
                  y={n.y + 38}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="800"
                  fill={active ? '#ffffff' : '#0f172a'}
                >
                  {n.hs.badge}
                </text>
                <text
                  x={n.x + 125}
                  y={n.y + 62}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill={active ? '#e2e8f0' : '#475569'}
                >
                  {n.tag}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap gap-2">
        {LESSON42_HOTSPOTS.map((hs) => (
          <button
            key={hs.id}
            type="button"
            onClick={() => onSelectHotspot(hs)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1.5 ${
              activeHotspot.id === hs.id
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <ImageIcon className="w-3 h-3" />
            {hs.badge}
          </button>
        ))}
      </div>
    </div>
  );
}
