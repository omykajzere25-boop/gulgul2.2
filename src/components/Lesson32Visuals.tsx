import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  CheckCircle2,
  Cloud,
  Edit3,
  Eye,
  FileCheck2,
  FileText,
  Laptop,
  Lock,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Tablet,
  Wifi,
  WifiOff,
  XCircle,
} from 'lucide-react';
import type { HotspotSpec } from '../data/lesson11Content';
import { LESSON32_HOTSPOTS } from '../data/lesson32Content';
import type { WorkAnswerItem } from '../types/curriculum';

/* ============================================================================
   1. THREE.JS WHITE-STUDIO SOLID 3D CLOUD SYNC ECOSYSTEM SCENE
   ============================================================================ */
function CloudSyncThreeViewport({ offline }: { offline: boolean }) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const refs = useRef<{
    linkLaptop: THREE.Mesh;
    linkTablet: THREE.Mesh;
    linkPhone: THREE.Mesh;
    cacheBox: THREE.Mesh;
    pulseLaptop: THREE.Mesh;
    pulseTablet: THREE.Mesh;
    pulsePhone: THREE.Mesh;
    cloudRing: THREE.Mesh;
  } | null>(null);
  const offlineRef = useRef(offline);

  useEffect(() => {
    offlineRef.current = offline;
  }, [offline]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 340;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#ffffff');

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 45);
    camera.position.set(0, 2.9, 6.2);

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
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.target.set(0, 0.65, 0);

    // Bright studio lights
    scene.add(new THREE.AmbientLight('#ffffff', 0.92));
    const keyLight = new THREE.DirectionalLight('#ffffff', 1.35);
    keyLight.position.set(3.4, 5.8, 4.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#dbeafe', 0.72);
    fillLight.position.set(-3.6, 2.5, -2.5);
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

    // Central solid pedestal + Google Drive 15 GB Core server tower
    const coreBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.05, 0.16, 36),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5, metalness: 0.1 })
    );
    coreBase.position.set(0, 0.08, 0);
    coreBase.receiveShadow = true;
    coreBase.castShadow = true;
    scene.add(coreBase);

    const coreBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.68, 1.12, 32),
      new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.3, metalness: 0.2 })
    );
    coreBody.position.set(0, 0.72, 0);
    coreBody.castShadow = true;
    scene.add(coreBody);

    // Drive color accent rings (Blue / Emerald / Amber)
    const ringColors = ['#2563eb', '#10b981', '#f59e0b'];
    ringColors.forEach((col, i) => {
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.66, 0.045, 12, 36),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.3, metalness: 0.18 })
      );
      band.position.set(0, 0.42 + i * 0.28, 0);
      band.rotation.x = Math.PI / 2;
      scene.add(band);
    });

    // Cloud dome cap on top
    const cloudCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 28, 28),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.28, metalness: 0.08 })
    );
    cloudCap.position.set(0, 1.48, 0);
    cloudCap.castShadow = true;
    scene.add(cloudCap);

    const cloudSideL = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 24, 24),
      new THREE.MeshStandardMaterial({ color: '#e0f2fe', roughness: 0.3, metalness: 0.06 })
    );
    cloudSideL.position.set(-0.36, 1.38, 0);
    cloudSideL.castShadow = true;
    scene.add(cloudSideL);

    const cloudSideR = new THREE.Mesh(
      new THREE.SphereGeometry(0.3, 24, 24),
      new THREE.MeshStandardMaterial({ color: '#dbeafe', roughness: 0.3, metalness: 0.06 })
    );
    cloudSideR.position.set(0.34, 1.36, 0);
    cloudSideR.castShadow = true;
    scene.add(cloudSideR);

    const cloudRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.12, 0.04, 14, 48),
      new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.3, metalness: 0.2 })
    );
    cloudRing.position.set(0, 0.19, 0);
    cloudRing.rotation.x = Math.PI / 2;
    scene.add(cloudRing);

    // Helper for solid connecting rods
    const buildLink = (from: THREE.Vector3, to: THREE.Vector3, color: string) => {
      const dir = new THREE.Vector3().subVectors(to, from);
      const len = dir.length();
      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, len, 18),
        new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.22 })
      );
      mesh.position.copy(from).add(to).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      mesh.castShadow = true;
      return mesh;
    };

    // Device 1: Laptop (Left Front)
    const laptopPos = new THREE.Vector3(-2.45, 0.16, 0.75);
    const lapPad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.8, 0.12, 28),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.55 })
    );
    lapPad.position.set(laptopPos.x, 0.06, laptopPos.z);
    lapPad.receiveShadow = true;
    scene.add(lapPad);

    const lapBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.08, 0.68),
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.35, metalness: 0.25 })
    );
    lapBase.position.set(laptopPos.x, 0.18, laptopPos.z);
    lapBase.castShadow = true;
    scene.add(lapBase);

    const lapScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.64, 0.06),
      new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.28, metalness: 0.25 })
    );
    lapScreen.position.set(laptopPos.x, 0.49, laptopPos.z - 0.31);
    lapScreen.rotation.x = -0.18;
    lapScreen.castShadow = true;
    scene.add(lapScreen);

    const lapDisplay = new THREE.Mesh(
      new THREE.BoxGeometry(0.83, 0.52, 0.02),
      new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.25 })
    );
    lapDisplay.position.set(laptopPos.x, 0.49, laptopPos.z - 0.27);
    lapDisplay.rotation.x = -0.18;
    scene.add(lapDisplay);

    // Amber Chrome Offline Cache Buffer cube next to laptop
    const cacheBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.38, 0.38),
      new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.32, metalness: 0.15 })
    );
    cacheBox.position.set(laptopPos.x - 0.58, 0.31, laptopPos.z + 0.42);
    cacheBox.castShadow = true;
    scene.add(cacheBox);

    // Device 2: Tablet (Right Front)
    const tabPos = new THREE.Vector3(2.35, 0.16, 0.65);
    const tabPad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.66, 0.12, 28),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.55 })
    );
    tabPad.position.set(tabPos.x, 0.06, tabPos.z);
    tabPad.receiveShadow = true;
    scene.add(tabPad);

    const tabFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.56, 0.06),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.3, metalness: 0.25 })
    );
    tabFrame.position.set(tabPos.x, 0.42, tabPos.z);
    tabFrame.rotation.y = -0.35;
    tabFrame.castShadow = true;
    scene.add(tabFrame);

    const tabScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.64, 0.44, 0.02),
      new THREE.MeshStandardMaterial({ color: '#10b981', roughness: 0.28 })
    );
    tabScreen.position.set(tabPos.x - 0.015, 0.42, tabPos.z + 0.032);
    tabScreen.rotation.y = -0.35;
    scene.add(tabScreen);

    // Device 3: Smartphone (Back Right/Center)
    const phonePos = new THREE.Vector3(0.45, 0.16, -2.15);
    const phonePad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.52, 0.12, 28),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.55 })
    );
    phonePad.position.set(phonePos.x, 0.06, phonePos.z);
    phonePad.receiveShadow = true;
    scene.add(phonePad);

    const phoneBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.66, 0.06),
      new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.3, metalness: 0.25 })
    );
    phoneBody.position.set(phonePos.x, 0.48, phonePos.z);
    phoneBody.rotation.y = 0.25;
    phoneBody.castShadow = true;
    scene.add(phoneBody);

    const phoneScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.54, 0.02),
      new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.28 })
    );
    phoneScreen.position.set(phonePos.x + 0.01, 0.48, phonePos.z + 0.032);
    phoneScreen.rotation.y = 0.25;
    scene.add(phoneScreen);

    // Links to Cloud Core
    const linkLaptop = buildLink(
      new THREE.Vector3(laptopPos.x + 0.45, 0.35, laptopPos.z - 0.15),
      new THREE.Vector3(-0.55, 0.45, 0.18),
      '#059669'
    );
    const linkTablet = buildLink(
      new THREE.Vector3(0.55, 0.45, 0.18),
      new THREE.Vector3(tabPos.x - 0.35, 0.35, tabPos.z - 0.1),
      '#059669'
    );
    const linkPhone = buildLink(
      new THREE.Vector3(0.15, 0.45, -0.58),
      new THREE.Vector3(phonePos.x, 0.36, phonePos.z + 0.22),
      '#059669'
    );
    scene.add(linkLaptop, linkTablet, linkPhone);

    // Solid data pulse orbs
    const makePulse = (col: string) =>
      new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 18, 18),
        new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.35,
          roughness: 0.22,
        })
      );
    const pulseLaptop = makePulse('#2563eb');
    const pulseTablet = makePulse('#10b981');
    const pulsePhone = makePulse('#0284c7');
    scene.add(pulseLaptop, pulseTablet, pulsePhone);

    refs.current = {
      linkLaptop,
      linkTablet,
      linkPhone,
      cacheBox,
      pulseLaptop,
      pulseTablet,
      pulsePhone,
      cloudRing,
    };

    const pLapStart = new THREE.Vector3(laptopPos.x + 0.45, 0.38, laptopPos.z - 0.15);
    const pLapEnd = new THREE.Vector3(-0.55, 0.48, 0.18);
    const pTabStart = new THREE.Vector3(0.55, 0.48, 0.18);
    const pTabEnd = new THREE.Vector3(tabPos.x - 0.35, 0.38, tabPos.z - 0.1);
    const pPhStart = new THREE.Vector3(0.15, 0.48, -0.58);
    const pPhEnd = new THREE.Vector3(phonePos.x, 0.39, phonePos.z + 0.22);

    let rafId = 0;
    let t = 0;
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      t += 0.014;
      controls.update();

      const isOff = offlineRef.current;
      if (isOff) {
        pulseLaptop.visible = false;
        pulseTablet.visible = false;
        pulsePhone.visible = false;
        cacheBox.scale.setScalar(1 + Math.sin(t * 5) * 0.09);
        cacheBox.rotation.y = t * 1.4;
      } else {
        cacheBox.scale.setScalar(0.88);
        cacheBox.rotation.y = 0;
        const p1 = (t * 0.55) % 1;
        pulseLaptop.visible = true;
        pulseTablet.visible = true;
        pulsePhone.visible = true;
        pulseLaptop.position.lerpVectors(pLapStart, pLapEnd, p1);
        pulseTablet.position.lerpVectors(pTabStart, pTabEnd, p1);
        pulsePhone.position.lerpVectors(pPhStart, pPhEnd, p1);
      }
      cloudRing.rotation.z = t * 0.25;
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

  useEffect(() => {
    const r = refs.current;
    if (!r) return;
    (r.linkLaptop.material as THREE.MeshStandardMaterial).color.set(offline ? '#dc2626' : '#059669');
    (r.linkTablet.material as THREE.MeshStandardMaterial).color.set(offline ? '#94a3b8' : '#059669');
    (r.linkPhone.material as THREE.MeshStandardMaterial).color.set(offline ? '#94a3b8' : '#059669');
    (r.cacheBox.material as THREE.MeshStandardMaterial).color.set(offline ? '#f59e0b' : '#94a3b8');
    (r.cloudRing.material as THREE.MeshStandardMaterial).color.set(offline ? '#dc2626' : '#2563eb');
  }, [offline]);

  return <div ref={mountRef} className="w-full h-[330px] rounded-2xl overflow-hidden bg-white" />;
}

