import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  CheckCircle2,
  Clock,
  GraduationCap,
  Layers,
  QrCode,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { HotspotSpec } from '../data/lesson11Content';
import { LESSON53_HOTSPOTS } from '../data/lesson53Content';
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
   1. THREE.JS 3D SCENE: SMART VIRTUAL CLASSROOM ARCHITECTURE (PURE WHITE)
   ============================================================================ */

const CLASSROOM_VIEWS = [
  {
    id: 'all',
    title: 'Толық сынып',
    desc: 'Smart Virtual Classroom экожүйесі: ортадағы оқытушы тақтасы мен X3D 3D-моделі барлық білім алушылардың планшеті мен VR/AR құрылғыларына синхронды түрде беріледі.',
  },
  {
    id: 'teacher',
    title: 'Оқытушы модулі',
    desc: 'Оқытушы интерактивті тақтада күрделі 3D-нысанды (мысалы, процессор немесе жүрек моделі) басқарады, ал синхрондау сервері өзгерісті лезде таратады.',
  },
  {
    id: 'students',
    title: 'Білім алушы орындары',
    desc: 'Студенттер мобильді/автономды VR гарнитуралары мен QR-маркерлі AR планшеттерінде нақты уақытта бірлесіп жұмыс істейді және дауыстап сұрақ қоя алады.',
  },
];

