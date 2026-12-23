import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Compass,
  Crop,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import type { HotspotSpec } from '../data/lesson11Content';
import { LESSON52_HOTSPOTS } from '../data/lesson52Content';
import type { WorkAnswerItem } from '../types/curriculum';

/* ============================================================================
   1. THREE.JS WHITE-STUDIO SOLID 3D «8+8+Z+N» SPHERICAL CAPTURE RIG
   ============================================================================ */
function SphereRigViewport({
  autoRotate,
  showOverlap,
}: {
  autoRotate: boolean;
  showOverlap: boolean;
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const autoRotateRef = useRef(autoRotate);
  const overlapGroupRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    if (overlapGroupRef.current) {
      overlapGroupRef.current.visible = showOverlap;
    }
  }, [showOverlap]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#ffffff');

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(4.9, 3.2, 5.4);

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
    controls.minDistance = 3.6;
    controls.maxDistance = 12;
    controls.target.set(0, 1.35, 0);

    // Bright clean studio lighting
    scene.add(new THREE.AmbientLight('#ffffff', 0.96));
    const keyLight = new THREE.DirectionalLight('#ffffff', 1.35);
    keyLight.position.set(5, 8, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#dbeafe', 0.72);
    fillLight.position.set(-4.5, 2.5, -3.5);
    scene.add(fillLight);

    // Clean pure white floor + subtle slate grid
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

    const centerY = 1.65;
    const sphereR = 2.05;

    // Solid opaque tripod legs
    const legMat = new THREE.MeshStandardMaterial({
      color: '#1e293b',
      roughness: 0.42,
      metalness: 0.35,
    });
    for (let i = 0; i < 3; i++) {
      const angle = (i * Math.PI * 2) / 3 + 0.35;
      const top = new THREE.Vector3(Math.cos(angle) * 0.14, 1.18, Math.sin(angle) * 0.14);
      const bottom = new THREE.Vector3(Math.cos(angle) * 0.82, 0.03, Math.sin(angle) * 0.82);
      const dir = new THREE.Vector3().subVectors(bottom, top);
      const len = dir.length();
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.048, len, 12), legMat);
      leg.position.copy(top).addScaledVector(dir, 0.5);
      leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      leg.castShadow = true;
      scene.add(leg);

      // Rubber foot pad
      const foot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.075, 0.06, 12),
        new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.8 })
      );
      foot.position.set(bottom.x, 0.03, bottom.z);
      scene.add(foot);
    }

    // Center tripod column
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.09, 0.52, 16),
      legMat
    );
    col.position.set(0, 1.15, 0);
    col.castShadow = true;
    scene.add(col);

    // Leveling platform (slate disc + green bubble indicator)
    const levelBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.28, 0.08, 24),
      new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.38, metalness: 0.45 })
    );
    levelBase.position.set(0, 1.4, 0);
    levelBase.castShadow = true;
    scene.add(levelBase);

    const bubble = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 16, 16),
      new THREE.MeshStandardMaterial({ color: '#10b981', roughness: 0.2 })
    );
    bubble.position.set(0.21, 1.44, 0.08);
    scene.add(bubble);

    // Panoramic head L-bracket rotating group
    const rigGroup = new THREE.Group();
    rigGroup.position.set(0, centerY, 0);
    scene.add(rigGroup);

    const bracketMat = new THREE.MeshStandardMaterial({
      color: '#0284c7',
      roughness: 0.35,
      metalness: 0.55,
    });
    const baseArm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.07, 0.14), bracketMat);
    baseArm.position.set(0, -0.2, 0);
    rigGroup.add(baseArm);

    const uprightArm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.38, 0.14), bracketMat);
    uprightArm.position.set(-0.24, -0.02, 0);
    rigGroup.add(uprightArm);

    // Camera body + FishEye lens (nodal point at origin of rigGroup)
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.24, 0.2),
      new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.42, metalness: 0.25 })
    );
    body.position.set(0, 0, -0.22);
    body.castShadow = true;
    rigGroup.add(body);

    const lens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.095, 0.24, 20),
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.28, metalness: 0.65 })
    );
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 0, -0.02);
    lens.castShadow = true;
    rigGroup.add(lens);

    const frontGlass = new THREE.Mesh(
      new THREE.SphereGeometry(0.095, 20, 16),
      new THREE.MeshStandardMaterial({ color: '#0ea5e9', roughness: 0.12, metalness: 0.4 })
    );
    frontGlass.position.set(0, 0, 0.08);
    frontGlass.scale.set(1, 1, 0.55);
    rigGroup.add(frontGlass);

    // Bright red solid Nodal Point marker right inside lens optical center
    const nodalMarker = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 16, 16),
      new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.25, metalness: 0.1 })
    );
    nodalMarker.position.set(0, 0, 0);
    rigGroup.add(nodalMarker);

    // Spherical reference rings (solid crisp tubes)
    const ringMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.6 });
    const equatorRing = new THREE.Mesh(new THREE.TorusGeometry(sphereR, 0.018, 12, 64), ringMat);
    equatorRing.rotation.x = Math.PI / 2;
    equatorRing.position.y = centerY;
    scene.add(equatorRing);

    const meridian1 = new THREE.Mesh(new THREE.TorusGeometry(sphereR, 0.014, 12, 64), ringMat);
    meridian1.position.y = centerY;
    scene.add(meridian1);

    const meridian2 = new THREE.Mesh(new THREE.TorusGeometry(sphereR, 0.014, 12, 64), ringMat);
    meridian2.rotation.y = Math.PI / 2;
    meridian2.position.y = centerY;
    scene.add(meridian2);

    // Solid opaque 8+8 rectangular frame panels around sphere at ±30° elevation
    const overlapGroup = new THREE.Group();
    overlapGroup.position.y = centerY;
    overlapGroup.visible = showOverlap;
    scene.add(overlapGroup);
    overlapGroupRef.current = overlapGroup;

    const frameRows = [
      { elevDeg: -26, color: '#2563eb', edge: '#1d4ed8' },
      { elevDeg: 26, color: '#0284c7', edge: '#0369a1' },
    ];

    const panelW = 1.24;
    const panelH = 0.88;

    frameRows.forEach((row) => {
      const elevRad = (row.elevDeg * Math.PI) / 180;
      const rRow = Math.cos(elevRad) * sphereR;
      const yRow = centerY + Math.sin(elevRad) * sphereR;

      for (let i = 0; i < 8; i++) {
        const az = (i * Math.PI * 2) / 8;
        const pos = new THREE.Vector3(Math.sin(az) * rRow, yRow, Math.cos(az) * rRow);

        // Crisp solid rectangular frame tile
        const frameGroup = new THREE.Group();
        frameGroup.position.copy(pos);
        frameGroup.lookAt(0, centerY, 0);

        const tileMat = new THREE.MeshStandardMaterial({
          color: row.color,
          roughness: 0.38,
          metalness: 0.12,
        });

        // Build solid outer frame window (4 solid bars) so the camera stays completely visible!
        const barThick = 0.065;
        const topBar = new THREE.Mesh(new THREE.BoxGeometry(panelW, barThick, 0.04), tileMat);
        topBar.position.y = panelH / 2;
        const botBar = new THREE.Mesh(new THREE.BoxGeometry(panelW, barThick, 0.04), tileMat);
        botBar.position.y = -panelH / 2;
        const leftBar = new THREE.Mesh(new THREE.BoxGeometry(barThick, panelH, 0.04), tileMat);
        leftBar.position.x = -panelW / 2;
        const rightBar = new THREE.Mesh(new THREE.BoxGeometry(barThick, panelH, 0.04), tileMat);
        rightBar.position.x = panelW / 2;

        frameGroup.add(topBar, botBar, leftBar, rightBar);
        scene.add(frameGroup);

        // Solid green 20–30% overlap strip positioned halfway between adjacent frames
        const midAz = az + Math.PI / 8;
        const midPos = new THREE.Vector3(
          Math.sin(midAz) * (rRow * 0.99),
          Math.sin(elevRad) * sphereR,
          Math.cos(midAz) * (rRow * 0.99)
        );
        const overlapStrip = new THREE.Mesh(
          new THREE.BoxGeometry(0.18, panelH * 0.88, 0.045),
          new THREE.MeshStandardMaterial({ color: '#10b981', roughness: 0.32, metalness: 0.1 })
        );
        overlapStrip.position.copy(midPos);
        overlapStrip.lookAt(0, 0, 0);
        overlapGroup.add(overlapStrip);
      }
    });

    // Zenith (Z) top cap (solid crisp sky-blue disc)
    const zenithCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.72, 0.09, 28),
      new THREE.MeshStandardMaterial({ color: '#0ea5e9', roughness: 0.32, metalness: 0.18 })
    );
    zenithCap.position.set(0, centerY + sphereR, 0);
    zenithCap.castShadow = true;
    scene.add(zenithCap);

    // Nadir (N) bottom cap directly under tripod (solid crisp amber disc)
    const nadirCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.62, 0.05, 28),
      new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.42, metalness: 0.1 })
    );
    nadirCap.position.set(0, 0.025, 0);
    nadirCap.receiveShadow = true;
    scene.add(nadirCap);

    // Handle resize cleanly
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
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = clock.getDelta();
      if (autoRotateRef.current) {
        rigGroup.rotation.y += dt * 0.75;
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

export function Sphere88ZN3DScene() {
  const [autoRotate, setAutoRotate] = useState(true);
  const [showOverlap, setShowOverlap] = useState(true);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
            3D-сахна · Сфералық түсірілім торы
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d]">
            «8+8+Z+N» матрицасы, нодалды нүкте және 20–30% қабаттасу
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 bg-white text-[#0f1b4d] hover:bg-slate-50 cursor-pointer"
          >
            {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {autoRotate ? 'Тоқтату' : 'Айналдыру'}
          </button>
          <button
            type="button"
            onClick={() => setShowOverlap((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
              showOverlap
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white text-[#0f1b4d] border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            20–30% қабаттасу
          </button>
        </div>
      </div>

      <SphereRigViewport autoRotate={autoRotate} showOverlap={showOverlap} />

      <div className="grid sm:grid-cols-4 gap-2.5 text-xs">
        <div className="rounded-xl border border-sky-200 bg-white p-3">
          <div className="flex items-center gap-1.5 font-extrabold text-sky-800">
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-500 inline-block" /> Зенит (Z)
          </div>
          <p className="text-slate-600 mt-1">Ең жоғарғы аспан немесе төбе кадры (соңғы қадам).</p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-white p-3">
          <div className="flex items-center gap-1.5 font-extrabold text-amber-800">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block" /> Надир (N)
          </div>
          <p className="text-slate-600 mt-1">Штатив астындағы жер/еден кадры (бастапқы қадам).</p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-white p-3">
          <div className="flex items-center gap-1.5 font-extrabold text-emerald-800">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" /> Қабаттасу 20–30%
          </div>
          <p className="text-slate-600 mt-1">Әр көрші кадр түйісуіндегі міндетті жалғау аймағы.</p>
        </div>
        <div className="rounded-xl border border-rose-200 bg-white p-3">
          <div className="flex items-center gap-1.5 font-extrabold text-rose-800">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600 inline-block" /> Нодалды нүкте
          </div>
          <p className="text-slate-600 mt-1">Сәулелер қиылысы — параллаксты болдырмайтын ось.</p>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. 2D INTERACTIVE PARALLAX vs NODAL POINT + PIPELINE SCHEME (WHITE BG)
   ============================================================================ */
export function ParallaxVsNodal2D() {
  const [angle, setAngle] = useState(22);

  // Foreground pillar offset relative to background building
  const parallaxShift = angle * 1.15;
  const pipelineSteps = [
    {
      code: '1. IMPORT',
      title: 'Жүктеу',
      desc: '18 фотокадрды (8+8+Z+N) редакторға импорттау.',
      border: 'border-sky-200',
      badge: 'bg-sky-600',
    },
    {
      code: '2. STITCH',
      title: 'Желімдеп жапсыру',
      desc: 'Spherical проекция және Orientation түзетуі.',
      border: 'border-blue-200',
      badge: 'bg-blue-600',
    },
    {
      code: '3. CROP',
      title: 'Шегараны қию',
      desc: 'Артық қара аймақтарды автоматты/қолмен қию.',
      border: 'border-violet-200',
      badge: 'bg-violet-600',
    },
    {
      code: '4. EXPORT',
      title: 'Сақтау',
      desc: 'JPG (75% сапа) немесе өңдеуге TIFF форматы.',
      border: 'border-emerald-200',
      badge: 'bg-emerald-600',
    },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
            2D салыстырмалы анимация · Оптика
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d]">
            Нодалды нүкте мен параллакс әсерін салыстыру
          </h3>
        </div>
        <div className="flex items-center gap-3 text-xs font-bold text-[#0f1b4d]">
          <span>Бұрылу бұрышы: {angle > 0 ? `+${angle}°` : `${angle}°`}</span>
          <input
            type="range"
            min={-35}
            max={35}
            value={angle}
            onChange={(e) => setAngle(Number(e.target.value))}
            className="w-36 accent-blue-600 cursor-pointer"
          />
          <button
            type="button"
            onClick={() => setAngle(0)}
            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
            title="Бастапқы күй"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Left: Plain tripod -> Parallax error */}
        <div className="rounded-xl border border-rose-200 bg-white p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-rose-800">
              Қарапайым штатив (параллакс ақауы)
            </span>
            <span
              className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                Math.abs(angle) > 5
                  ? 'bg-rose-600 text-white'
                  : 'bg-emerald-600 text-white'
              }`}
            >
              {Math.abs(angle) > 5
                ? `Ығысу: ${Math.abs(Math.round(parallaxShift))}px`
                : 'Тура'}
            </span>
          </div>
          <svg
            viewBox="0 0 320 180"
            className="w-full h-44 rounded-lg border border-slate-200 bg-white"
          >
            {/* Background building */}
            <rect x="65" y="28" width="190" height="72" rx="4" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
            <rect x="85" y="44" width="28" height="22" fill="#cbd5e1" />
            <rect x="146" y="44" width="28" height="22" fill="#cbd5e1" />
            <rect x="207" y="44" width="28" height="22" fill="#cbd5e1" />
            <text x="160" y="92" textAnchor="middle" fontSize="9.5" fill="#475569" fontWeight="700">
              Алыс ғимарат (фон)
            </text>

            {/* Seam line */}
            <line
              x1="160"
              y1="14"
              x2="160"
              y2="168"
              stroke="#dc2626"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />

            {/* Foreground pillar shifting horizontally! */}
            <g transform={`translate(${parallaxShift}, 0)`}>
              <rect x="147" y="64" width="26" height="70" rx="3" fill="#dc2626" stroke="#991b1b" strokeWidth="1.5" />
              <text x="160" y="102" textAnchor="middle" fontSize="8.5" fill="#ffffff" fontWeight="700">
                Бағана
              </text>
            </g>

            {/* Offset camera pivot indicator */}
            <circle cx="160" cy="156" r="6" fill="#0f172a" />
            <rect
              x="148"
              y="138"
              width="24"
              height="12"
              rx="2"
              fill="#64748b"
              transform={`rotate(${angle * 0.5} 160 156)`}
            />
            <text x="160" y="174" textAnchor="middle" fontSize="9.5" fill="#991b1b" fontWeight="700">
              Тігіс сызығы үзіледі
            </text>
          </svg>
        </div>

        {/* Right: Panoramic head -> Nodal point lock */}
        <div className="rounded-xl border border-emerald-200 bg-white p-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-emerald-800">
              Панорамалық тірек (нодалды нүкте)
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-emerald-600 text-white">
              Ығысу: 0px
            </span>
          </div>
          <svg
            viewBox="0 0 320 180"
            className="w-full h-44 rounded-lg border border-slate-200 bg-white"
          >
            {/* Background building */}
            <rect x="65" y="28" width="190" height="72" rx="4" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
            <rect x="85" y="44" width="28" height="22" fill="#cbd5e1" />
            <rect x="146" y="44" width="28" height="22" fill="#cbd5e1" />
            <rect x="207" y="44" width="28" height="22" fill="#cbd5e1" />
            <text x="160" y="92" textAnchor="middle" fontSize="9.5" fill="#475569" fontWeight="700">
              Алыс ғимарат (фон)
            </text>

            {/* Seam line locked */}
            <line
              x1="160"
              y1="14"
              x2="160"
              y2="168"
              stroke="#059669"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />

            {/* Foreground pillar stays perfectly locked! */}
            <rect x="147" y="64" width="26" height="70" rx="3" fill="#059669" stroke="#065f46" strokeWidth="1.5" />
            <text x="160" y="102" textAnchor="middle" fontSize="8.5" fill="#ffffff" fontWeight="700">
              Бағана
            </text>

            {/* Nodal pivot right inside lens */}
            <g transform={`rotate(${angle * 0.5} 160 144)`}>
              <rect x="148" y="144" width="24" height="12" rx="2" fill="#0284c7" />
              <circle cx="160" cy="144" r="6" fill="#dc2626" stroke="#ffffff" strokeWidth="1.5" />
            </g>
            <text x="160" y="174" textAnchor="middle" fontSize="9.5" fill="#065f46" fontWeight="700">
              Кадрлар мінсіз түйіседі
            </text>
          </svg>
        </div>
      </div>

      {/* Pipeline scheme: IMPORT -> STITCH -> CROP -> EXPORT */}
      <div className="pt-2 border-t border-slate-100 space-y-3">
        <div className="text-xs font-extrabold text-[#0f1b4d]">
          Microsoft Image Composite Editor конвейері (4 қадам):
        </div>
        <div className="grid sm:grid-cols-4 gap-2.5">
          {pipelineSteps.map((st, idx) => (
            <div key={st.code} className={`relative rounded-xl border ${st.border} bg-white p-3`}>
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className={`text-[10px] font-extrabold text-white px-2 py-0.5 rounded-md ${st.badge}`}>
                  {st.code}
                </span>
                {idx < 3 && <ArrowRight className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />}
              </div>
              <div className="text-xs font-extrabold text-[#0f1b4d]">{st.title}</div>
              <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{st.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   3. PRACTICAL TASK 1 & 2 CHECKLIST / PASSPORT (LESSON 5.2)
   ============================================================================ */
export function PanoramaProjectChecklist52({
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
  const [tourLink, setTourLink] = useState('');
  const [saved, setSaved] = useState(false);

  const reqs = [
    {
      id: 'cam_setup',
      label: 'Камера/смартфонда қолмен фокус, ақ түс балансы және жарықтандыру бекітілді',
    },
    {
      id: 'overlap_zn',
      label: 'Екі нүкте де Надир (N) → қатарлар (20–30% қабаттасу) → Зенит (Z) ретімен түсірілді',
    },
    {
      id: 'lab_foye',
      label: 'Lab_Panorama.jpg және Foye_Panorama.jpg (Spherical, Crop, JPG 75%+) + TIFF нұсқасы дайын',
    },
    {
      id: 'pdf_report',
      label: 'Жинақтау кезеңдері көрсетілген қысқаша PDF-есеп дайындалды',
    },
    {
      id: 'hotspots',
      label: '2 аймақтық виртуалды турда кіру/қайту хотспоттары және ақпарат белгілері тексерілді',
    },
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
    if (tourLink.trim()) {
      items.push({
        q: 'Виртуалды тур сілтемесі / ескертпе',
        a: tourLink.trim(),
        ok: true,
      });
    }
    onSave({
      workKey: 'pano_proj_52',
      title: '5.2 · Сфералық панорама және 2 аймақтық тур паспорты',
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
            Практикум 2.1–2.2 · Өзін-өзі тексеру паспорты
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d]">
            Колледж зертханасы мен фойесінің 360° тур паспорты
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
          Виртуалды тур сілтемесі немесе PDF-есеп атауы (міндетті емес):
        </label>
        <input
          type="text"
          value={tourLink}
          onChange={(e) => {
            setSaved(false);
            setTourLink(e.target.value);
          }}
          placeholder="Мысалы: Lab_Panorama.jpg, Foye_Panorama.jpg, https://..."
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
   4. VIRTUAL LAB SIMULATOR: «PanoLab 360: Түсіруден Виртуалды турға дейін»
   ============================================================================ */
export function PanoLab360Sim({
  onComplete,
}: {
  onComplete: (result: { score: number; passed: boolean; items: WorkAnswerItem[] }) => void;
}) {
  const [rigType, setRigType] = useState<'plain' | 'nodal'>('plain');
  const [lensType, setLensType] = useState<'standard' | 'fisheye'>('standard');
  const [levelReady, setLevelReady] = useState(false);

  const [captureOrder, setCaptureOrder] = useState<'random' | 'n_rows_z'>('random');
  const [overlapPct, setOverlapPct] = useState(10);

  const [projection, setProjection] = useState<'flat' | 'spherical'>('flat');
  const [horizonFixed, setHorizonFixed] = useState(false);
  const [cropped, setCropped] = useState(false);

  const [exportFormat, setExportFormat] = useState<'gif' | 'jpg' | 'tiff'>('jpg');
  const [result, setResult] = useState<{ score: number; passed: boolean } | null>(null);

  const evaluate = () => {
    const step1Ok = rigType === 'nodal' && levelReady && lensType === 'fisheye';
    const step2Ok = captureOrder === 'n_rows_z' && overlapPct >= 20 && overlapPct <= 30;
    const step3Ok = projection === 'spherical' && horizonFixed && cropped;
    const step4Ok = exportFormat === 'tiff';

    const score =
      (step1Ok ? 25 : 0) +
      (step2Ok ? 25 : 0) +
      (step3Ok ? 25 : 0) +
      (step4Ok ? 25 : 0);
    const passed = score >= 75;

    const items: WorkAnswerItem[] = [
      {
        q: '1. Жабдық және нодалды нүкте калибрлеуі',
        a: `${rigType === 'nodal' ? 'Панорамалық тірек' : 'Қарапайым штатив'} · ${
          lensType === 'fisheye' ? 'FishEye' : 'Қарапайым объектив'
        } · Деңгей: ${levelReady ? 'Иә' : 'Жоқ'}`,
        c: 'Панорамалық тірек + FishEye + деңгейлік платформа',
        ok: step1Ok,
        xp: step1Ok ? 25 : 0,
      },
      {
        q: '2. Түсіру реті және қабаттасу',
        a: `${captureOrder === 'n_rows_z' ? 'Надир → қатарлар → Зенит' : 'Кездейсоқ'} · ${overlapPct}%`,
        c: 'Надир (N) → қатарлар (20–30%) → Зенит (Z)',
        ok: step2Ok,
        xp: step2Ok ? 25 : 0,
      },
      {
        q: '3. STITCH (Spherical / Orientation) және CROP',
        a: `${projection === 'spherical' ? 'Spherical' : 'Flat'} · Көкжиек: ${
          horizonFixed ? 'Түзетілген' : 'Қисық'
        } · Crop: ${cropped ? 'Иә' : 'Жоқ'}`,
        c: 'Spherical + Orientation түзетуі + CROP',
        ok: step3Ok,
        xp: step3Ok ? 25 : 0,
      },
      {
        q: '4. Надирді фоторедакторда өңдеуге арналған экспорт',
        a: exportFormat.toUpperCase(),
        c: 'TIFF (максималды сапа)',
        ok: step4Ok,
        xp: step4Ok ? 25 : 0,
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
            PanoLab 360 · Виртуалды симулятор (өту шегі: 75/100)
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d]">
            Міндет: Фоторедакторда надирді тазартуға арналған 360° панораманы дайындау
          </h3>
        </div>
        {result && (
          <span
            className={`px-3 py-1 rounded-xl text-xs font-extrabold ${
              result.passed
                ? 'bg-emerald-600 text-white'
                : 'bg-rose-600 text-white'
            }`}
          >
            {result.score}/100 · {result.passed ? 'Өтті ✓' : 'Қайталау қажет'}
          </span>
        )}
      </div>

      {/* Live preview white-studio status diagram */}
      <div className="grid sm:grid-cols-4 gap-2.5">
        <div className="rounded-xl border border-slate-200 bg-white p-3 text-center">
          <Camera className="w-5 h-5 mx-auto text-blue-600 mb-1" />
          <div className="text-[11px] font-bold text-slate-500">Жабдық</div>
          <div className="text-xs font-extrabold text-[#0f1b4d]">
            {rigType === 'nodal' ? 'Нодалды тірек' : 'Қарапайым штатив'}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3 text-center">
          <Compass className="w-5 h-5 mx-auto text-emerald-600 mb-1" />
          <div className="text-[11px] font-bold text-slate-500">Қабаттасу</div>
          <div className="text-xs font-extrabold text-[#0f1b4d]">{overlapPct}%</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3 text-center">
          <Crop className="w-5 h-5 mx-auto text-violet-600 mb-1" />
          <div className="text-[11px] font-bold text-slate-500">Проекция</div>
          <div className="text-xs font-extrabold text-[#0f1b4d]">
            {projection === 'spherical' ? 'Spherical' : 'Жазық (Flat)'}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3 text-center">
          <SlidersHorizontal className="w-5 h-5 mx-auto text-amber-600 mb-1" />
          <div className="text-[11px] font-bold text-slate-500">Экспорт</div>
          <div className="text-xs font-extrabold text-[#0f1b4d]">{exportFormat.toUpperCase()}</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Step 1 */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="text-xs font-extrabold text-[#0f1b4d]">
            1. Жабдық және нодалды нүкте (+25 балл)
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setRigType('plain')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                rigType === 'plain'
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              Қарапайым штатив
            </button>
            <button
              type="button"
              onClick={() => setRigType('nodal')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                rigType === 'nodal'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              Панорамалық тірек (нодалды)
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setLensType('standard')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                lensType === 'standard'
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              Қарапайым объектив
            </button>
            <button
              type="button"
              onClick={() => setLensType('fisheye')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                lensType === 'fisheye'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              FishEye объективі
            </button>
          </div>
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={levelReady}
              onChange={(e) => setLevelReady(e.target.checked)}
              className="accent-emerald-600"
            />
            Деңгейлік платформаны көлденең күйге келтіру
          </label>
        </div>

        {/* Step 2 */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="text-xs font-extrabold text-[#0f1b4d]">
            2. Түсіру реті және қабаттасу (+25 балл)
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCaptureOrder('random')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                captureOrder === 'random'
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              Кездейсоқ рет
            </button>
            <button
              type="button"
              onClick={() => setCaptureOrder('n_rows_z')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                captureOrder === 'n_rows_z'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              Надир (N) → Қатарлар → Зенит (Z)
            </button>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold text-slate-700">
              <span>Кадр қабаттасуы:</span>
              <span>{overlapPct}%</span>
            </div>
            <input
              type="range"
              min={5}
              max={60}
              step={5}
              value={overlapPct}
              onChange={(e) => setOverlapPct(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="text-[11px] text-slate-500">Ұсынылатын қабаттасу: 20–30%</div>
          </div>
        </div>

        {/* Step 3 */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="text-xs font-extrabold text-[#0f1b4d]">
            3. STITCH және CROP баптаулары (+25 балл)
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setProjection('flat')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                projection === 'flat'
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              Flat (Жазық)
            </button>
            <button
              type="button"
              onClick={() => setProjection('spherical')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                projection === 'spherical'
                  ? 'bg-violet-600 text-white border-violet-600'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              Spherical (Сфералық)
            </button>
          </div>
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={horizonFixed}
              onChange={(e) => setHorizonFixed(e.target.checked)}
              className="accent-violet-600"
            />
            Orientation арқылы көкжиек қисығын түзету
          </label>
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={cropped}
              onChange={(e) => setCropped(e.target.checked)}
              className="accent-violet-600"
            />
            CROP: қара шеткі аймақтарды қию
          </label>
        </div>

        {/* Step 4 */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="text-xs font-extrabold text-[#0f1b4d]">
            4. Экспорт форматын таңдау (+25 балл)
          </div>
          <p className="text-[11px] text-slate-600 leading-snug">
            Мақсат: панораманы басқа фоторедакторда (штативті өшіру үшін) сапасын жоғалтпай өңдеу.
          </p>
          <div className="flex flex-wrap gap-2">
            {(['gif', 'jpg', 'tiff'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setExportFormat(fmt)}
                className={`px-3.5 py-2 rounded-lg text-xs font-extrabold border cursor-pointer uppercase ${
                  exportFormat === fmt
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                {fmt}
              </button>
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
            <strong>
              Нәтиже: {result.score}/100 балл.
            </strong>{' '}
            {result.passed
              ? 'PanoLab 360 сәтті орындалды (+30 XP)! Нәтиже оқытушыға жіберілді.'
              : 'Өту шегі — 75 балл. Панорамалық тірек (нодалды нүкте), N→қатарлар→Z (20–30%), Spherical+Crop және TIFF таңдауын тексеріңіз.'}
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={evaluate}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-extrabold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
        >
          <AlertTriangle className="w-4 h-4" />
          Жинақтауды тексеру және бағалау
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
   5. DIGITAL DIAGNOSTICS 4-NODE INSPECTOR: «360° Rig & Stitch Analyzer»
   ============================================================================ */
export function RigStitchInspector3D({
  activeId,
  onSelect,
}: {
  activeId: string;
  onSelect: (hs: HotspotSpec) => void;
}) {
  const nodes = [
    { hs: LESSON52_HOTSPOTS[0], x: 30, y: 28, color: '#dc2626', tag: 'Камера + FishEye + Нодалды нүкте' },
    { hs: LESSON52_HOTSPOTS[1], x: 340, y: 28, color: '#0284c7', tag: 'Тірек + Платформа + Штатив' },
    { hs: LESSON52_HOTSPOTS[2], x: 30, y: 150, color: '#10b981', tag: '8+8+Z+N · 20–30% қабаттасу' },
    { hs: LESSON52_HOTSPOTS[3], x: 340, y: 150, color: '#7c3aed', tag: 'IMPORT → STITCH → CROP → EXPORT' },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
      <div className="text-xs font-extrabold text-[#0f1b4d]">
        Интерактивті сызба: «360° Rig & Stitch Analyzer» (түйінді басыңыз)
      </div>

      <svg
        viewBox="0 0 610 265"
        className="w-full rounded-xl border border-slate-200 bg-white"
      >
        {/* Solid connection arrows */}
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
              <text
                x={x + 34}
                y={y + 24}
                fontSize="11"
                fontWeight="800"
                fill="#0f1b4d"
              >
                {hs.badge}
              </text>
              <text
                x={x + 14}
                y={y + 49}
                fontSize="12"
                fontWeight="700"
                fill="#0f1b4d"
              >
                {hs.title.slice(0, 32)}
              </text>
              <text
                x={x + 14}
                y={y + 70}
                fontSize="10.5"
                fontWeight="600"
                fill="#475569"
              >
                {tag}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap gap-2">
        {LESSON52_HOTSPOTS.map((hs) => (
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