export function CloudSync3DScene() {
  const [offline, setOffline] = useState(false);

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
            3D Студия · Нақты уақыттағы бұлттық синхрондау
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
            Бұлттық синхрондау экожүйесі (Google Диск · 15 ГБ)
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Сахнаны тінтуірмен бұрып көріңіз. Интернет үзілгенде Chrome кэш-буфері қалай жұмыс істейтінін оффлайн батырмасы арқылы тексеріңіз.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOffline((o) => !o)}
          className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition cursor-pointer ${
            offline
              ? 'bg-amber-600 text-white shadow-sm'
              : 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700'
          }`}
        >
          {offline ? <WifiOff className="w-4 h-4" /> : <Wifi className="w-4 h-4" />}
          {offline ? 'Оффлайн режим (Chrome кэш белсенді)' : 'Онлайн · Интернетті үзіп көру'}
        </button>
      </div>

      {offline ? (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-900 flex items-start gap-2.5">
          <WifiOff className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <span>
            <b>Желі үзілді (Оффлайн режим):</b> Ноутбук пен Google Диск арасындағы арна тоқтады, бірақ <b>Chrome кэш-буфері</b> (сары текше) өзгерістерді уақытша сақтап тұр. Желі қосылған бойда планшет пен смартфон автоматты синхрондалады.
          </span>
        </div>
      ) : (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm text-emerald-900 flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>
            <b>Онлайн синхрондау белсенді:</b> Ноутбуктегі өзгеріс Google Диск арқылы планшет пен смартфонда лезде жаңаруда.
          </span>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <CloudSyncThreeViewport offline={offline} />
      </div>

      <div className="grid sm:grid-cols-4 gap-3">
        {[
          { icon: Cloud, title: 'Google Диск', desc: '15 ГБ тегін бұлттық қойма', color: 'text-blue-700 bg-blue-50 border-blue-200' },
          { icon: Laptop, title: 'Ноутбук', desc: offline ? 'Chrome кэш-буферге жазуда' : 'Деректі бұлтқа жіберуде', color: offline ? 'text-amber-800 bg-amber-50 border-amber-300' : 'text-slate-900 bg-slate-50 border-slate-200' },
          { icon: Tablet, title: 'Планшет', desc: offline ? 'Синхрондау күтілуде' : 'Жаңартылды ✓', color: 'text-emerald-800 bg-emerald-50 border-emerald-200' },
          { icon: Smartphone, title: 'Смартфон', desc: offline ? 'Синхрондау күтілуде' : 'Жаңартылды ✓', color: 'text-sky-800 bg-sky-50 border-sky-200' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className={`rounded-2xl border p-3.5 ${item.color}`}>
              <div className="flex items-center gap-2 text-xs font-extrabold">
                <Icon className="w-4 h-4" />
                {item.title}
              </div>
              <div className="text-[11px] mt-1 font-medium">{item.desc}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
   2. 2D WHITE-BACKGROUND ACCESS MATRIX & DOCUMENT LIFECYCLE
   ============================================================================ */
type RoleKey = 'edit' | 'comment' | 'view';

const ROLE_META: Record<
  RoleKey,
  {
    label: string;
    subtitle: string;
    color: string;
    icon: typeof Edit3;
    perms: { label: string; allowed: boolean }[];
  }
> = {
  edit: {
    label: 'Өңдеу (Editor)',
    subtitle: 'Мәтінді толық өзгерте алады, өшіре алады, жаңа бөлім қосады',
    color: '#2563eb',
    icon: Edit3,
    perms: [
      { label: 'Мәтінді оқу және көшіру', allowed: true },
      { label: 'Пікір мен ескертпе қалдыру', allowed: true },
      { label: '«Кеңес беру» ұсынысын енгізу', allowed: true },
      { label: 'Мәтінді тікелей өзгерту / өшіру', allowed: true },
      { label: 'Кесте мен сурет кірістіру', allowed: true },
    ],
  },
  comment: {
    label: 'Пікір жазу (Commenter)',
    subtitle: 'Тікелей өзгертпейді, тек ескертпе мен ұсыныс қалдырады',
    color: '#059669',
    icon: MessageSquare,
    perms: [
      { label: 'Мәтінді оқу және көшіру', allowed: true },
      { label: 'Пікір мен ескертпе қалдыру', allowed: true },
      { label: '«Кеңес беру» ұсынысын енгізу', allowed: true },
      { label: 'Мәтінді тікелей өзгерту / өшіру', allowed: false },
      { label: 'Кесте мен сурет кірістіру', allowed: false },
    ],
  },
  view: {
    label: 'Қарап шығу (Viewer)',
    subtitle: 'Құжатты тек оқи алады және басып шығара алады',
    color: '#475569',
    icon: Eye,
    perms: [
      { label: 'Мәтінді оқу және көшіру', allowed: true },
      { label: 'Пікір мен ескертпе қалдыру', allowed: false },
      { label: '«Кеңес беру» ұсынысын енгізу', allowed: false },
      { label: 'Мәтінді тікелей өзгерту / өшіру', allowed: false },
      { label: 'Кесте мен сурет кірістіру', allowed: false },
    ],
  },
};

export function CloudRolesAndLifecycle2D() {
  const [view, setView] = useState<'matrix' | 'lifecycle'>('matrix');
  const [role, setRole] = useState<RoleKey>('edit');
  const [convertOn, setConvertOn] = useState(true);
  const [suggestionState, setSuggestionState] = useState<'pending' | 'accepted' | 'rejected'>('pending');

  const activeRole = ROLE_META[role];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            2D Интерактивті схемалар · Ақ фон
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
            {view === 'matrix'
              ? 'Қолжетімділік матрицасы: 3 рөл — 3 мүмкіндік'
              : 'Құжат өмірлік циклі: Жүктеу, Түрлендіру және Кеңес беру'}
          </h3>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setView('matrix')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              view === 'matrix'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            3 рөл матрицасы
          </button>
          <button
            type="button"
            onClick={() => setView('lifecycle')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              view === 'lifecycle'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            Жүктеу & Кеңес беру
          </button>
        </div>
      </div>

      {view === 'matrix' ? (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-3 gap-3">
            {(['edit', 'comment', 'view'] as RoleKey[]).map((rk) => {
              const meta = ROLE_META[rk];
              const Icon = meta.icon;
              const selected = role === rk;
              return (
                <button
                  key={rk}
                  type="button"
                  onClick={() => setRole(rk)}
                  className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                    selected ? 'bg-slate-900 text-white border-slate-900 shadow-sm' : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-extrabold">
                    <Icon className="w-4 h-4" style={{ color: selected ? '#93c5fd' : meta.color }} />
                    {meta.label}
                  </div>
                  <p className={`text-xs mt-1 ${selected ? 'text-slate-300' : 'text-slate-600'}`}>
                    {meta.subtitle}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5">
            <div className="text-xs font-extrabold text-slate-900 mb-2">
              Интерфейс құралдары ({activeRole.label}):
            </div>
            {activeRole.perms.map((p) => (
              <div
                key={p.label}
                className={`flex items-center justify-between px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold ${
                  p.allowed
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-slate-50 border-slate-200 text-slate-400 line-through'
                }`}
              >
                <span>{p.label}</span>
                {p.allowed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-slate-700">Диск баптауы:</span>
            <button
              type="button"
              onClick={() => setConvertOn(true)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                convertOn ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              Түрлендіру ҚОСУЛЫ (.docx → Google Docs)
            </button>
            <button
              type="button"
              onClick={() => setConvertOn(false)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                !convertOn ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              Түрлендіру ӨШІРУЛІ (тек қарау)
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-3 overflow-x-auto">
            <svg viewBox="0 0 680 185" className="w-full min-w-[540px] h-auto block bg-white">
              {/* Source file */}
              <rect x="18" y="60" width="138" height="66" rx="14" fill="#f1f5f9" stroke="#475569" strokeWidth="2.5" />
              <text x="87" y="88" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#0f172a">
                Otchet.docx
              </text>
              <text x="87" y="108" textAnchor="middle" fontSize="10.5" fill="#475569">
                Компьютерден жүктеу
              </text>

              {/* Branch lines */}
              <line x1="156" y1="80" x2="245" y2="52" stroke={convertOn ? '#059669' : '#cbd5e1'} strokeWidth={convertOn ? 4.5 : 2} />
              <line x1="156" y1="106" x2="245" y2="136" stroke={!convertOn ? '#d97706' : '#cbd5e1'} strokeWidth={!convertOn ? 4.5 : 2} />

              {/* Top branch: Convert ON */}
              <rect x="245" y="18" width="190" height="62" rx="14" fill={convertOn ? '#059669' : '#f8fafc'} stroke="#059669" strokeWidth="2.5" />
              <text x="340" y="45" textAnchor="middle" fontSize="12" fontWeight="800" fill={convertOn ? '#ffffff' : '#0f172a'}>
                Google Құжаты форматы
              </text>
              <text x="340" y="64" textAnchor="middle" fontSize="10" fill={convertOn ? '#d1fae5' : '#64748b'}>
                Өңдеу + Кеңес беру белсенді
              </text>

              {/* Bottom branch: Convert OFF */}
              <rect x="245" y="106" width="190" height="62" rx="14" fill={!convertOn ? '#d97706' : '#f8fafc'} stroke="#d97706" strokeWidth="2.5" />
              <text x="340" y="133" textAnchor="middle" fontSize="12" fontWeight="800" fill={!convertOn ? '#ffffff' : '#0f172a'}>
                Бастапқы .docx күйі
              </text>
              <text x="340" y="152" textAnchor="middle" fontSize="10" fill={!convertOn ? '#fef3c7' : '#64748b'}>
                Тек қарау режимі
              </text>

              {/* Final box */}
              <line x1="435" y1="49" x2="500" y2="49" stroke={convertOn ? '#2563eb' : '#cbd5e1'} strokeWidth={convertOn ? 4 : 2} />
              <rect x="500" y="18" width="160" height="62" rx="14" fill={convertOn ? '#2563eb' : '#f1f5f9'} stroke="#2563eb" strokeWidth="2" />
              <text x="580" y="45" textAnchor="middle" fontSize="12" fontWeight="800" fill={convertOn ? '#ffffff' : '#64748b'}>
                Бірлескен редактура
              </text>
              <text x="580" y="64" textAnchor="middle" fontSize="10" fill={convertOn ? '#dbeafe' : '#64748b'}>
                Нақты уақытта
              </text>
            </svg>
          </div>

          {/* Interactive Suggestion card demo */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                «Кеңес беру» режимінің мысалы
              </div>
              <p className="text-xs sm:text-sm text-slate-900">
                Бұлттық жүйеде{' '}
                {suggestionState === 'pending' && (
                  <>
                    <span className="line-through text-slate-500">файлды қолмен сақтау</span>{' '}
                    <span className="bg-emerald-200 text-emerald-950 font-bold px-1.5 rounded">
                      барлық өзгеріс автоматты сақталады
                    </span>
                  </>
                )}
                {suggestionState === 'accepted' && (
                  <span className="font-bold text-emerald-800">барлық өзгеріс автоматты сақталады ✓</span>
                )}
                {suggestionState === 'rejected' && (
                  <span className="font-bold text-slate-800">файлды қолмен сақтау (ұсыныс қабылданбады)</span>
                )}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSuggestionState('accepted')}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer hover:bg-emerald-700"
              >
                Қабылдау
              </button>
              <button
                type="button"
                onClick={() => setSuggestionState('rejected')}
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer hover:bg-slate-50"
              >
                Бас тарту
              </button>
              {suggestionState !== 'pending' && (
                <button
                  type="button"
                  onClick={() => setSuggestionState('pending')}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   3. 2.1 TEAM PRACTICAL LAB CHECKLIST (gdocs_team_32)
   ============================================================================ */
const TEAM_CHECKS = [
  'Құжатқа атау («Заманауи IT-технологиялар: Топтық зерттеу») және колонтитулдар қосылды',
  '2 мүшеге «Өңдеу», 1 редакторға «Пікір жазу», оқытушыға «Қарап шығу / Пікір жазу» берілді',
  '2 бөлім, суреттер және 5 бағанды салыстырмалы кесте кірістірілді',
  'Кемінде 2 пікір жазылып, «Кеңес беру» режимінде 2 түзету ұсынылды',
  'Дайын құжат PDF (Тегі_Топ_3.2_GoogleDocs.pdf) форматында экспортталды',
];

export function CloudDocsTeamLab32({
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
  const [checked, setChecked] = useState<boolean[]>(TEAM_CHECKS.map(() => false));
  const [docUrl, setDocUrl] = useState('');
  const [saved, setSaved] = useState(false);

  const doneCount = checked.filter(Boolean).length;
  const pct = Math.round((doneCount / TEAM_CHECKS.length) * 100);

  const handleSubmit = () => {
    const items: WorkAnswerItem[] = TEAM_CHECKS.map((label, i) => ({
      q: label,
      a: checked[i] ? 'Орындалды' : 'Орындалмады',
      ok: checked[i],
      xp: checked[i] ? 6 : 0,
    }));
    if (docUrl.trim()) {
      items.push({
        q: 'Google Құжат сілтемесі',
        a: docUrl.trim(),
        ok: true,
        xp: 0,
      });
    }
    setSaved(true);
    onSave({
      workKey: 'gdocs_team_32',
      title: '3.2 · Командалық Google Docs жобасы',
      summaryAnswer: `${doneCount}/${TEAM_CHECKS.length} талап орындалды (${pct}%)`,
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
            2.1. Практикалық тапсырма 1 · Топтық жоба (3–4 студент)
          </div>
          <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
            Командалық IT-жоба құжатын бірлесіп әзірлеу және редактуралау
          </h3>
        </div>
        <span className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
          <FileCheck2 className="w-3.5 h-3.5 text-blue-700" />
          Тегі_Топ_3.2_GoogleDocs.pdf
        </span>
      </div>

      <div className="space-y-2">
        {TEAM_CHECKS.map((item, idx) => (
          <label
            key={item}
            className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs sm:text-sm cursor-pointer transition ${
              checked[idx]
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-semibold'
                : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-white'
            }`}
          >
            <input
              type="checkbox"
              checked={checked[idx]}
              onChange={() =>
                setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)))
              }
              className="accent-emerald-600 w-4 h-4 mt-0.5 shrink-0"
            />
            <span>{item}</span>
          </label>
        ))}
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-extrabold text-slate-800 block">
          Google Құжаттың белсенді сілтемесі (міндетті емес, оқытушы тексеруі үшін):
        </label>
        <input
          type="url"
          value={docUrl}
          onChange={(e) => setDocUrl(e.target.value)}
          placeholder="https://docs.google.com/document/d/..."
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-blue-500"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-bold text-slate-600">
          Орындалуы: {doneCount} / {TEAM_CHECKS.length} ({pct}%)
        </span>
        <button
          type="button"
          onClick={handleSubmit}
          className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-bold hover:bg-slate-800 cursor-pointer"
        >
          Жұмысты тіркеу (+30 XP)
        </button>
      </div>

      {saved && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          Топтық жұмыс оқытушы журналына сақталды!
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   4. 2.2 VIRTUAL LAB SIMULATOR: «CloudDocs Simulator»
   ============================================================================ */
export function CloudDocsSimulator({
  onComplete,
}: {
  onComplete: (result: { score: number; passed: boolean; items: WorkAnswerItem[] }) => void;
}) {
  const [convertEnabled, setConvertEnabled] = useState(false);
  const [shareRole, setShareRole] = useState<'edit' | 'comment' | 'view'>('edit');
  const [editorMode, setEditorMode] = useState<'edit' | 'suggest' | 'view'>('edit');
  const [offlineEnabled, setOfflineEnabled] = useState(false);
  const [finished, setFinished] = useState(false);

  const ok1 = convertEnabled;
  const ok2 = shareRole === 'view';
  const ok3 = editorMode === 'suggest';
  const ok4 = offlineEnabled;

  const score = (ok1 ? 25 : 0) + (ok2 ? 25 : 0) + (ok3 ? 25 : 0) + (ok4 ? 25 : 0);

  const handleFinish = () => {
    const passed = score >= 75;
    const items: WorkAnswerItem[] = [
      {
        q: '1) Otchet.docx файлын онлайн өңдеуге түрлендіру',
        a: convertEnabled ? 'Түрлендіру ҚОСУЛЫ' : 'Түрлендіру өшірулі',
        c: 'Түрлендіру ҚОСУЛЫ',
        ok: ok1,
        xp: ok1 ? 25 : 0,
      },
      {
        q: '2) «Оқу жоспары» жалпы сілтемесінің рұқсат деңгейі',
        a: shareRole === 'view' ? 'Қарап шығу' : shareRole === 'comment' ? 'Пікір жазу' : 'Өңдеу',
        c: 'Қарап шығу',
        ok: ok2,
        xp: ok2 ? 25 : 0,
      },
      {
        q: '3) Әріптестің мақаласын тексеру режимі',
        a: editorMode === 'suggest' ? 'Кеңес беру' : editorMode === 'edit' ? 'Өңдеу' : 'Қарау',
        c: 'Кеңес беру',
        ok: ok3,
        xp: ok3 ? 25 : 0,
      },
      {
        q: '4) Интернет үзілгендегі Chrome оффлайн режимі',
        a: offlineEnabled ? 'Оффлайн ҚОСУЛЫ' : 'Оффлайн өшірулі',
        c: 'Оффлайн ҚОСУЛЫ',
        ok: ok4,
        xp: ok4 ? 25 : 0,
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
            CloudDocs Simulator: Рөлдер мен форматтар шебері
          </h3>
        </div>
        <span className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-extrabold tabular-nums">
          Қауіпсіздік & Тиімділік: {score} / 100
        </span>
      </div>

      {/* Simulated Google Docs white toolbar controls */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-4">
        {/* Task 1 */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-extrabold text-slate-900">1. Otchet.docx файлын жүктеу (+25 балл)</div>
            <p className="text-xs text-slate-600 mt-0.5">Файлды онлайн өңдеуге болатындай етіп баптауды қосыңыз.</p>
          </div>
          <button
            type="button"
            onClick={() => setConvertEnabled((v) => !v)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
              convertEnabled ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-300'
            }`}
          >
            {convertEnabled ? 'Google форматына түрлендіру: ҚОСУЛЫ ✓' : 'Түрлендіруді қосу'}
          </button>
        </div>

        {/* Task 2 */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2.5">
          <div>
            <div className="text-xs font-extrabold text-slate-900">2. «Оқу жоспары» сілтемесіне рұқсат беру (+25 балл)</div>
            <p className="text-xs text-slate-600 mt-0.5">Барлық студенттер көреді, бірақ ешкім өшіре алмауы тиіс.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'edit' as const, label: 'Өңдеу' },
              { id: 'comment' as const, label: 'Пікір жазу' },
              { id: 'view' as const, label: 'Қарап шығу' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setShareRole(opt.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  shareRole === opt.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Task 3 */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2.5">
          <div>
            <div className="text-xs font-extrabold text-slate-900">3. Әріптестің мақаласын тексеру режимі (+25 балл)</div>
            <p className="text-xs text-slate-600 mt-0.5">Мәтінді рұқсатсыз өзгертпей, тек түзету ұсыныңыз.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'edit' as const, label: 'Өңдеу' },
              { id: 'suggest' as const, label: 'Кеңес беру' },
              { id: 'view' as const, label: 'Қарап шығу' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setEditorMode(opt.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  editorMode === opt.id
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Task 4 */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-extrabold text-slate-900">4. Интернет үзілді (симуляция) (+25 балл)</div>
            <p className="text-xs text-slate-600 mt-0.5">Жұмысты тоқтатпау үшін Chrome браузерінің функциясын қосыңыз.</p>
          </div>
          <button
            type="button"
            onClick={() => setOfflineEnabled((v) => !v)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
              offlineEnabled ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-700 border-slate-300'
            }`}
          >
            {offlineEnabled ? 'Chrome оффлайн режим: ҚОСУЛЫ ✓' : 'Оффлайн қолжетімділікті қосу'}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-slate-500">Өту шегі: кемінде 75 / 100 балл (+30 XP).</span>
        <button
          type="button"
          onClick={handleFinish}
          className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-bold hover:bg-blue-700 cursor-pointer"
        >
          Тексеру және нәтижені жіберу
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
            ? `Тренажер сәтті өтілді (${score}/100 балл)! Нәтиже журналға жазылды.`
            : `Нәтиже: ${score}/100 балл. 75+ балл жинау үшін баптауларды қайта тексеріңіз.`}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   5. 5.1 INTERACTIVE INSPECTOR: «CloudDocs Workspace Inspector» (WHITE BG)
   ============================================================================ */
export function CloudDocsWorkspaceInspector({
  activeHotspot,
  onSelectHotspot,
}: {
  activeHotspot: HotspotSpec;
  onSelectHotspot: (hs: HotspotSpec) => void;
}) {
  const nodes = [
    { hs: LESSON32_HOTSPOTS[0], x: 30, y: 28, color: '#2563eb', tag: '15 ГБ · .docx ↔ Docs' },
    { hs: LESSON32_HOTSPOTS[1], x: 340, y: 28, color: '#059669', tag: 'Auto-Save · Chrome кэш' },
    { hs: LESSON32_HOTSPOTS[2], x: 30, y: 150, color: '#0f172a', tag: 'Өңдеу / Пікір / Қарау' },
    { hs: LESSON32_HOTSPOTS[3], x: 340, y: 150, color: '#7c3aed', tag: 'Пікірлер & Кеңес беру' },
  ];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
      <div>
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          5.1. Интерактивті 3D-архитектура · Ақ фон
        </div>
        <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
          CloudDocs Workspace Inspector (4 негізгі түйін)
        </h3>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-3 overflow-x-auto">
        <svg viewBox="0 0 620 260" className="w-full min-w-[500px] h-auto block bg-white">
          {/* Solid connectors */}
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
        {LESSON32_HOTSPOTS.map((hs) => (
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
            <FileText className="w-3 h-3" />
            {hs.badge}
          </button>
        ))}
      </div>
    </div>
  );
}