export function SmartClassroom3DScene() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [viewMode, setViewMode] = useState<'all' | 'teacher' | 'students'>('all');
  const [syncActive, setSyncActive] = useState(true);
  const beamsRef = useRef<THREE.Mesh[]>([]);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const reqRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = el.clientWidth || 720;
    const height = 380;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 4.8, 8.6);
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
    controls.minDistance = 4.2;
    controls.maxDistance = 15;
    controls.target.set(0, 1.0, 0);
    controls.update();
    controlsRef.current = controls;

    // Studio white floor & clean subtle grid
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(8.5, 8.5, 0.08, 48),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9, metalness: 0 })
    );
    floor.position.y = -0.04;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(12, 16, 0xcbd5e1, 0xe2e8f0);
    grid.position.y = 0.002;
    scene.add(grid);

    // ==== TEACHER PODIUM & INTERACTIVE 3D BOARD (z = -2.2) ====
    const teacherGroup = new THREE.Group();
    teacherGroup.position.set(0, 0, -2.2);

    const podium = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.18, 1.6),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 })
    );
    podium.position.y = 0.09;
    podium.receiveShadow = true;
    teacherGroup.add(podium);

    const boardFrame = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 1.9, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.4 })
    );
    boardFrame.position.set(0, 1.5, -0.45);
    boardFrame.castShadow = true;
    teacherGroup.add(boardFrame);

    const boardScreen = new THREE.Mesh(
      new THREE.BoxGeometry(2.96, 1.64, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.25, metalness: 0.1 })
    );
    boardScreen.position.set(0, 1.5, -0.37);
    teacherGroup.add(boardScreen);

    // Central 3D CPU/Architecture model displayed in front of interactive board
    const modelPedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.55, 0.55, 24),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.5 })
    );
    modelPedestal.position.set(0, 0.46, 0.28);
    modelPedestal.castShadow = true;
    teacherGroup.add(modelPedestal);

    const centerModel = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.42, 0),
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.2, metalness: 0.45 })
    );
    centerModel.position.set(0, 1.18, 0.28);
    centerModel.castShadow = true;
    teacherGroup.add(centerModel);

    // Sync Server Pillar next to board
    const syncTower = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 1.45, 0.48),
      new THREE.MeshStandardMaterial({ color: 0x0f1b4d, roughness: 0.35, metalness: 0.45 })
    );
    syncTower.position.set(1.95, 0.725, -0.2);
    syncTower.castShadow = true;
    teacherGroup.add(syncTower);

    const syncBeacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.14, 16),
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.2, metalness: 0.3 })
    );
    syncBeacon.position.set(1.95, 1.54, -0.2);
    teacherGroup.add(syncBeacon);

    scene.add(teacherGroup);

    // ==== 4 STUDENT STATIONS IN SEMICIRCLE ====
    const stations = [
      { x: -2.8, z: 1.0, rotY: 0.42, type: 'VR' },
      { x: -0.95, z: 1.75, rotY: 0.16, type: 'AR' },
      { x: 0.95, z: 1.75, rotY: -0.16, type: 'VR' },
      { x: 2.8, z: 1.0, rotY: -0.42, type: 'AR' },
    ];

    const createdBeams: THREE.Mesh[] = [];
    const beamMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.3,
      metalness: 0.2,
    });

    stations.forEach((st) => {
      const deskGroup = new THREE.Group();
      deskGroup.position.set(st.x, 0, st.z);
      deskGroup.rotation.y = st.rotY;

      // Desk top + legs
      const top = new THREE.Mesh(
        new THREE.BoxGeometry(1.25, 0.08, 0.72),
        new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.55 })
      );
      top.position.y = 0.72;
      top.castShadow = true;
      top.receiveShadow = true;
      deskGroup.add(top);

      [-0.52, 0.52].forEach((lx) => {
        const leg = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 0.72, 0.58),
          new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5, metalness: 0.4 })
        );
        leg.position.set(lx, 0.36, 0);
        leg.castShadow = true;
        deskGroup.add(leg);
      });

      // Tablet / Screen synced with teacher
      const tablet = new THREE.Mesh(
        new THREE.BoxGeometry(0.58, 0.4, 0.04),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 })
      );
      tablet.position.set(-0.2, 0.94, -0.08);
      tablet.rotation.x = -0.3;
      deskGroup.add(tablet);

      const tabletScreen = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.32, 0.02),
        new THREE.MeshStandardMaterial({
          color: st.type === 'VR' ? 0x2563eb : 0x059669,
          roughness: 0.25,
        })
      );
      tabletScreen.position.set(-0.2, 0.95, -0.055);
      tabletScreen.rotation.x = -0.3;
      deskGroup.add(tabletScreen);

      // Device prop: VR headset or AR QR card
      if (st.type === 'VR') {
        const hmd = new THREE.Mesh(
          new THREE.BoxGeometry(0.32, 0.18, 0.22),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.4 })
        );
        hmd.position.set(0.32, 0.85, 0.06);
        deskGroup.add(hmd);
        const hmdVisor = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.12, 0.04),
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2, metalness: 0.5 })
        );
        hmdVisor.position.set(0.32, 0.85, 0.18);
        deskGroup.add(hmdVisor);
      } else {
        const card = new THREE.Mesh(
          new THREE.BoxGeometry(0.34, 0.03, 0.34),
          new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.5 })
        );
        card.position.set(0.32, 0.78, 0.08);
        deskGroup.add(card);
        const popModel = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.14, 0),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.4 })
        );
        popModel.position.set(0.32, 1.0, 0.08);
        deskGroup.add(popModel);
      }

      scene.add(deskGroup);

      // Sync beam connecting centerModel (0, 1.18, -1.92) to station tablet
      const start = new THREE.Vector3(0, 1.18, -1.92);
      const end = new THREE.Vector3(st.x - 0.15, 0.96, st.z - 0.05);
      const dirVec = new THREE.Vector3().subVectors(end, start);
      const len = dirVec.length();
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, len, 8), beamMat);
      beam.position.copy(start).addScaledVector(dirVec, 0.5);
      beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirVec.clone().normalize());
      scene.add(beam);
      createdBeams.push(beam);
    });
    beamsRef.current = createdBeams;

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
    if (!cam || !ctrl) return;
    if (viewMode === 'teacher') {
      cam.position.set(1.8, 2.7, 2.2);
      ctrl.target.set(0, 1.2, -2.0);
    } else if (viewMode === 'students') {
      cam.position.set(0, 3.2, 5.2);
      ctrl.target.set(0, 0.85, 1.4);
    } else {
      cam.position.set(0, 4.8, 8.6);
      ctrl.target.set(0, 1.0, 0);
    }
    ctrl.update();
    reqRenderRef.current?.();
  }, [viewMode]);

  useEffect(() => {
    beamsRef.current.forEach((b) => {
      b.visible = syncActive;
    });
    reqRenderRef.current?.();
  }, [syncActive]);

  const activeInfo = CLASSROOM_VIEWS.find((v) => v.id === viewMode) || CLASSROOM_VIEWS[0];

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {CLASSROOM_VIEWS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setViewMode(item.id as 'all' | 'teacher' | 'students')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                viewMode === item.id
                  ? 'bg-[#0f1b4d] text-white border-[#0f1b4d]'
                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
              }`}
            >
              {item.title}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setSyncActive((s) => !s)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
            syncActive
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
              : 'border-rose-300 bg-rose-50 text-rose-800'
          }`}
        >
          {syncActive ? 'Синхрондау арнасы: Қосулы' : 'Синхрондау арнасы: Өшірулі'}
        </button>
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
   2. 2D VISUALIZER: IMMERSIVE LEARNING SCALE & X3D/SAFETY MONITOR (PURE WHITE)
   ============================================================================ */

