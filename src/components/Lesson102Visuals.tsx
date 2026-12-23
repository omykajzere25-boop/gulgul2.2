import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Calculator,
  CheckCircle2,
  Globe,
  Network,
  RotateCcw,
  Router,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { HotspotSpec } from '../data/lesson11Content';
import { LESSON102_HOTSPOTS } from '../data/lesson102Content';
import type { WorkAnswerItem } from '../types/curriculum';

type PacketMode = 'switch' | 'hub' | 'wan';

/* ============================================================================
   1. THREE.JS WHITE-STUDIO SOLID 3D NETWORK PACKET JOURNEY SCENE
   ============================================================================ */
function NetworkJourneyViewport({ mode }: { mode: PacketMode }) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<PacketMode>(mode);
  const centralMeshRef = useRef<THREE.Mesh | null>(null);
  const broadcastPacketsRef = useRef<THREE.Mesh[]>([]);
  const wanPacketRef = useRef<THREE.Mesh | null>(null);
  const lanPacketRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    modeRef.current = mode;
    if (centralMeshRef.current && centralMeshRef.current.material instanceof THREE.MeshStandardMaterial) {
      centralMeshRef.current.material.color.set(mode === 'hub' ? '#f59e0b' : '#2563eb');
    }
    broadcastPacketsRef.current.forEach((m) => {
      m.visible = mode === 'hub';
    });
    if (wanPacketRef.current) wanPacketRef.current.visible = mode === 'wan';
    if (lanPacketRef.current) lanPacketRef.current.visible = mode !== 'hub';
  }, [mode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 350;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#ffffff');

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(0, 4.4, 8.8);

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
    controls.target.set(0.3, 0.4, 0);
    controls.minDistance = 4.5;
    controls.maxDistance = 13;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    scene.add(new THREE.AmbientLight('#ffffff', 0.92));
    const keyLight = new THREE.DirectionalLight('#ffffff', 1.35);
    keyLight.position.set(5, 9, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#dbeafe', 0.55);
    fillLight.position.set(-5, 4, 2);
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

    const addLink = (a: THREE.Vector3, b: THREE.Vector3, color = '#94a3b8') => {
      const dist = a.distanceTo(b);
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, dist, 12),
        new THREE.MeshStandardMaterial({ color, roughness: 0.5 })
      );
      bar.position.copy(a).lerp(b, 0.5);
      bar.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        b.clone().sub(a).normalize()
      );
      scene.add(bar);
    };

    // 4 LAN Workstations (left side)
    const pcPositions: [number, number][] = [
      [-3.7, -1.6],
      [-3.7, -0.55],
      [-3.7, 0.55],
      [-3.7, 1.6],
    ];
    const pcVectors = pcPositions.map(([x, z]) => new THREE.Vector3(x, 0.35, z));

    pcPositions.forEach(([x, z]) => {
      const g = new THREE.Group();
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.14, 0.6),
        new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.55 })
      );
      base.position.set(x, 0.07, z);
      base.castShadow = true;
      base.receiveShadow = true;
      g.add(base);

      const monitor = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.52, 0.16),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.35, metalness: 0.35 })
      );
      monitor.position.set(x, 0.44, z);
      monitor.castShadow = true;
      g.add(monitor);

      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.38, 0.03),
        new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.25 })
      );
      screen.position.set(x + 0.0, 0.44, z + 0.08);
      g.add(screen);

      scene.add(g);
    });

    // Central Switch / Hub unit
    const centralPos = new THREE.Vector3(-1.1, 0.35, 0);
    const centralUnit = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.42, 1.6),
      new THREE.MeshStandardMaterial({
        color: modeRef.current === 'hub' ? '#f59e0b' : '#2563eb',
        roughness: 0.38,
        metalness: 0.2,
      })
    );
    centralUnit.position.copy(centralPos);
    centralUnit.castShadow = true;
    centralUnit.receiveShadow = true;
    scene.add(centralUnit);
    centralMeshRef.current = centralUnit;

    pcVectors.forEach((v) => addLink(v, centralPos, '#64748b'));

    // Router gateway (middle-right)
    const routerPos = new THREE.Vector3(1.5, 0.42, 0);
    const routerUnit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.72, 0.56, 28),
      new THREE.MeshStandardMaterial({ color: '#059669', roughness: 0.35, metalness: 0.25 })
    );
    routerUnit.position.copy(routerPos);
    routerUnit.castShadow = true;
    routerUnit.receiveShadow = true;
    scene.add(routerUnit);

    addLink(centralPos, routerPos, '#059669');

    // Remote WAN Server (far right)
    const serverPos = new THREE.Vector3(3.9, 0.85, 0);
    const serverUnit = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 1.7, 1.05),
      new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.35, metalness: 0.45 })
    );
    serverUnit.position.copy(serverPos);
    serverUnit.castShadow = true;
    serverUnit.receiveShadow = true;
    scene.add(serverUnit);

    for (let i = 0; i < 3; i++) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.14, 0.06),
        new THREE.MeshStandardMaterial({ color: i === 0 ? '#10b981' : '#38bdf8', roughness: 0.3 })
      );
      strip.position.set(serverPos.x, 0.45 + i * 0.38, serverPos.z + 0.53);
      scene.add(strip);
    }

    addLink(new THREE.Vector3(routerPos.x, 0.42, 0), new THREE.Vector3(serverPos.x, 0.42, 0), '#7c3aed');

    // Animated TCP Packet Cubes (solid opaque)
    const lanPacket = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.28, 0.28),
      new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.28 })
    );
    lanPacket.castShadow = true;
    scene.add(lanPacket);
    lanPacketRef.current = lanPacket;

    const wanPacket = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.32, 0.32),
      new THREE.MeshStandardMaterial({ color: '#7c3aed', roughness: 0.28 })
    );
    wanPacket.castShadow = true;
    wanPacket.visible = modeRef.current === 'wan';
    scene.add(wanPacket);
    wanPacketRef.current = wanPacket;

    const broadcastPackets = [0, 1, 2, 3].map(() => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.24, 0.24),
        new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.3 })
      );
      m.castShadow = true;
      m.visible = modeRef.current === 'hub';
      scene.add(m);
      return m;
    });
    broadcastPacketsRef.current = broadcastPackets;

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
      const phase = (t * 0.55) % 1;

      if (modeRef.current === 'hub') {
        broadcastPackets.forEach((p, idx) => {
          p.position.lerpVectors(centralPos, pcVectors[idx], phase);
          p.position.y = 0.7;
          p.rotation.y = t * 2;
        });
      } else if (modeRef.current === 'switch') {
        lanPacket.position.lerpVectors(pcVectors[0], pcVectors[3], phase < 0.5 ? 0 : 1);
        if (phase < 0.5) {
          lanPacket.position.lerpVectors(pcVectors[0], centralPos, phase * 2);
        } else {
          lanPacket.position.lerpVectors(centralPos, pcVectors[3], (phase - 0.5) * 2);
        }
        lanPacket.position.y = 0.72;
        lanPacket.rotation.y = t * 2;
      } else {
        // WAN mode: PC0 → Switch → Router → Server
        if (phase < 0.35) {
          lanPacket.position.lerpVectors(pcVectors[0], centralPos, phase / 0.35);
          lanPacket.position.y = 0.72;
          wanPacket.visible = false;
        } else if (phase < 0.65) {
          lanPacket.position.lerpVectors(centralPos, routerPos, (phase - 0.35) / 0.3);
          lanPacket.position.y = 0.78;
          wanPacket.visible = false;
        } else {
          wanPacket.visible = true;
          wanPacket.position.lerpVectors(
            new THREE.Vector3(routerPos.x, 0.75, 0),
            new THREE.Vector3(serverPos.x, 0.75, 0),
            (phase - 0.65) / 0.35
          );
          wanPacket.rotation.y = t * 2.4;
          lanPacket.position.copy(routerPos);
          lanPacket.position.y = 0.78;
        }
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

export function PacketJourney3DScene() {
  const [mode, setMode] = useState<PacketMode>('switch');

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
            3D-модель · Ақ студия
          </div>
          <h3 className="text-lg font-extrabold text-[#0f1b4d]">
            Хаттама пакеттерінің саяхаты: PC → Коммутатор → Маршрутизатор → Сервер
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('hub')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              mode === 'hub' ? 'bg-amber-600 text-white border-amber-600' : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
            }`}
          >
            Концентратор (бәріне)
          </button>
          <button
            type="button"
            onClick={() => setMode('switch')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              mode === 'switch' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
            }`}
          >
            Коммутатор (MAC-адресат)
          </button>
          <button
            type="button"
            onClick={() => setMode('wan')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              mode === 'wan' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
            }`}
          >
            Маршрутизатор → WAN Сервер
          </button>
        </div>
      </div>

      <NetworkJourneyViewport mode={mode} />

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs sm:text-sm text-[#0f1b4d]">
        {mode === 'hub' && (
          <span><b>Концентратор (Hub):</b> Бір портқа түскен пакет барлық қалған 4 компьютерге жаппай таратылады (артық трафик).</span>
        )}
        {mode === 'switch' && (
          <span><b>Коммутатор (Switch):</b> MAC-кестесіне сүйеніп, пакетті тек нақты адресат компьютеріне ғана жеткізеді.</span>
        )}
        {mode === 'wan' && (
          <span><b>Маршрутизатор (Router):</b> Ішкі <code>192.168.1.x</code> мекенжайын сыртқы «ақ» IP арқылы ауқымды желідегі (WAN) серверге бағыттайды.</span>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   2. 2D INTERACTIVE BITWISE AND SUBNET CALCULATOR: IP & MASK = SUBNET
   ============================================================================ */
const PRESETS_102 = [
  { label: '192.168.11.10 / 255.255.248.0', ip: [192, 168, 11, 10], mask: [255, 255, 248, 0] },
  { label: '192.168.1.15 / 255.255.255.0', ip: [192, 168, 1, 15], mask: [255, 255, 255, 0] },
  { label: '192.168.2.15 / 255.255.255.0', ip: [192, 168, 2, 15], mask: [255, 255, 255, 0] },
];

const toBin8 = (n: number) => n.toString(2).padStart(8, '0');

export function SubnetBitwiseAnd2D() {
  const [presetIdx, setPresetIdx] = useState(0);
  const preset = PRESETS_102[presetIdx];
  const network = preset.ip.map((v, i) => v & preset.mask[i]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-violet-700 flex items-center gap-1.5">
            <Calculator className="w-3.5 h-3.5" /> 2D-биттік ЖӘНЕ калькуляторы · Ақ фон
          </div>
          <h3 className="text-lg font-extrabold text-[#0f1b4d]">
            IP + Ішкі желі маскасы = Ішкі желі мекенжайы (биттік көбейту)
          </h3>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {PRESETS_102.map((p, idx) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setPresetIdx(idx)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              presetIdx === idx
                ? 'bg-violet-600 text-white border-violet-600'
                : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="min-w-[540px] space-y-2.5 font-mono text-xs">
          <div className="grid grid-cols-[95px_repeat(4,1fr)] gap-2 items-center">
            <span className="font-bold text-blue-800">IPv4</span>
            {preset.ip.map((oct, i) => (
              <div key={i} className="rounded-lg border border-blue-200 bg-white px-2.5 py-1.5 text-center">
                <div className="font-extrabold text-[#0f1b4d]">{oct}</div>
                <div className="text-[11px] text-blue-700 tracking-wider">{toBin8(oct)}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-[95px_repeat(4,1fr)] gap-2 items-center">
            <span className="font-bold text-amber-800">Маска (&)</span>
            {preset.mask.map((oct, i) => (
              <div key={i} className="rounded-lg border border-amber-200 bg-white px-2.5 py-1.5 text-center">
                <div className="font-extrabold text-[#0f1b4d]">{oct}</div>
                <div className="text-[11px] text-amber-700 tracking-wider">{toBin8(oct)}</div>
              </div>
            ))}
          </div>

          <div className="border-t-2 border-slate-300 pt-2.5 grid grid-cols-[95px_repeat(4,1fr)] gap-2 items-center">
            <span className="font-extrabold text-emerald-800">Ішкі желі</span>
            {network.map((oct, i) => (
              <div key={i} className="rounded-lg border-2 border-emerald-400 bg-emerald-50 px-2.5 py-1.5 text-center">
                <div className="font-extrabold text-emerald-950">{oct}</div>
                <div className="text-[11px] text-emerald-800 tracking-wider">{toBin8(oct)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs sm:text-sm text-emerald-950 font-bold">
        Нәтиже: <code>{preset.ip.join('.')}</code> &amp; <code>{preset.mask.join('.')}</code> ={' '}
        <code className="text-emerald-800 underline">{network.join('.')}</code>
      </div>
    </div>
  );
}

/* ============================================================================
   3. 2.1 PRACTICAL CHECKLIST: IPCONFIG / WHOER / NSLOOKUP REPORT
   ============================================================================ */
const CHECKLIST_ITEMS_102 = [
  'ipconfig (немесе ifconfig/ip a) арқылы ішкі IPv4, маска және негізгі шлюз анықталды',
  'IP мен маска екілік жүйеге ауыстырылып, биттік ЖӘНЕ арқылы ішкі желі мекенжайы есептелді',
  'whoer.net сервисінде сыртқы «ақ» IP, провайдер және статикалық/динамикалық күйі тексерілді',
  'nslookup zakon.kz арқылы домендік атауға сәйкес IP-мекенжай анықталды',
  'Скриншоттар мен шешімдер Тегі_Топ_10.2_Желі.pdf есебіне жинақталды',
];

export function NetworkDiagChecklist102({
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
  const [checked, setChecked] = useState<boolean[]>(CHECKLIST_ITEMS_102.map(() => false));
  const [saved, setSaved] = useState(false);

  const count = checked.filter(Boolean).length;
  const pct = Math.round((count / CHECKLIST_ITEMS_102.length) * 100);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
            Практика 2.1 · Өзін-өзі тексеру чек-парағы
          </div>
          <h3 className="text-lg font-extrabold text-[#0f1b4d]">
            Колледж зертханасының IP-адрестеуі және нақты желіні диагностикалау
          </h3>
        </div>
        <span className="px-3 py-1 rounded-xl bg-blue-50 border border-blue-200 text-xs font-extrabold text-blue-800">
          Дайындық: {count}/{CHECKLIST_ITEMS_102.length} ({pct}%)
        </span>
      </div>

      <div className="space-y-2">
        {CHECKLIST_ITEMS_102.map((label, idx) => (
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
              workKey: 'net_proj_102',
              title: '10.2 · IP-адрестеу және желі диагностикасы есебі',
              summaryAnswer: `Орындалған қадамдар: ${count}/${CHECKLIST_ITEMS_102.length} (${pct}%)`,
              items: CHECKLIST_ITEMS_102.map((q, i) => ({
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
          Диагностика есебін сақтау (+30 XP дейін)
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
   4. 2.2 VIRTUAL LAB SIMULATOR: «NetPacket Lab»
   ============================================================================ */
export function NetPacketLabSim({
  onComplete,
}: {
  onComplete: (res: { score: number; passed: boolean; items: WorkAnswerItem[] }) => void;
}) {
  const [lanDevice, setLanDevice] = useState<'hub' | 'switch'>('hub');
  const [ipChoice, setIpChoice] = useState<'grey_ok' | 'public_bad' | 'octet_bad'>('octet_bad');
  const [routerGateway, setRouterGateway] = useState(false);
  const [dnsEnabled, setDnsEnabled] = useState(false);
  const [result, setResult] = useState<{ score: number; passed: boolean } | null>(null);

  const checkSolution = () => {
    const okDev = lanDevice === 'switch';
    const okIp = ipChoice === 'grey_ok';
    const okGw = routerGateway;
    const okDns = dnsEnabled;

    const score = (okDev ? 25 : 0) + (okIp ? 30 : 0) + (okGw ? 25 : 0) + (okDns ? 20 : 0);
    const passed = score >= 75;
    setResult({ score, passed });

    const items: WorkAnswerItem[] = [
      {
        q: 'LAN жабдығын таңдау (артық трафикті азайту)',
        a: lanDevice === 'switch' ? 'Коммутатор (Switch)' : 'Концентратор (Hub)',
        c: 'Коммутатор (Switch)',
        ok: okDev,
        xp: okDev ? 8 : 0,
      },
      {
        q: 'Ішкі IPv4 және масканы тағайындау',
        a: ipChoice === 'grey_ok' ? '192.168.10.2 / 255.255.255.0' : ipChoice === 'public_bad' ? '8.8.8.8 / 255.255.255.0' : '192.168.300.1 / 255.255.255.0',
        c: '192.168.10.2 / 255.255.255.0',
        ok: okIp,
        xp: okIp ? 9 : 0,
      },
      {
        q: 'Маршрутизатор шлюзі (WAN 203.0.113.10 желісіне шығу)',
        a: okGw ? 'Шлюз бапталған' : 'Шлюз өшірулі',
        c: 'Шлюз бапталған',
        ok: okGw,
        xp: okGw ? 7 : 0,
      },
      {
        q: 'DNS-сервер арқылы college.kz доменін IP-ге аудару',
        a: okDns ? 'DNS іске қосылған' : 'DNS өшірулі',
        c: 'DNS іске қосылған',
        ok: okDns,
        xp: okDns ? 6 : 0,
      },
    ];

    onComplete({ score, passed, items });
  };

  const reset = () => {
    setLanDevice('hub');
    setIpChoice('octet_bad');
    setRouterGateway(false);
    setDnsEnabled(false);
    setResult(null);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
            Виртуалды тренажер · 100 балл (өту — 75)
          </div>
          <h3 className="text-lg font-extrabold text-[#0f1b4d]">
            «NetPacket Lab: Желі архитекторы және IP-маршруттау»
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
            <Network className="w-4 h-4" /> 1. LAN жабдығын таңдау (25 балл)
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setLanDevice('hub')}
              className={`flex-1 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                lanDevice === 'hub' ? 'bg-amber-600 text-white border-amber-600' : 'bg-white border-slate-200 text-[#0f1b4d]'
              }`}
            >
              Концентратор (Hub)
            </button>
            <button
              type="button"
              onClick={() => setLanDevice('switch')}
              className={`flex-1 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                lanDevice === 'switch' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-slate-200 text-[#0f1b4d]'
              }`}
            >
              Коммутатор (Switch)
            </button>
          </div>

          <div className="text-xs font-extrabold text-violet-900 pt-2">
            2. Ішкі IP-мекенжай және маска (30 балл)
          </div>
          <div className="space-y-1.5">
            {(
              [
                ['grey_ok', '192.168.10.2 / 255.255.255.0 (дұрыс ішкі «сұр» диапазон)'],
                ['public_bad', '8.8.8.8 / 255.255.255.0 (сыртқы DNS адресі)'],
                ['octet_bad', '192.168.300.1 / 255.255.255.0 (255-тен асқан октет)'],
              ] as const
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                onClick={() => setIpChoice(val)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                  ipChoice === val
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-white border-slate-200 text-[#0f1b4d]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-slate-50 p-4 space-y-3">
          <div className="text-xs font-extrabold text-emerald-900 flex items-center gap-1.5">
            <Router className="w-4 h-4" /> 3–4. Маршрутизатор және DNS (45 балл)
          </div>
          <label className="flex items-start gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={routerGateway}
              onChange={(e) => setRouterGateway(e.target.checked)}
              className="mt-0.5 accent-emerald-600"
            />
            Маршрутизатор шлюзін баптап, WAN веб-серверіне (203.0.113.10) жол ашу (+25 балл)
          </label>
          <label className="flex items-start gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={dnsEnabled}
              onChange={(e) => setDnsEnabled(e.target.checked)}
              className="mt-0.5 accent-blue-600"
            />
            DNS-серверді қосып, college.kz доменін TCP/IP пакеттері арқылы жүктеу (+20 балл)
          </label>

          <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-700 flex items-center gap-2 mt-2">
            <Globe className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              Күйі: {routerGateway && dnsEnabled && ipChoice === 'grey_ok' ? 'college.kz → 203.0.113.10 (қолжетімді)' : 'байланыс толық бапталмаған'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={checkSolution}
          className="tk-btn tk-btn-primary text-xs inline-flex items-center gap-1.5"
        >
          <ShieldCheck className="w-4 h-4" /> Желіні тексеру және бағалау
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
   5. 5.1 DIAGNOSTICS INSPECTOR: «NetCore 3D Protocol & Addressing Inspector»
   ============================================================================ */
export function NetCoreInspector3D({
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
        {LESSON102_HOTSPOTS.map((hs, idx) => {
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
