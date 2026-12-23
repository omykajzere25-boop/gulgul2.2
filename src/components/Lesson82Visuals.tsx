import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Blocks,
  CheckCircle2,
  Cpu,
  Download,
  Layers,
  LayoutGrid,
  QrCode,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  XCircle,
} from 'lucide-react';
import type { HotspotSpec } from '../data/lesson11Content';
import { LESSON82_HOTSPOTS } from '../data/lesson82Content';
import type { WorkAnswerItem } from '../types/curriculum';

type ErgonomicsViewMode = 'thumb' | 'layers' | 'export';

/* ============================================================================
   1. THREE.JS WHITE-STUDIO SOLID 3D SMARTPHONE THUMB-ZONE ERGONOMICS SCENE
   ============================================================================ */
function PhoneErgonomicsViewport({ viewMode }: { viewMode: ErgonomicsViewMode }) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const viewModeRef = useRef<ErgonomicsViewMode>(viewMode);
  const thumbZoneRef = useRef<THREE.Mesh | null>(null);
  const infoZoneRef = useRef<THREE.Mesh | null>(null);
  const handGroupRef = useRef<THREE.Group | null>(null);
  const layerGroupRef = useRef<THREE.Group | null>(null);
  const exportCubesRef = useRef<THREE.Mesh[]>([]);

  useEffect(() => {
    viewModeRef.current = viewMode;
    if (thumbZoneRef.current && thumbZoneRef.current.material instanceof THREE.MeshStandardMaterial) {
      thumbZoneRef.current.material.color.set(viewMode === 'thumb' ? '#10b981' : '#34d399');
      thumbZoneRef.current.visible = viewMode === 'thumb' || viewMode === 'layers';
    }
    if (infoZoneRef.current && infoZoneRef.current.material instanceof THREE.MeshStandardMaterial) {
      infoZoneRef.current.material.color.set('#2563eb');
      infoZoneRef.current.visible = viewMode === 'thumb' || viewMode === 'layers';
    }
    if (handGroupRef.current) {
      handGroupRef.current.visible = viewMode === 'thumb';
    }
    if (layerGroupRef.current) {
      layerGroupRef.current.visible = viewMode === 'layers';
    }
    exportCubesRef.current.forEach((m) => {
      m.visible = viewMode === 'export';
    });
  }, [viewMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#ffffff');

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(2.4, 2.35, 6.2);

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
    controls.target.set(0, 0.25, 0);
    controls.minDistance = 3.5;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    // Lighting — crisp white studio
    scene.add(new THREE.AmbientLight('#ffffff', 0.9));
    const keyLight = new THREE.DirectionalLight('#ffffff', 1.35);
    keyLight.position.set(4.5, 7, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#dbeafe', 0.6);
    fillLight.position.set(-5, 3, 2.5);
    scene.add(fillLight);

    // Pure white pedestal & subtle floor grid
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.95, metalness: 0 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.65;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(12, 24, '#e2e8f0', '#f1f5f9');
    grid.position.y = -1.64;
    scene.add(grid);

    // Stand disc
    const stand = new THREE.Mesh(
      new THREE.CylinderGeometry(1.55, 1.7, 0.14, 48),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.6, metalness: 0.15 })
    );
    stand.position.y = -1.56;
    stand.receiveShadow = true;
    stand.castShadow = true;
    scene.add(stand);

    // Smartphone solid body group
    const phoneGroup = new THREE.Group();
    phoneGroup.position.set(0, 0.25, 0);
    scene.add(phoneGroup);

    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 3.3, 0.2),
      new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.35, metalness: 0.55 })
    );
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    phoneGroup.add(chassis);

    // Solid white screen surface
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(1.68, 2.98, 0.04),
      new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2, metalness: 0.05 })
    );
    screen.position.z = 0.11;
    phoneGroup.add(screen);

    // Top camera notch bar
    const notch = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.08, 0.03),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.4 })
    );
    notch.position.set(0, 1.38, 0.13);
    phoneGroup.add(notch);

    // Top-left Blue INFO zone (94% ergonomics layout)
    const infoZone = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 0.72, 0.05),
      new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.45, metalness: 0.05 })
    );
    infoZone.position.set(0, 0.85, 0.135);
    infoZone.castShadow = true;
    phoneGroup.add(infoZone);
    infoZoneRef.current = infoZone;

    // Header mini strip inside blue zone
    const headerBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.14, 0.03),
      new THREE.MeshStandardMaterial({ color: '#dbeafe', roughness: 0.5 })
    );
    headerBar.position.set(-0.24, 0.96, 0.165);
    phoneGroup.add(headerBar);

    // Middle Neutral Content List Bars (solid opaque)
    for (let i = 0; i < 3; i++) {
      const row = new THREE.Mesh(
        new THREE.BoxGeometry(1.46, 0.24, 0.04),
        new THREE.MeshStandardMaterial({ color: i === 0 ? '#e2e8f0' : '#f1f5f9', roughness: 0.65 })
      );
      row.position.set(0, 0.22 - i * 0.34, 0.135);
      phoneGroup.add(row);
    }

    // Bottom Green THUMB-REACH Navigation Zone (94%)
    const thumbZone = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 0.72, 0.06),
      new THREE.MeshStandardMaterial({ color: '#10b981', roughness: 0.4, metalness: 0.08 })
    );
    thumbZone.position.set(0, -0.96, 0.14);
    thumbZone.castShadow = true;
    phoneGroup.add(thumbZone);
    thumbZoneRef.current = thumbZone;

    // Bottom navigation button pills (solid blocks)
    for (let i = 0; i < 3; i++) {
      const navBtn = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.26, 0.04),
        new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 })
      );
      navBtn.position.set(-0.46 + i * 0.46, -0.96, 0.18);
      phoneGroup.add(navBtn);
    }

    // Right-hand stylized solid thumb ergonomics pointer group
    const handGroup = new THREE.Group();
    const palmMat = new THREE.MeshStandardMaterial({ color: '#f1c29b', roughness: 0.72, metalness: 0 });
    const cuffMat = new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.6 });

    const sideGrip = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.55, 0.55), palmMat);
    sideGrip.position.set(1.16, -0.58, 0.02);
    sideGrip.castShadow = true;
    handGroup.add(sideGrip);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.6, 20), cuffMat);
    cuff.rotation.z = -0.35;
    cuff.position.set(1.38, -1.42, 0.02);
    cuff.castShadow = true;
    handGroup.add(cuff);

    const thumbArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.68, 8, 16), palmMat);
    thumbArm.rotation.z = 1.15;
    thumbArm.position.set(0.62, -0.88, 0.32);
    thumbArm.castShadow = true;
    handGroup.add(thumbArm);

    phoneGroup.add(handGroup);
    handGroupRef.current = handGroup;

    // Dual-layer exploded panels (visible in 'layers' mode)
    const layerGroup = new THREE.Group();
    const designerPlate = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 2.2, 0.14),
      new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.45 })
    );
    designerPlate.position.set(-2.15, 0.15, -0.1);
    designerPlate.castShadow = true;
    layerGroup.add(designerPlate);

    const blocksPlate = new THREE.Mesh(
      new THREE.BoxGeometry(1.35, 2.2, 0.14),
      new THREE.MeshStandardMaterial({ color: '#7c3aed', roughness: 0.45 })
    );
    blocksPlate.position.set(2.15, 0.15, -0.1);
    blocksPlate.castShadow = true;
    layerGroup.add(blocksPlate);

    const connectorL = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.14, 0.12),
      new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4 })
    );
    connectorL.position.set(-1.18, 0.15, -0.1);
    layerGroup.add(connectorL);

    const connectorR = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.14, 0.12),
      new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4 })
    );
    connectorR.position.set(1.18, 0.15, -0.1);
    layerGroup.add(connectorR);

    for (let i = 0; i < 4; i++) {
      const blockChip = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.3, 0.08),
        new THREE.MeshStandardMaterial({
          color: ['#f59e0b', '#10b981', '#ec4899', '#38bdf8'][i],
          roughness: 0.35,
        })
      );
      blockChip.position.set(2.15, 0.8 - i * 0.46, 0.02);
      layerGroup.add(blockChip);
    }

    layerGroup.visible = viewModeRef.current === 'layers';
    phoneGroup.add(layerGroup);
    layerGroupRef.current = layerGroup;

    // Export package blocks (.aia, .apk, QR, Emulator)
    const pkgColors = ['#f59e0b', '#10b981', '#2563eb', '#64748b'];
    const pkgPositions: [number, number, number][] = [
      [-2.1, 0.65, 0.2],
      [-2.1, -0.55, 0.2],
      [2.1, 0.65, 0.2],
      [2.1, -0.55, 0.2],
    ];
    exportCubesRef.current = pkgPositions.map((pos, idx) => {
      const cube = new THREE.Mesh(
        new THREE.BoxGeometry(0.88, 0.68, 0.68),
        new THREE.MeshStandardMaterial({ color: pkgColors[idx], roughness: 0.38, metalness: 0.12 })
      );
      cube.position.set(pos[0], pos[1], pos[2]);
      cube.castShadow = true;
      cube.visible = viewModeRef.current === 'export';
      phoneGroup.add(cube);
      return cube;
    });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 360;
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
      if (handGroupRef.current && handGroupRef.current.visible) {
        thumbArm.position.x = 0.56 + Math.sin(t * 1.8) * 0.16;
        thumbArm.position.y = -0.88 + Math.cos(t * 1.8) * 0.08;
      }
      if (viewModeRef.current === 'export') {
        exportCubesRef.current.forEach((cube, i) => {
          cube.rotation.y = t * 0.6 + i * 0.7;
          cube.position.y = pkgPositions[i][1] + Math.sin(t * 2 + i) * 0.08;
        });
      }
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

  return <div ref={mountRef} className="w-full h-[350px] sm:h-[380px] rounded-2xl border border-slate-200 bg-white overflow-hidden" />;
}