const IMMERSIVE_TIERS = [
  {
    id: 0,
    title: '1-деңгей · 2D оқулық',
    device: 'Экран / Қағаз',
    retention: 25,
    cost: 'Төмен',
    safety: 'Шектеусіз',
    desc: 'Дәстүрлі статикалық мәтін мен суреттер: негізгі теорияны оқу үшін қолайлы, бірақ кеңістіктік елестету төмен.',
  },
  {
    id: 1,
    title: '2-деңгей · AR карточка (QR)',
    device: 'Смартфон / Планшет',
    retention: 65,
    cost: 'Қолжетімді',
    safety: 'Жоғары (ұзақ уақыт)',
    desc: 'Zhanuar 4D, Baqsha 4D және A5 QR-маркерлі оқу карточкалары: қымбат жабдықсыз-ақ 3D-нысанды тірілтеді.',
  },
  {
    id: 2,
    title: '3-деңгей · Мобильді VR',
    device: 'Google Cardboard / Gear VR',
    retention: 82,
    cost: 'Орташа',
    safety: '10–15 мин модуль',
    desc: 'Смартфон негізіндегі виртуалды экскурсиялар (city3d.kz) мен Smart Virtual Classroom сабақтары.',
  },
  {
    id: 3,
    title: '4-деңгей · Тактильді VR тренажер',
    device: 'HMD + Dexmo / Teslasuit',
    retention: 95,
    cost: 'Жоғары',
    safety: 'Қатаң 10–15 мин регламент',
    desc: 'Хирургтер, ұшқыштар, энергетиктер үшін қауіпсіз ортада тактильді кері байланыспен дағды қалыптастыру.',
  },
];

export function ImmersiveScaleAndSafety2D() {
  const [tierIdx, setTierIdx] = useState(1);
  const [netFormat, setNetFormat] = useState<'X3D' | 'RAW'>('X3D');
  const [sessionMin, setSessionMin] = useState(12);

  const tier = IMMERSIVE_TIERS[tierIdx];
  const sessionSafe = sessionMin <= 15;

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-[#0f1b4d]">
          Иммерсивті оқыту деңгейлерінің шкаласы және желілік/қауіпсіздік реттегіші
        </span>
        <span className="text-xs text-slate-500">
          Есте сақтау тиімділігі: {tier.retention}% · Формат: {netFormat}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {IMMERSIVE_TIERS.map((t, i) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTierIdx(i)}
            className={`text-left rounded-xl border p-3 cursor-pointer transition-colors ${
              tierIdx === i
                ? 'border-blue-600 bg-blue-50/70'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className="text-xs font-bold text-[#0f1b4d]">{t.title}</div>
            <div className="text-[11px] text-slate-500 mt-1">{t.device}</div>
            <div className="mt-2.5 h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-600"
                style={{ width: `${t.retention}%` }}
              />
            </div>
            <div className="text-[11px] font-mono font-bold text-emerald-700 mt-1 tabular-nums">
              {t.retention}% тиімділік
            </div>
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs sm:text-sm text-slate-700 space-y-1">
        <div className="font-bold text-[#0f1b4d]">
          {tier.title} ({tier.device}) — Құны: {tier.cost} · Регламент: {tier.safety}
        </div>
        <p>{tier.desc}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
          <div className="text-xs font-bold text-[#0f1b4d]">
            Желілік VR 3D-үлгі форматы (Smart Virtual Classroom)
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setNetFormat('X3D')}
              className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                netFormat === 'X3D'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              X3D / VRML (ықшам)
            </button>
            <button
              type="button"
              onClick={() => setNetFormat('RAW')}
              className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                netFormat === 'RAW'
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Оңтайландырылмаған 3D
            </button>
          </div>
          <p className="text-xs text-slate-600">
            {netFormat === 'X3D'
              ? 'Жылдам жүктеледі: XML-ге біріктірілген X3D стандарты студенттер терезесінде кадр үзілуінсіз синхронды көрсетіледі.'
              : 'Қатып қалу қаупі: ауыр файл желілік арнаны толтырып, синхронды сабақты баяулатады.'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
          <div className="flex justify-between text-xs font-bold text-[#0f1b4d]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-blue-700" /> Үздіксіз VR сеанс уақыты
            </span>
            <span className={`font-mono tabular-nums ${sessionSafe ? 'text-emerald-700' : 'text-rose-700'}`}>
              {sessionMin} мин
            </span>
          </div>
          <input
            type="range"
            min={5}
            max={35}
            value={sessionMin}
            onChange={(e) => setSessionMin(Number(e.target.value))}
            className="w-full accent-[#0f1b4d]"
          />
          <p className={`text-xs ${sessionSafe ? 'text-emerald-700' : 'text-rose-700'}`}>
            {sessionSafe
              ? 'Қауіпсіз регламент (10–15 мин): көз бен вестибулярлық аппаратқа артық жүктеме түспейді.'
              : 'Ескерту! 15 минуттан артық үздіксіз VR көз талуы мен бас айналуын тудыруы мүмкін.'}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   3. 2.1/2.2 PRACTICAL CHECKLIST: AR LEARNING CARD & SMART CLASSROOM DESIGN
   ============================================================================ */

interface ChecklistSavePayload {
  workKey: string;
  title: string;
  summaryAnswer: string;
  items: WorkAnswerItem[];
  score: number;
  earnedXp: number;
}

const CHECKLIST_ITEMS_53 = [
  '1-қадам: Информатика пәнінен тақырып таңдалды (мысалы, «Аналық тақша» немесе «OSI моделі»)',
  '2-қадам: 3D-модель немесе интерактивті схема бұлттық қоймаға орналастырылып, сілтеме алынды',
  '3-қадам: Жоғары контрастты QR-маркер генерацияланып, A5 оқу карточкасына орналастырылды',
  '4-қадам: Смартфон камерасымен QR-маркердің жылдам ашылуы сәтті тексерілді',
  '5-қадам: Smart Virtual Classroom 45 мин сабақ жобасы үшін жабдық (смартфон/VR/AR) негізделді',
  '6-қадам: Синхронды сұрақ-жауап және 10–15 мин қауіпсіздік регламенті бекітілді',
];

export function ARCardAndClassroomChecklist53({
  onSave,
}: {
  onSave: (payload: ChecklistSavePayload) => void;
}) {
  const [checked, setChecked] = useState<boolean[]>(() => CHECKLIST_ITEMS_53.map(() => false));
  const [saved, setSaved] = useState(false);

  const count = checked.filter(Boolean).length;
  const pct = Math.round((count / CHECKLIST_ITEMS_53.length) * 100);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <QrCode className="w-5 h-5 text-emerald-700" />
          <h3 className="text-base font-extrabold text-[#0f1b4d]">
            Практикалық чек-парақ: AR-карточка және Smart Virtual Classroom жобасы
          </h3>
        </div>
        <span className="text-xs font-mono font-bold text-slate-600 tabular-nums">
          {count}/{CHECKLIST_ITEMS_53.length} · {pct}%
        </span>
      </div>

      <div className="space-y-2">
        {CHECKLIST_ITEMS_53.map((label, idx) => (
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
          Кемінде 5/6 қадамды орындағанда оқытушы тексеруіне жіберуге және +30 XP алуға болады.
        </p>
        <button
          type="button"
          disabled={count < 5}
          onClick={() => {
            setSaved(true);
            onSave({
              workKey: 'imm_edu_53',
              title: '5.3 · AR-карточка және Smart Virtual Classroom чек-парағы',
              summaryAnswer: `Орындалған қадамдар: ${count}/${CHECKLIST_ITEMS_53.length} (${pct}%)`,
              items: CHECKLIST_ITEMS_53.map((q, i) => ({
                q,
                a: checked[i] ? 'Орындалды' : 'Орындалмады',
                c: 'Орындалды',
                ok: checked[i],
                xp: checked[i] ? 5 : 0,
              })),
              score: pct,
              earnedXp: count >= 5 ? 30 : 0,
            });
          }}
          className={`px-4 py-2 rounded-xl text-sm font-bold cursor-pointer transition-colors ${
            count >= 5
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
   4. 2.3 SIMULATOR: IMMERSIVEEDU SIM
   ============================================================================ */

interface SimCompletePayload {
  score: number;
  passed: boolean;
  items: WorkAnswerItem[];
}

export function ImmersiveEduSim({
  onComplete,
}: {
  onComplete: (payload: SimCompletePayload) => void;
}) {
  const [schoolTech, setSchoolTech] = useState<'AR' | 'CAVE' | 'TXT'>('TXT');
  const [electricTech, setElectricTech] = useState<'VR_TACTILE' | 'SLIDES'>('SLIDES');
  const [historyTech, setHistoryTech] = useState<'TOUR_3D' | 'AUDIO'>('AUDIO');
  const [netStd, setNetStd] = useState<'X3D' | 'RAW_VIDEO'>('RAW_VIDEO');
  const [maxMinutes, setMaxMinutes] = useState(25);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  const checkAll = () => {
    const okSchool = schoolTech === 'AR';
    const okElec = electricTech === 'VR_TACTILE';
    const okHist = historyTech === 'TOUR_3D';
    const okNet = netStd === 'X3D';
    const okSafety = maxMinutes >= 10 && maxMinutes <= 15;

    const total =
      (okSchool ? 20 : 0) +
      (okElec ? 20 : 0) +
      (okHist ? 20 : 0) +
      (okNet ? 20 : 0) +
      (okSafety ? 20 : 0);

    setScore(total);
    setSubmitted(true);
    onComplete({
      score: total,
      passed: total >= 75,
      items: [
        {
          q: '1-тапсырыс: Мектеп оқушыларына жануарлар әлемін үйрету',
          a: schoolTech,
          c: 'AR (Zhanuar 4D / QR-карточка)',
          ok: okSchool,
          xp: okSchool ? 6 : 0,
        },
        {
          q: '2-тапсырыс: Электриктерге жоғары кернеулі қондырғыны үйрету',
          a: electricTech,
          c: 'VR_TACTILE (қауіпсіз имитация + тактильді қолғап)',
          ok: okElec,
          xp: okElec ? 6 : 0,
        },
        {
          q: '3-тапсырыс: Көне қалаға виртуалды экскурсия',
          a: historyTech,
          c: 'TOUR_3D (3D панорамалы виртуалды тур)',
          ok: okHist,
          xp: okHist ? 6 : 0,
        },
        {
          q: 'Желілік виртуалды сынып стандарты',
          a: netStd,
          c: 'X3D (желіге оңтайландырылған векторлық 3D)',
          ok: okNet,
          xp: okNet ? 6 : 0,
        },
        {
          q: 'Үздіксіз VR сеанс таймері (қауіпсіздік)',
          a: `${maxMinutes} мин`,
          c: '10–15 мин',
          ok: okSafety,
          xp: okSafety ? 6 : 0,
        },
      ],
    });
  };

  const reset = () => {
    setSchoolTech('TXT');
    setElectricTech('SLIDES');
    setHistoryTech('AUDIO');
    setNetStd('RAW_VIDEO');
    setMaxMinutes(25);
    setSubmitted(false);
    setScore(null);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-blue-700" />
          <h3 className="text-base font-extrabold text-[#0f1b4d]">
            ImmersiveEdu Sim: Білім берудегі VR/AR жобалау тренажері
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
          <div className="text-xs font-bold text-[#0f1b4d]">а) Мектеп: жануарлар әлемі</div>
          <div className="flex flex-col gap-1.5">
            {[
              { id: 'AR', label: 'AR карта (Zhanuar 4D / QR)' },
              { id: 'CAVE', label: 'Қымбат CAVE бөлмесі' },
              { id: 'TXT', label: 'Тек қарапайым мәтін' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSchoolTech(opt.id as 'AR' | 'CAVE' | 'TXT')}
                className={`text-left px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  schoolTech === opt.id
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
          <div className="text-xs font-bold text-[#0f1b4d]">б) Колледж: жоғары кернеу</div>
          <div className="flex flex-col gap-1.5">
            {[
              { id: 'VR_TACTILE', label: 'VR тренажер + тактильді қолғап' },
              { id: 'SLIDES', label: 'Слайд-презентация' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setElectricTech(opt.id as 'VR_TACTILE' | 'SLIDES')}
                className={`text-left px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  electricTech === opt.id
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
          <div className="text-xs font-bold text-[#0f1b4d]">в) Тарих: көне қала экскурсиясы</div>
          <div className="flex flex-col gap-1.5">
            {[
              { id: 'TOUR_3D', label: '3D панорамалы виртуалды тур' },
              { id: 'AUDIO', label: 'Тек аудиожазба' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setHistoryTech(opt.id as 'TOUR_3D' | 'AUDIO')}
                className={`text-left px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  historyTech === opt.id
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
          <div className="text-xs font-bold text-[#0f1b4d] flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-violet-700" /> Желілік 3D-графика стандарты:
          </div>
          <div className="flex gap-2">
            {[
              { id: 'X3D', label: 'X3D (ықшам, жылдам)' },
              { id: 'RAW_VIDEO', label: 'Өңделмеген ауыр видео' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setNetStd(item.id as 'X3D' | 'RAW_VIDEO')}
                className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  netStd === item.id
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
          <div className="flex justify-between text-xs font-bold text-[#0f1b4d]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700" /> VR сеанс таймері (мин)
            </span>
            <span className={`font-mono ${maxMinutes >= 10 && maxMinutes <= 15 ? 'text-emerald-700' : 'text-rose-700'}`}>
              {maxMinutes} мин
            </span>
          </div>
          <input
            type="range"
            min={5}
            max={30}
            value={maxMinutes}
            onChange={(e) => setMaxMinutes(Number(e.target.value))}
            className="w-full accent-emerald-600"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={checkAll}
          className="px-5 py-2.5 rounded-xl bg-[#0f1b4d] text-white text-sm font-bold hover:bg-[#1e3a8a] cursor-pointer"
        >
          Жобаны іске қосу және тексеру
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
   5. 5.1 EXPLODED-VIEW PIPELINE INSPECTOR: IMMERSIVE ECOSYSTEM
   ============================================================================ */

export function ImmersiveEcosystemInspector3D({
  activeId,
  onSelect,
}: {
  activeId: string;
  onSelect: (hs: HotspotSpec) => void;
}) {
  const [exploded, setExploded] = useState(true);
  const [faultMode, setFaultMode] = useState(false);

  const layers = [
    { hs: LESSON53_HOTSPOTS[0], fill: '#eff6ff', stroke: '#2563eb', tag: 'Тақта · X3D сервер' },
    { hs: LESSON53_HOTSPOTS[1], fill: '#ecfdf5', stroke: '#059669', tag: 'VR/AR · QR-сканер' },
    { hs: LESSON53_HOTSPOTS[2], fill: '#f5f3ff', stroke: '#7c3aed', tag: 'Dexmo · Teslasuit' },
    { hs: LESSON53_HOTSPOTS[3], fill: '#fffbeb', stroke: faultMode ? '#dc2626' : '#d97706', tag: 'Таймер 10–15 мин' },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-600">
          Smart Virtual Classroom және иммерсивті оқыту экожүйесі (4 түйін)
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
            onClick={() => setFaultMode((v) => !v)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
              faultMode
                ? 'border-rose-500 bg-rose-50 text-rose-800'
                : 'border-emerald-300 bg-emerald-50 text-emerald-800'
            }`}
          >
            {faultMode ? 'Дабыл: Сеанс > 25 мин / Ауыр 3D' : 'Синхронды арна (жасыл)'}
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
          stroke={faultMode ? '#dc2626' : '#10b981'}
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
                Түйін {idx + 1}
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

        <text x="320" y="250" fontSize="11" fontWeight="bold" fill={faultMode ? '#b91c1c' : '#047857'} textAnchor="middle">
          {faultMode
            ? 'Қауіпсіздік контроллері дабыл қақты: 25 мин үздіксіз VR немесе ауыр желілік файл!'
            : 'Жасыл синхрондау сәулесі белсенді — тақта мен студент терезелері нақты уақытта байланысуда.'}
        </text>
      </svg>
    </div>
  );
}