export function ThumbErgonomics3DScene() {
  const [viewMode, setViewMode] = useState<ErgonomicsViewMode>('thumb');

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
            3D-интерактивті модель · Ақ студия
          </div>
          <h3 className="text-lg font-extrabold text-[#0f1b4d]">
            Смартфонның бас бармақ аймағы (94%) және MIT App Inventor қабаттары
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setViewMode('thumb')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              viewMode === 'thumb'
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
            }`}
          >
            94% бас бармақ аймағы
          </button>
          <button
            type="button"
            onClick={() => setViewMode('layers')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              viewMode === 'layers'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
            }`}
          >
            Дизайнер ↔ Блоктар
          </button>
          <button
            type="button"
            onClick={() => setViewMode('export')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              viewMode === 'export'
                ? 'bg-amber-600 text-white border-amber-600'
                : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
            }`}
          >
            Экспорт (.aia / .apk / QR)
          </button>
        </div>
      </div>

      <PhoneErgonomicsViewport viewMode={viewMode} />

      <div className="grid sm:grid-cols-3 gap-3 text-xs">
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3">
          <div className="font-extrabold text-blue-900">Көк аймақ (Жоғарғы сол)</div>
          <p className="text-slate-700 mt-1 leading-relaxed">
            Негізгі ақпарат, тақырып және статустар орналасатын көру аймағы.
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
          <div className="font-extrabold text-emerald-900">Жасыл аймақ (Төменгі)</div>
          <p className="text-slate-700 mt-1 leading-relaxed">
            Пайдаланушылардың 94%-ы бас бармақпен еркін басатын навигация аймағы.
          </p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
          <div className="font-extrabold text-amber-900">Шығу контейнерлері</div>
          <p className="text-slate-700 mt-1 leading-relaxed">
            .aia (жоба коды), .apk (Android орнату), QR (MIT AI2 Companion) және aiStarter.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. 2D INTERACTIVE ARCHITECTURE FLOW: DESIGNER ↔ BLOCKS ↔ DEVICE
   ============================================================================ */
const DESIGNER_PANELS = [
  { name: 'Палитра', desc: 'Батырма, Жазу, Тізім, Таймер сияқты барлық компоненттер жиынтығы.' },
  { name: 'Қарап шығу (Viewer)', desc: 'Смартфон экранындағы компоненттердің нақты орналасу макеті.' },
  { name: 'Компоненттер', desc: 'Жобада қолданылған көрінетін және жасырын компоненттер ағашы.' },
  { name: 'Қасиеттер (Properties)', desc: 'Түс, қаріп өлшемі, мәтін, ені (Толық толтыру) баптаулары.' },
  { name: 'Медиа', desc: 'Жобаға жүктелген сурет, дыбыс және бейнефайлдар қоймасы.' },
];

const BLOCK_GROUPS = [
  { name: 'Басқару', color: 'bg-amber-100 border-amber-300 text-amber-950', desc: 'Егер... онда... егер әйтпесе, циклдер, экрандарды ашу.' },
  { name: 'Логика', color: 'bg-emerald-100 border-emerald-300 text-emerald-950', desc: 'Шын/жалған мәндері және теңдік операциялары.' },
  { name: 'Математика', color: 'bg-blue-100 border-blue-300 text-blue-950', desc: 'Сандық мәндер, арифметикалық және салыстыру амалдары.' },
  { name: 'Мәтін', color: 'bg-pink-100 border-pink-300 text-pink-950', desc: 'Мәтіндік жолдарды біріктіру, салыстыру, шығару.' },
  { name: 'Массивтер', color: 'bg-sky-100 border-sky-300 text-sky-950', desc: 'Тізімдерді құру, индекс бойынша элемент алу.' },
  { name: 'Түстер', color: 'bg-slate-100 border-slate-300 text-slate-900', desc: 'RGB және дайын палитра түстерін басқару.' },
  { name: 'Процедуралар', color: 'bg-violet-100 border-violet-300 text-violet-950', desc: 'Параметрі бар немесе жоқ процедуралар мен функциялар.' },
  { name: 'Айнымалылар', color: 'bg-orange-100 border-orange-300 text-orange-950', desc: 'global num және жергілікті айнымалыларды басқару.' },
];

export function AppInventorFlow2D() {
  const [selectedStage, setSelectedStage] = useState<'designer' | 'blocks' | 'export'>('designer');
  const [activeDesignerIdx, setActiveDesignerIdx] = useState(0);
  const [activeBlockIdx, setActiveBlockIdx] = useState(0);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
      <div>
        <div className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
          2D-интерактивті архитектура схемасы · Ақ фон
        </div>
        <h3 className="text-lg font-extrabold text-[#0f1b4d]">
          MIT App Inventor архитектурасы: Дизайнер ↔ Блоктар ↔ Құрылғы
        </h3>
      </div>

      {/* Top 3-column solid flow */}
      <div className="grid md:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => setSelectedStage('designer')}
          className={`text-left rounded-2xl border-2 p-4 transition-colors cursor-pointer ${
            selectedStage === 'designer'
              ? 'border-blue-600 bg-blue-50'
              : 'border-slate-200 bg-white hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-2 text-blue-800 font-extrabold text-sm">
            <LayoutGrid className="w-4 h-4" />
            1. Дизайнер (5 панель)
          </div>
          <p className="text-xs text-slate-700 mt-1">
            «Көрінісі қандай болады?» — экран мен компоненттерді реттеу.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setSelectedStage('blocks')}
          className={`text-left rounded-2xl border-2 p-4 transition-colors cursor-pointer ${
            selectedStage === 'blocks'
              ? 'border-violet-600 bg-violet-50'
              : 'border-slate-200 bg-white hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-2 text-violet-800 font-extrabold text-sm">
            <Blocks className="w-4 h-4" />
            2. Блоктар (8 топ)
          </div>
          <p className="text-xs text-slate-700 mt-1">
            «Олар қалай әрекет етеді?» — оқиға мен логиканы құрастыру.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setSelectedStage('export')}
          className={`text-left rounded-2xl border-2 p-4 transition-colors cursor-pointer ${
            selectedStage === 'export'
              ? 'border-emerald-600 bg-emerald-50'
              : 'border-slate-200 bg-white hover:bg-slate-50'
          }`}
        >
          <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-sm">
            <Download className="w-4 h-4" />
            3. Шығу шлюздері (4 арна)
          </div>
          <p className="text-xs text-slate-700 mt-1">
            .aia (өңдеу), .apk (орнату), QR-код және aiStarter эмуляторы.
          </p>
        </button>
      </div>

      {/* Stage detail view */}
      {selectedStage === 'designer' && (
        <div className="rounded-2xl border border-blue-200 bg-slate-50 p-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            {DESIGNER_PANELS.map((p, i) => (
              <button
                key={p.name}
                type="button"
                onClick={() => setActiveDesignerIdx(i)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  activeDesignerIdx === i
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-blue-50'
                }`}
              >
                {i + 1}. {p.name}
              </button>
            ))}
          </div>
          <div className="rounded-xl border border-blue-100 bg-white p-3.5 text-sm text-[#0f1b4d]">
            <span className="font-extrabold text-blue-800">{DESIGNER_PANELS[activeDesignerIdx].name}: </span>
            {DESIGNER_PANELS[activeDesignerIdx].desc}
          </div>
        </div>
      )}

      {selectedStage === 'blocks' && (
        <div className="rounded-2xl border border-violet-200 bg-slate-50 p-4 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {BLOCK_GROUPS.map((b, i) => (
              <button
                key={b.name}
                type="button"
                onClick={() => setActiveBlockIdx(i)}
                className={`px-3 py-2 rounded-xl text-xs font-extrabold border-2 transition-colors cursor-pointer ${
                  activeBlockIdx === i ? `${b.color} ring-2 ring-violet-400` : 'bg-white border-slate-200 text-[#0f1b4d]'
                }`}
              >
                {b.name}
              </button>
            ))}
          </div>
          <div className="rounded-xl border border-violet-100 bg-white p-3.5 text-sm text-[#0f1b4d]">
            <span className="font-extrabold text-violet-800">{BLOCK_GROUPS[activeBlockIdx].name}: </span>
            {BLOCK_GROUPS[activeBlockIdx].desc}
          </div>
        </div>
      )}

      {selectedStage === 'export' && (
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="rounded-xl border border-amber-200 bg-white p-3.5 space-y-1">
            <div className="font-extrabold text-sm text-amber-800 flex items-center gap-2">
              <Layers className="w-4 h-4" /> .aia — Бастапқы жоба файлы
            </div>
            <p className="text-xs text-slate-700">Конструкторға қайта жүктеп, блоктар мен дизайнды өңдеуге арналған.</p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-white p-3.5 space-y-1">
            <div className="font-extrabold text-sm text-emerald-800 flex items-center gap-2">
              <Smartphone className="w-4 h-4" /> .apk — Android орнату файлы
            </div>
            <p className="text-xs text-slate-700">Смартфонға тікелей орнатылып орындалатын дайын қосымша (белгісіз дереккөз рұқсаты қажет).</p>
          </div>
          <div className="rounded-xl border border-blue-200 bg-white p-3.5 space-y-1">
            <div className="font-extrabold text-sm text-blue-800 flex items-center gap-2">
              <QrCode className="w-4 h-4" /> QR-код (MIT AI2 Companion)
            </div>
            <p className="text-xs text-slate-700">Бір ортақ Wi-Fi желісіндегі смартфонда жобаны лезде тестілеу.</p>
          </div>
          <div className="rounded-xl border border-slate-300 bg-white p-3.5 space-y-1">
            <div className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
              <Cpu className="w-4 h-4" /> aiStarter Эмулятор
            </div>
            <p className="text-xs text-slate-700">Android смартфоны болмаған жағдайда компьютерде виртуалды түрде іске қосу.</p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   3. 2.1 PRACTICAL CHECKLIST: IT_Dictionary.aia & .apk PROJECT
   ============================================================================ */
const CHECKLIST_ITEMS_82 = [
  'Жоба атауы ағылшын тілінде бірегей жазылған (IT_Dictionary) және Screen1, Screen2 экрандары қосылған',
  'Screen1-ге Жазу1, Жазу2 және 4 терминнен тұратын Тізім (Mobile App, Interface, Design, Constructor) орналастырылған',
  'Screen2-ге аударма шығаратын Жазу1–Жазу5 және «Артқа» батырмасы қосылған',
  'Screen1-де Тізім1.ТаңдауИндексі Screen2-ге бастапқы мән ретінде жіберіледі',
  'Screen2-де global num айнымалысы мен Егер... онда логикасы арқылы аударма қатесіз шығады',
  'MIT AI2 Companion (QR) немесе Эмуляторда тексеріліп, .aia, .apk және тест-жоспар дайын',
];

export function ITDictionaryChecklist82({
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
  const [checked, setChecked] = useState<boolean[]>(CHECKLIST_ITEMS_82.map(() => false));
  const [saved, setSaved] = useState(false);

  const count = checked.filter(Boolean).length;
  const pct = Math.round((count / CHECKLIST_ITEMS_82.length) * 100);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
            Практика 2.1 · Өзін-өзі тексеру чек-парағы
          </div>
          <h3 className="text-lg font-extrabold text-[#0f1b4d]">
            «IT_Dictionary» 2 экранды мобильді сөздік-аудармашысы
          </h3>
        </div>
        <span className="px-3 py-1 rounded-xl bg-blue-50 border border-blue-200 text-xs font-extrabold text-blue-800">
          Дайындық: {count}/{CHECKLIST_ITEMS_82.length} ({pct}%)
        </span>
      </div>

      <div className="space-y-2">
        {CHECKLIST_ITEMS_82.map((label, idx) => (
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
              workKey: 'app_proj_82',
              title: '8.2 · «IT_Dictionary» мобильді сөздік жобасы',
              summaryAnswer: `Орындалған қадамдар: ${count}/${CHECKLIST_ITEMS_82.length} (${pct}%)`,
              items: CHECKLIST_ITEMS_82.map((q, i) => ({
                q,
                a: checked[i] ? 'Орындалды' : 'Орындалмады',
                c: 'Орындалды',
                ok: checked[i],
                xp: checked[i] ? 5 : 0,
              })),
              score: pct,
              earnedXp,
            });
          }}
          className="tk-btn tk-btn-primary text-xs"
        >
          Жоба есебін сақтау (+30 XP дейін)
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
   4. 2.2 VIRTUAL LAB SIMULATOR: «AppCraft 3D: Конструктор және Эмулятор»
   ============================================================================ */
export function AppCraft3DSim({
  onComplete,
}: {
  onComplete: (res: { score: number; passed: boolean; items: WorkAnswerItem[] }) => void;
}) {
  const [navPlacement, setNavPlacement] = useState<'top' | 'bottom'>('top');
  const [listWidth, setListWidth] = useState<'auto' | 'fill'>('auto');
  const [passIndex, setPassIndex] = useState(false);
  const [useGlobalNum, setUseGlobalNum] = useState(false);
  const [useAiStarter, setUseAiStarter] = useState(false);
  const [exportFormat, setExportFormat] = useState<'aia_only' | 'apk_only' | 'both'>('aia_only');
  const [result, setResult] = useState<{ score: number; passed: boolean } | null>(null);

  const checkSolution = () => {
    const okErgo = navPlacement === 'bottom';
    const okDesigner = listWidth === 'fill';
    const okBlocks = passIndex && useGlobalNum;
    const okDeploy = useAiStarter && exportFormat === 'both';

    const score = (okErgo ? 20 : 0) + (okDesigner ? 25 : 0) + (okBlocks ? 35 : 0) + (okDeploy ? 20 : 0);
    const passed = score >= 75;
    setResult({ score, passed });

    const items: WorkAnswerItem[] = [
      {
        q: 'Эргономика: навигация батырмаларын 94% бас бармақ аймағына қою',
        a: navPlacement === 'bottom' ? 'Төменгі бөлік' : 'Жоғарғы бөлік',
        c: 'Төменгі бөлік',
        ok: okErgo,
        xp: okErgo ? 6 : 0,
      },
      {
        q: 'Дизайнер: Тізім (List) енін баптау',
        a: listWidth === 'fill' ? 'Толық толтыру (Fill parent)' : 'Автоматты',
        c: 'Толық толтыру (Fill parent)',
        ok: okDesigner,
        xp: okDesigner ? 8 : 0,
      },
      {
        q: 'Блоктар: Screen1 → Screen2 индекс жіберу және global num тексеру',
        a: okBlocks ? 'Индекс + global num қосылған' : 'Блоктар толық емес',
        c: 'Индекс + global num қосылған',
        ok: okBlocks,
        xp: okBlocks ? 10 : 0,
      },
      {
        q: 'Тестілеу және экспорт: aiStarter + .aia және .apk',
        a: okDeploy ? 'aiStarter + екі формат сақталды' : 'Жетіспеушілік бар',
        c: 'aiStarter + екі формат сақталды',
        ok: okDeploy,
        xp: okDeploy ? 6 : 0,
      },
    ];

    onComplete({ score, passed, items });
  };

  const reset = () => {
    setNavPlacement('top');
    setListWidth('auto');
    setPassIndex(false);
    setUseGlobalNum(false);
    setUseAiStarter(false);
    setExportFormat('aia_only');
    setResult(null);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-violet-700">
            Виртуалды тренажер · 100 балл (өту шегі — 75)
          </div>
          <h3 className="text-lg font-extrabold text-[#0f1b4d]">
            «AppCraft 3D: Конструктор және Эмулятор зертханасы»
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
        {/* Step 1 & 2: Ergonomics + Designer */}
        <div className="rounded-2xl border border-blue-200 bg-slate-50 p-4 space-y-3">
          <div className="text-xs font-extrabold text-blue-900">1–2. Эргономика және Дизайнер режимі</div>
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-slate-700">Навигация мәзірін орналастыру (20 балл):</div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setNavPlacement('top')}
                className={`flex-1 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  navPlacement === 'top' ? 'bg-slate-800 text-white border-slate-800' : 'bg-white border-slate-200 text-[#0f1b4d]'
                }`}
              >
                Жоғарыда
              </button>
              <button
                type="button"
                onClick={() => setNavPlacement('bottom')}
                className={`flex-1 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  navPlacement === 'bottom' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white border-slate-200 text-[#0f1b4d]'
                }`}
              >
                Төменгі бөлік (94%)
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-bold text-slate-700">Тізім (List) компонентінің ені (25 балл):</div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setListWidth('auto')}
                className={`flex-1 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  listWidth === 'auto' ? 'bg-slate-800 text-white border-slate-800' : 'bg-white border-slate-200 text-[#0f1b4d]'
                }`}
              >
                Автоматты
              </button>
              <button
                type="button"
                onClick={() => setListWidth('fill')}
                className={`flex-1 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  listWidth === 'fill' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-slate-200 text-[#0f1b4d]'
                }`}
              >
                Толық толтыру
              </button>
            </div>
          </div>
        </div>

        {/* Step 3 & 4: Blocks + Emulator/Export */}
        <div className="rounded-2xl border border-violet-200 bg-slate-50 p-4 space-y-3">
          <div className="text-xs font-extrabold text-violet-900">3–4. Блоктар және Эмулятор / Экспорт</div>
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={passIndex}
              onChange={(e) => setPassIndex(e.target.checked)}
              className="accent-violet-600"
            />
            Screen1 → Screen2 таңдалған индексті (ИндексВыбора) жіберу (+17.5 балл)
          </label>
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={useGlobalNum}
              onChange={(e) => setUseGlobalNum(e.target.checked)}
              className="accent-violet-600"
            />
            Screen2-де global num және «Егер... онда...» блогын қосу (+17.5 балл)
          </label>
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={useAiStarter}
              onChange={(e) => setUseAiStarter(e.target.checked)}
              className="accent-emerald-600"
            />
            aiStarter эмуляторын іске қосып тестілеу (+10 балл)
          </label>

          <div className="space-y-1.5 pt-1">
            <div className="text-xs font-bold text-slate-700">Экспорт форматы (+10 балл):</div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['aia_only', 'Тек .aia'],
                  ['apk_only', 'Тек .apk'],
                  ['both', '.aia және .apk'],
                ] as const
              ).map(([val, lbl]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setExportFormat(val)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    exportFormat === val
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
      </div>

      {/* Live phone preview strip on white background */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-center gap-3">
          <div className="w-16 h-24 rounded-xl border-2 border-slate-800 bg-white flex flex-col justify-between p-1.5 shrink-0">
            <div className={`h-3 rounded ${navPlacement === 'top' ? 'bg-amber-400' : 'bg-blue-500'}`} />
            <div className={`h-7 rounded border border-slate-200 bg-slate-100 ${listWidth === 'fill' ? 'w-full' : 'w-2/3 mx-auto'}`} />
            <div className={`h-3 rounded ${navPlacement === 'bottom' ? 'bg-emerald-500' : 'bg-slate-200'}`} />
          </div>
          <div className="text-xs text-slate-700 space-y-1">
            <div className="font-extrabold text-[#0f1b4d]">Тікелей алдын ала қарау</div>
            <div>Навигация: {navPlacement === 'bottom' ? 'Төменгі бөлік (оңтайлы)' : 'Жоғарғы бөлік (қолжетімсіз)'}</div>
            <div>Тізім ені: {listWidth === 'fill' ? 'Толық толтыру' : 'Автоматты'}</div>
          </div>
        </div>

        <button
          type="button"
          onClick={checkSolution}
          className="tk-btn tk-btn-primary text-xs inline-flex items-center gap-1.5"
        >
          <ShieldCheck className="w-4 h-4" /> Жобаны тексеру және бағалау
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
   5. 5.1 DIAGNOSTICS INSPECTOR: «MIT App Inventor Dual-Layer Inspector»
   ============================================================================ */
export function DualLayerInspector3D({
  activeId,
  onSelect,
}: {
  activeId: string;
  onSelect: (hs: HotspotSpec) => void;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
        Интерактивті схема · Түйінді таңдап тексеріңіз
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {LESSON82_HOTSPOTS.map((hs, idx) => {
          const isActive = hs.id === activeId;
          const accents = [
            { border: 'border-blue-500', bg: 'bg-blue-50', badge: 'bg-blue-600' },
            { border: 'border-violet-500', bg: 'bg-violet-50', badge: 'bg-violet-600' },
            { border: 'border-emerald-500', bg: 'bg-emerald-50', badge: 'bg-emerald-600' },
            { border: 'border-amber-500', bg: 'bg-amber-50', badge: 'bg-amber-600' },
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
