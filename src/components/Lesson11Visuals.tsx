import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Monitor,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';

type WindowSide = 'left' | 'front' | 'right';
type MonitorHeightMode = 'low' | 'eye' | 'high';
type MousePosMode = 'close' | 'far';
type CableMode = 'channel' | 'floor';
type PrivacyMode = 'shielded' | 'exposed';

interface WorkstationSceneProps {
  monitorDistCm: number;
  kneeAngleDeg: number;
  windowSide: WindowSide;
  monitorHeight: MonitorHeightMode;
  mousePos: MousePosMode;
  cableMode: CableMode;
  privacyMode: PrivacyMode;
  highlightZone?: string | null;
}

function WorkstationThreeViewport({
  monitorDistCm,
  kneeAngleDeg,
  windowSide,
  monitorHeight,
  mousePos,
  cableMode,
  privacyMode,
  highlightZone,
}: WorkstationSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneStateRef = useRef<{
    monitorGroup: THREE.Group;
    monitorStand: THREE.Mesh;
    screenMesh: THREE.Mesh;
    chairGroup: THREE.Group;
    seatGroup: THREE.Group;
    windowGroup: THREE.Group;
    sunBeam: THREE.Mesh;
    mouseMesh: THREE.Mesh;
    cableFloor: THREE.Mesh;
    cableChannel: THREE.Mesh;
    headMesh: THREE.Mesh;
    torsoGroup: THREE.Group;
    rightForearm: THREE.Mesh;
    leftLowerLeg: THREE.Mesh;
    rightLowerLeg: THREE.Mesh;
    neckRing: THREE.Mesh;
    backRing: THREE.Mesh;
    wristRing: THREE.Mesh;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#eef5ff');

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 40);
    camera.position.set(2.4, 1.85, 2.55);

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
    controls.minDistance = 1.6;
    controls.maxDistance = 5.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.target.set(0, 0.85, 0);

    // Lighting
    const ambient = new THREE.AmbientLight('#ffffff', 0.72);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#fff7ed', 1.25);
    keyLight.position.set(-2.6, 3.2, 1.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#bae6fd', 0.55);
    fillLight.position.set(2.2, 2.2, 2.0);
    scene.add(fillLight);

    // Floor & Grid
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(7, 7),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.88 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(6, 12, '#cbd5e1', '#dbeafe');
    grid.position.y = 0.002;
    scene.add(grid);

    // Desk
    const deskGroup = new THREE.Group();
    const deskTop = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.05, 0.78),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.45 })
    );
    deskTop.position.set(0, 0.74, 0);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    deskGroup.add(deskTop);

    const legMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.4, roughness: 0.45 });
    [
      [-0.65, 0.36, -0.32],
      [0.65, 0.36, -0.32],
      [-0.65, 0.36, 0.32],
      [0.65, 0.36, 0.32],
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.72, 0.05), legMat);
      leg.position.set(lx, ly, lz);
      leg.castShadow = true;
      deskGroup.add(leg);
    });

    // Keyboard pull-out shelf & keyboard
    const kbShelf = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.025, 0.28),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5 })
    );
    kbShelf.position.set(-0.04, 0.67, 0.29);
    deskGroup.add(kbShelf);

    const keyboard = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.02, 0.14),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.4 })
    );
    keyboard.position.set(-0.08, 0.695, 0.28);
    deskGroup.add(keyboard);

    // Mouse
    const mouseMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.065, 0.028, 0.105),
      new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.35 })
    );
    mouseMesh.position.set(0.22, 0.7, 0.28);
    deskGroup.add(mouseMesh);

    // Cables (channel vs floor)
    const cableChannel = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.045, 0.06),
      new THREE.MeshStandardMaterial({ color: '#10b981', roughness: 0.5 })
    );
    cableChannel.position.set(0, 0.68, -0.32);
    deskGroup.add(cableChannel);

    const cableFloor = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.015, 8, 24, Math.PI),
      new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.5 })
    );
    cableFloor.position.set(0.28, 0.04, 0.55);
    cableFloor.rotation.x = Math.PI / 2;
    deskGroup.add(cableFloor);

    // System unit on side shelf
    const sysUnit = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.42, 0.44),
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.45 })
    );
    sysUnit.position.set(-0.56, 0.38, -0.05);
    sysUnit.castShadow = true;
    deskGroup.add(sysUnit);

    scene.add(deskGroup);

    // Monitor
    const monitorGroup = new THREE.Group();
    const monitorBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.02, 0.18),
      new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.3 })
    );
    monitorBase.position.set(0, 0.77, -0.2);
    monitorGroup.add(monitorBase);

    const monitorStand = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.22, 0.04),
      new THREE.MeshStandardMaterial({ color: '#475569' })
    );
    monitorStand.position.set(0, 0.88, -0.22);
    monitorGroup.add(monitorStand);

    const monitorFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.36, 0.03),
      new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.35 })
    );
    monitorFrame.position.set(0, 1.07, -0.2);
    monitorFrame.castShadow = true;
    monitorGroup.add(monitorFrame);

    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.58, 0.32),
      new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#0284c7',
        emissiveIntensity: 0.45,
        roughness: 0.2,
      })
    );
    screenMesh.position.set(0, 1.07, -0.183);
    monitorGroup.add(screenMesh);
    scene.add(monitorGroup);

    // Adjustable Ergonomic Chair & Articulated Student Figure
    const chairGroup = new THREE.Group();
    chairGroup.position.set(0, 0, 0.56);

    const chairBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.26, 0.04, 16),
      new THREE.MeshStandardMaterial({ color: '#334155' })
    );
    chairBase.position.y = 0.04;
    chairGroup.add(chairBase);

    const chairStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 0.42, 12),
      new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.5 })
    );
    chairStem.position.y = 0.24;
    chairGroup.add(chairStem);

    const seatGroup = new THREE.Group();
    seatGroup.position.y = 0.46;

    const seatCushion = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.06, 0.44),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.6 })
    );
    seatCushion.castShadow = true;
    seatGroup.add(seatCushion);

    const backrest = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.48, 0.05),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.6 })
    );
    backrest.position.set(0, 0.28, 0.21);
    backrest.castShadow = true;
    seatGroup.add(backrest);

    // Articulated Stylized Student Avatar
    const bodyMat = new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.5 });
    const skinMat = new THREE.MeshStandardMaterial({ color: '#fcd34d', roughness: 0.6 });
    const limbMat = new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.55 });

    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, 0.05, 0.04);

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.42, 0.18), bodyMat);
    torso.position.set(0, 0.24, 0);
    torso.castShadow = true;
    torsoGroup.add(torso);

    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 20), skinMat);
    headMesh.position.set(0, 0.57, -0.02);
    headMesh.castShadow = true;
    torsoGroup.add(headMesh);

    const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 0.34), bodyMat);
    leftArm.position.set(-0.18, 0.26, -0.18);
    leftArm.rotation.x = 0.22;
    torsoGroup.add(leftArm);

    const rightForearm = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 0.34), bodyMat);
    rightForearm.position.set(0.18, 0.26, -0.18);
    rightForearm.rotation.x = 0.22;
    torsoGroup.add(rightForearm);

    // Stress indicator rings (neck, back, wrist)
    const neckRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.09, 0.018, 10, 24),
      new THREE.MeshBasicMaterial({ color: '#10b981' })
    );
    neckRing.rotation.x = Math.PI / 2;
    neckRing.position.set(0, 0.46, 0);
    torsoGroup.add(neckRing);

    const backRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.17, 0.018, 10, 24),
      new THREE.MeshBasicMaterial({ color: '#10b981' })
    );
    backRing.rotation.x = Math.PI / 2;
    backRing.position.set(0, 0.16, 0);
    torsoGroup.add(backRing);

    const wristRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.055, 0.014, 10, 20),
      new THREE.MeshBasicMaterial({ color: '#10b981' })
    );
    wristRing.position.set(0.18, 0.23, -0.32);
    torsoGroup.add(wristRing);

    seatGroup.add(torsoGroup);

    // Thighs & Lower legs
    [-0.11, 0.11].forEach((lx) => {
      const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 0.38), limbMat);
      thigh.position.set(lx, 0.04, -0.16);
      seatGroup.add(thigh);
    });

    const leftLowerLeg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.42, 0.09), limbMat);
    leftLowerLeg.position.set(-0.11, -0.18, -0.32);
    seatGroup.add(leftLowerLeg);

    const rightLowerLeg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.42, 0.09), limbMat);
    rightLowerLeg.position.set(0.11, -0.18, -0.32);
    seatGroup.add(rightLowerLeg);

    chairGroup.add(seatGroup);
    scene.add(chairGroup);

    // Window & Sunlight Beam
    const windowGroup = new THREE.Group();
    const winFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.1, 1.3),
      new THREE.MeshStandardMaterial({ color: '#93c5fd', roughness: 0.3 })
    );
    winFrame.position.set(0, 1.45, 0);
    windowGroup.add(winFrame);

    const sunBeam = new THREE.Mesh(
      new THREE.ConeGeometry(0.65, 2.3, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#fef08a',
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    sunBeam.rotation.z = -Math.PI / 2.4;
    sunBeam.position.set(1.05, 1.25, 0);
    windowGroup.add(sunBeam);

    scene.add(windowGroup);

    sceneStateRef.current = {
      monitorGroup,
      monitorStand,
      screenMesh,
      chairGroup,
      seatGroup,
      windowGroup,
      sunBeam,
      mouseMesh,
      cableFloor,
      cableChannel,
      headMesh,
      torsoGroup,
      rightForearm,
      leftLowerLeg,
      rightLowerLeg,
      neckRing,
      backRing,
      wristRing,
    };

    let rafId = 0;
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      envTex.dispose();
      pmrem.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Reactive updates on slider / option changes
  useEffect(() => {
    const st = sceneStateRef.current;
    if (!st) return;

    // 1. Monitor distance (40..90 cm -> Z offset)
    const distNorm = (monitorDistCm - 65) / 100; // negative = closer
    st.monitorGroup.position.z = -distNorm * 0.65;

    // 2. Monitor height
    const monYOffset = monitorHeight === 'eye' ? 0 : monitorHeight === 'high' ? 0.14 : -0.11;
    st.monitorGroup.position.y = monYOffset;

    // 3. Chair height & knee angle (90° ideal)
    const heightDelta = (kneeAngleDeg - 90) * 0.0032;
    st.seatGroup.position.y = 0.46 + heightDelta;
    const legTilt = ((kneeAngleDeg - 90) * Math.PI) / 180;
    st.leftLowerLeg.rotation.x = legTilt * 0.55;
    st.rightLowerLeg.rotation.x = legTilt * 0.55;

    // 4. Posture lean when distance < 55 or > 75 or monitor low
    const isDistanceOk = monitorDistCm >= 60 && monitorDistCm <= 70;
    const isNeckOk = isDistanceOk && monitorHeight === 'eye';
    const isBackOk = kneeAngleDeg >= 85 && kneeAngleDeg <= 95 && isDistanceOk;
    st.torsoGroup.rotation.x = isDistanceOk ? 0 : monitorDistCm < 55 ? 0.18 : -0.14;
    st.headMesh.rotation.x = monitorHeight === 'low' ? 0.28 : monitorHeight === 'high' ? -0.22 : 0;

    // 5. Mouse position
    st.mouseMesh.position.x = mousePos === 'close' ? 0.22 : 0.54;
    st.rightForearm.rotation.y = mousePos === 'close' ? 0 : -0.42;

    // 6. Window position & glare
    if (windowSide === 'left') {
      st.windowGroup.position.set(-1.65, 0, 0.1);
      st.windowGroup.rotation.y = 0;
    } else if (windowSide === 'front') {
      st.windowGroup.position.set(0, 0, -1.35);
      st.windowGroup.rotation.y = -Math.PI / 2;
    } else {
      st.windowGroup.position.set(1.65, 0, 0.1);
      st.windowGroup.rotation.y = Math.PI;
    }

    const screenMat = st.screenMesh.material as THREE.MeshStandardMaterial;
    if (windowSide !== 'left') {
      screenMat.emissive.set('#fbbf24');
      screenMat.emissiveIntensity = 0.72;
    } else if (privacyMode === 'exposed') {
      screenMat.emissive.set('#f43f5e');
      screenMat.emissiveIntensity = 0.55;
    } else {
      screenMat.emissive.set('#0284c7');
      screenMat.emissiveIntensity = 0.45;
    }

    // 7. Monitor privacy yaw
    st.monitorGroup.rotation.y = privacyMode === 'exposed' ? -0.45 : 0;

    // 8. Cables
    st.cableChannel.visible = cableMode === 'channel';
    st.cableFloor.visible = cableMode === 'floor';

    // 9. Indicator rings
    (st.neckRing.material as THREE.MeshBasicMaterial).color.set(
      highlightZone === 'neck' || !isNeckOk ? '#ef4444' : '#10b981'
    );
    (st.backRing.material as THREE.MeshBasicMaterial).color.set(
      highlightZone === 'back' || !isBackOk ? '#ef4444' : '#10b981'
    );
    (st.wristRing.material as THREE.MeshBasicMaterial).color.set(
      highlightZone === 'wrist' || mousePos === 'far' ? '#ef4444' : '#10b981'
    );
  }, [
    monitorDistCm,
    kneeAngleDeg,
    windowSide,
    monitorHeight,
    mousePos,
    cableMode,
    privacyMode,
    highlightZone,
  ]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[330px] sm:h-[380px] rounded-2xl overflow-hidden border border-blue-200/80 bg-[#eef5ff] cursor-grab active:cursor-grabbing"
    />
  );
}

/* ============================================================================
   1.4.1. ИНТЕРАКТИВТІ 3D-МОДЕЛЬ: «ИДЕАЛ IT-ЖҰМЫС ОРНЫ»
   ============================================================================ */
export function Workstation3DScene() {
  const [distCm, setDistCm] = useState(65);
  const [kneeDeg, setKneeDeg] = useState(90);
  const [windowSide, setWindowSide] = useState<WindowSide>('left');
  const [monitorHeight, setMonitorHeight] = useState<MonitorHeightMode>('eye');
  const [mousePos, setMousePos] = useState<MousePosMode>('close');
  const [hoverZone, setHoverZone] = useState<string | null>(null);

  const distOk = distCm >= 60 && distCm <= 70;
  const kneeOk = kneeDeg >= 85 && kneeDeg <= 95;
  const lightOk = windowSide === 'left';
  const mouseOk = mousePos === 'close';
  const heightOk = monitorHeight === 'eye';

  const stressZones = [
    {
      id: 'neck',
      label: 'Мойын',
      ok: distOk && heightOk,
      tip: distOk && heightOk ? 'Жүктеме қалыпты (60–70 см, көз деңгейі)' : 'Ауыртпалық: экран тым жақын/алыс немесе деңгейі қате',
    },
    {
      id: 'shoulder',
      label: 'Иық',
      ok: lightOk && mouseOk,
      tip: lightOk && mouseOk ? 'Иық бос, жарық сол жақтан' : 'Тартылу: тінтуір алшақ немесе экран жарқырайды',
    },
    {
      id: 'back',
      label: 'Бел',
      ok: kneeOk && distOk,
      tip: kneeOk && distOk ? 'Омыртқа тік (тізе 90°)' : 'Белге күш: орындық биіктігін немесе қашықтықты түзетіңіз',
    },
    {
      id: 'wrist',
      label: 'Білек',
      ok: mouseOk,
      tip: mouseOk ? 'Білек түзу, тінтуір жақын' : 'Туннельдік қауіп: тінтуір пернетақтадан алшақ',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-extrabold text-[#0f1b4d]">
            «Идеал IT-жұмыс орны» интерактивті 3D-моделі
          </h3>
          <p className="text-xs text-slate-600">
            Тінтуірмен 360° айналдырып, монитор қашықтығын, орындық бұрышын және жарық көзін тексеріңіз.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setDistCm(65);
            setKneeDeg(90);
            setWindowSide('left');
            setMonitorHeight('eye');
            setMousePos('close');
          }}
          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Эталон (60–70 см / 90°)</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-4 items-start">
        <div className="space-y-3">
          <WorkstationThreeViewport
            monitorDistCm={distCm}
            kneeAngleDeg={kneeDeg}
            windowSide={windowSide}
            monitorHeight={monitorHeight}
            mousePos={mousePos}
            cableMode="channel"
            privacyMode="shielded"
            highlightZone={hoverZone}
          />

          {/* Stress zones */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {stressZones.map((z) => (
              <div
                key={z.id}
                onMouseEnter={() => setHoverZone(z.id)}
                onMouseLeave={() => setHoverZone(null)}
                className={`rounded-xl border p-2.5 text-xs transition-colors ${
                  z.ok
                    ? 'bg-emerald-50/90 border-emerald-200 text-emerald-950'
                    : 'bg-rose-50/90 border-rose-300 text-rose-950'
                }`}
              >
                <div className="flex items-center justify-between font-extrabold">
                  <span>{z.label}</span>
                  <span>{z.ok ? 'Жасыл' : 'Қызыл'}</span>
                </div>
                <div className="text-[11px] opacity-85 mt-0.5 leading-snug">{z.tip}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Sliders & interactive toggles */}
        <div className="rounded-2xl border border-blue-100 bg-slate-50/90 p-4 space-y-4">
          <div>
            <div className="flex justify-between text-xs font-extrabold text-[#0f1b4d] mb-1">
              <span>Көзден мониторға дейін</span>
              <span className={distOk ? 'text-emerald-700' : 'text-rose-700'}>
                {distCm} см {distOk ? '(Норма: 60–70 см)' : '(Ауытқу!)'}
              </span>
            </div>
            <input
              type="range"
              min={40}
              max={90}
              value={distCm}
              onChange={(e) => setDistCm(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-extrabold text-[#0f1b4d] mb-1">
              <span>Орындық биіктігі (Тізе бұрышы)</span>
              <span className={kneeOk ? 'text-emerald-700' : 'text-rose-700'}>
                {kneeDeg}° {kneeOk ? '(Норма: 90°)' : '(Реттеңіз!)'}
              </span>
            </div>
            <input
              type="range"
              min={65}
              max={115}
              value={kneeDeg}
              onChange={(e) => setKneeDeg(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </div>

          <div>
            <div className="text-xs font-extrabold text-[#0f1b4d] mb-1.5">Монитор биіктігі</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ['low', 'Төмен'],
                  ['eye', 'Көз деңгейі'],
                  ['high', 'Жоғары'],
                ] as const
              ).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMonitorHeight(id)}
                  className={`py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                    monitorHeight === id
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white border-blue-200 text-[#0f1b4d]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-extrabold text-[#0f1b4d] mb-1.5">Терезе (Табиғи жарық)</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ['left', 'Сол жақ'],
                  ['front', 'Алдынан'],
                  ['right', 'Оң жақ'],
                ] as const
              ).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setWindowSide(id)}
                  className={`py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                    windowSide === id
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white border-blue-200 text-[#0f1b4d]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-extrabold text-[#0f1b4d] mb-1.5">Тінтуір орналасуы</div>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  ['close', 'Пернетақта жанында'],
                  ['far', 'Алшақ (40 см)'],
                ] as const
              ).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setMousePos(id)}
                  className={`py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                    mousePos === id
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white border-blue-200 text-[#0f1b4d]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   1.4.2. 2D-СЫЗБА: «КОМПЬЮТЕР КАБИНЕТІНІҢ ЭРГОНОМИКАЛЫҚ ЖОСПАРЫ (TOP-DOWN)»
   ============================================================================ */
const BLUEPRINT_NODES = [
  {
    id: 'rows',
    title: 'Қатарлар арасындағы өткел (≥ 2 м)',
    desc: 'Компьютер кабинетінің сызбасы бойынша парталар/қатарлар арасындағы негізгі арақашықтық 2 м-ден кем емес болуы тиіс.',
  },
  {
    id: 'desks',
    title: 'Үстелдер арасындағы алшақтық (≥ 1,2 м)',
    desc: 'Бүйірлік үстелдер арасы кемінде 1,2 м — бұл студенттердің еркін отыруына және бөгде адамдарға экран көрінбеуіне жағдай жасайды.',
  },
  {
    id: 'windows',
    title: 'Терезелер (Сол жақ қабырға)',
    desc: 'Табиғи жарық отырған студенттердің сол жағынан түсуі керек, сонда монитор бетінде артық шағылыс пайда болмайды.',
  },
  {
    id: 'lamps',
    title: 'Төбе шамдары (Біркелкі жасанды жарық)',
    desc: 'Жасанды жарық бөлмеге біркелкі таралып, экран мен пернетақта арасындағы контраст айырмасын жұмсартады.',
  },
  {
    id: 'sysunit',
    title: 'Жүйелік блок және пернетақта сөресі',
    desc: 'Жүйелік блок үстелдің бүйір сөресінде немесе арнайы орнында, ал пернетақта мен тінтуір эргономикалық сөреде орналасады.',
  },
];

export function ClassroomBlueprint2D() {
  const [selected, setSelected] = useState(BLUEPRINT_NODES[0]);

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-extrabold text-[#0f1b4d]">
          «Компьютер кабинетінің эргономикалық жоспары» (Top-Down 2D-сызба)
        </h3>
        <p className="text-xs text-slate-600">
          Кабинеттегі қатарлар (≥ 2 м), үстелдер (≥ 1,2 м), сол жақ терезелер және жарықтандыру нормаларын басып зерттеңіз.
        </p>
      </div>

      <div className="rounded-2xl border border-blue-200/80 bg-[#f4f9ff] p-4 overflow-x-auto">
        <svg
          viewBox="0 0 680 330"
          className="w-full h-auto min-w-[520px]"
          role="img"
          aria-label="Компьютер кабинетінің жоғарғы көріністі 2D-сызбасы"
        >
          {/* Room outline */}
          <rect x="35" y="18" width="615" height="292" rx="14" fill="#ffffff" stroke="#0284c7" strokeWidth="3" />

          {/* Left wall windows (Natural light from left) */}
          <g className="cursor-pointer" onClick={() => setSelected(BLUEPRINT_NODES[2])}>
            {[45, 130, 215].map((wy, i) => (
              <g key={i}>
                <rect x="28" y={wy} width="14" height="65" rx="4" fill="#bae6fd" stroke="#0284c7" strokeWidth="2" />
                <path d={`M42,${wy + 8} L100,${wy + 20} L100,${wy + 48} L42,${wy + 57} Z`} fill="#fef08a" opacity="0.28" />
              </g>
            ))}
            <text x="20" y="168" transform="rotate(-90 20 168)" textAnchor="middle" fill="#0369a1" fontSize="11" fontWeight="800">
              Терезелер (Сол жақтан табиғи жарық)
            </text>
          </g>

          {/* Teacher / Whiteboard zone at top */}
          <rect x="240" y="26" width="220" height="20" rx="6" fill="#0f1b4d" />
          <text x="350" y="40" textAnchor="middle" fill="#ffffff" fontSize="10.5" fontWeight="700">
            Интерактивті тақта / Оқытушы аймағы
          </text>

          {/* Ceiling Lamps (Uniform lighting) */}
          <g className="cursor-pointer" onClick={() => setSelected(BLUEPRINT_NODES[3])}>
            {[170, 350, 530].map((lx) => (
              <g key={lx}>
                <rect x={lx - 26} y="56" width="52" height="10" rx="5" fill="#fef08a" stroke="#eab308" strokeWidth="1.5" />
                <rect x={lx - 26} y="278" width="52" height="10" rx="5" fill="#fef08a" stroke="#eab308" strokeWidth="1.5" />
              </g>
            ))}
          </g>

          {/* 2 Rows x 3 Workstations (Facing up toward board -> Windows are on LEFT!) */}
          {[92, 206].map((rowY, rIdx) =>
            [115, 295, 475].map((colX, cIdx) => (
              <g
                key={`${rIdx}-${cIdx}`}
                className="cursor-pointer"
                onClick={() => setSelected(BLUEPRINT_NODES[4])}
              >
                {/* Desk */}
                <rect
                  x={colX}
                  y={rowY}
                  width="115"
                  height="52"
                  rx="8"
                  fill="#eff6ff"
                  stroke={selected.id === 'sysunit' ? '#c99142' : '#3b82f6'}
                  strokeWidth="2"
                />
                {/* Monitor */}
                <rect x={colX + 30} y={rowY + 6} width="54" height="8" rx="3" fill="#0f172a" />
                {/* Keyboard + Mouse */}
                <rect x={colX + 26} y={rowY + 24} width="42" height="12" rx="3" fill="#475569" />
                <rect x={colX + 74} y={rowY + 25} width="12" height="10" rx="3" fill="#0284c7" />
                {/* System unit on side shelf */}
                <rect x={colX + 94} y={rowY + 12} width="14" height="28" rx="3" fill="#334155" />
                {/* Adjustable Chair */}
                <circle cx={colX + 55} cy={rowY + 68} r="12" fill="#1e293b" />
              </g>
            ))
          )}

          {/* Horizontal spacing callout >= 1.2 m between desks */}
          <g className="cursor-pointer" onClick={() => setSelected(BLUEPRINT_NODES[1])}>
            <line x1="232" y1="118" x2="293" y2="118" stroke="#059669" strokeWidth="2.5" strokeDasharray="4 3" />
            <rect x="239" y="106" width="46" height="18" rx="5" fill="#ecfdf5" stroke="#10b981" />
            <text x="262" y="118" textAnchor="middle" fill="#047857" fontSize="10" fontWeight="800">
              ≥ 1,2 м
            </text>
          </g>

          {/* Vertical row spacing callout >= 2 m */}
          <g className="cursor-pointer" onClick={() => setSelected(BLUEPRINT_NODES[0])}>
            <line x1="615" y1="158" x2="615" y2="206" stroke="#c99142" strokeWidth="2.5" strokeDasharray="4 3" />
            <rect x="578" y="171" width="58" height="20" rx="6" fill="#fffbeb" stroke="#c99142" />
            <text x="607" y="185" textAnchor="middle" fill="#92400e" fontSize="10.5" fontWeight="800">
              ≥ 2 м
            </text>
          </g>
        </svg>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {BLUEPRINT_NODES.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => setSelected(n)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              selected.id === n.id
                ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                : 'bg-white border-blue-200 text-[#0f1b4d] hover:bg-blue-50'
            }`}
          >
            {n.title}
          </button>
        ))}
      </div>

      <div className="border-l-4 border-[#0284c7] bg-sky-50/90 px-4 py-3 rounded-r-xl text-sm text-[#0f1b4d]">
        <b>{selected.title}:</b> {selected.desc}
      </div>
    </div>
  );
}

/* ============================================================================
   2.2. СИМУЛЯТОР: «ERGOLAB 3D: ҚАУІПСІЗ IT-КЕҢІСТІК КОНСТРУКТОРЫ»
   ============================================================================ */
export function ErgoLab3DSimulator({
  alreadyAwarded,
  canAward,
  onAwardXp,
}: {
  alreadyAwarded: boolean;
  canAward: boolean;
  onAwardXp: () => void;
}) {
  const [windowSide, setWindowSide] = useState<WindowSide>('right');
  const [distCm, setDistCm] = useState(45);
  const [monitorHeight, setMonitorHeight] = useState<MonitorHeightMode>('low');
  const [kneeDeg, setKneeDeg] = useState(110);
  const [mousePos, setMousePos] = useState<MousePosMode>('far');
  const [cableMode, setCableMode] = useState<CableMode>('floor');
  const [privacyMode, setPrivacyMode] = useState<PrivacyMode>('exposed');
  const [checkedMsg, setCheckedMsg] = useState<string | null>(null);

  const checks = useMemo(
    () => [
      {
        id: 'c1',
        label: '1. Терезеге бағдарлау (Табиғи жарық сол жақтан)',
        ok: windowSide === 'left',
      },
      {
        id: 'c2',
        label: '2. Монитор биіктігі (көз деңгейі) және қашықтығы (60–70 см)',
        ok: monitorHeight === 'eye' && distCm >= 60 && distCm <= 70,
      },
      {
        id: 'c3',
        label: '3. Орындық биіктігі (табан еденде, тізе ~90°)',
        ok: kneeDeg >= 85 && kneeDeg <= 95,
      },
      {
        id: 'c4',
        label: '4. Пернетақта мен тінтуір жақын әрі білек еркін',
        ok: mousePos === 'close',
      },
      {
        id: 'c5',
        label: '5. Кабельдер кабель-каналда және экран құпиялылығы сақталған',
        ok: cableMode === 'channel' && privacyMode === 'shielded',
      },
    ],
    [windowSide, monitorHeight, distCm, kneeDeg, mousePos, cableMode, privacyMode]
  );

  const scorePct = checks.filter((c) => c.ok).length * 20;
  const passed = scorePct >= 80;

  // Health & Safety live indicators
  const eyeHealth = (windowSide === 'left' ? 40 : 10) + (distCm >= 60 && distCm <= 70 ? 40 : 15) + (monitorHeight === 'eye' ? 20 : 0);
  const postureHealth = (kneeDeg >= 85 && kneeDeg <= 95 ? 50 : 20) + (mousePos === 'close' ? 30 : 10) + (monitorHeight === 'eye' ? 20 : 5);
  const safetyScore = (cableMode === 'channel' ? 50 : 10) + (privacyMode === 'shielded' ? 50 : 10);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-700 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            ErgoLab 3D · Колледж IT-кабинеті
          </span>
          <h3 className="text-lg font-extrabold text-[#0f1b4d]">
            Қауіпсіз IT-кеңістік конструкторы ({scorePct}% / 100%)
          </h3>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-extrabold border ${
            passed
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : 'bg-amber-50 border-amber-300 text-amber-800'
          }`}
        >
          {passed ? 'Мәртебе: ӨТТІ (≥ 80%)' : 'Мәртебе: Реттеу қажет (< 80%)'}
        </span>
      </div>

      {/* Live 3D viewport */}
      <WorkstationThreeViewport
        monitorDistCm={distCm}
        kneeAngleDeg={kneeDeg}
        windowSide={windowSide}
        monitorHeight={monitorHeight}
        mousePos={mousePos}
        cableMode={cableMode}
        privacyMode={privacyMode}
      />

      {/* Live Health & Safety Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-blue-100 bg-white p-3">
          <div className="flex items-center justify-between text-xs font-bold text-[#0f1b4d] mb-1">
            <span className="inline-flex items-center gap-1">
              <Eye className="w-3.5 h-3.5 text-blue-600" />
              Көру жайлылығы
            </span>
            <span className="tabular-nums">{eyeHealth}%</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full transition-all ${eyeHealth >= 80 ? 'bg-emerald-500' : 'bg-amber-500'}`}
              style={{ width: `${eyeHealth}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-blue-100 bg-white p-3">
          <div className="flex items-center justify-between text-xs font-bold text-[#0f1b4d] mb-1">
            <span className="inline-flex items-center gap-1">
              <Monitor className="w-3.5 h-3.5 text-indigo-600" />
              Денсаулық (Арқа/Білек)
            </span>
            <span className="tabular-nums">{postureHealth}%</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full transition-all ${postureHealth >= 80 ? 'bg-emerald-500' : 'bg-amber-500'}`}
              style={{ width: `${postureHealth}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-blue-100 bg-white p-3">
          <div className="flex items-center justify-between text-xs font-bold text-[#0f1b4d] mb-1">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Қауіпсіздік (Электр/Құпия)
            </span>
            <span className="tabular-nums">{safetyScore}%</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full transition-all ${safetyScore >= 80 ? 'bg-emerald-500' : 'bg-rose-500'}`}
              style={{ width: `${safetyScore}%` }}
            />
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-2xl border border-blue-100 bg-slate-50/85 p-4">
        <div>
          <div className="text-xs font-extrabold text-[#0f1b4d] mb-1.5">
            1. Үстелдің терезеге қатысты орналасуы
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ['left', 'Сол жақ'],
                ['front', 'Алдынан'],
                ['right', 'Оң жақ'],
              ] as const
            ).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => setWindowSide(id)}
                className={`py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                  windowSide === id
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white border-blue-200 text-[#0f1b4d]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="text-xs font-extrabold text-[#0f1b4d] mb-1.5">
            2. Монитор биіктігі
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                ['low', 'Төмен'],
                ['eye', 'Көз деңгейі'],
                ['high', 'Жоғары'],
              ] as const
            ).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMonitorHeight(id)}
                className={`py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                  monitorHeight === id
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white border-blue-200 text-[#0f1b4d]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs font-extrabold text-[#0f1b4d] mb-1">
            <span>Монитор қашықтығы</span>
            <span className={distCm >= 60 && distCm <= 70 ? 'text-emerald-700' : 'text-amber-700'}>
              {distCm} см
            </span>
          </div>
          <input
            type="range"
            min={40}
            max={90}
            value={distCm}
            onChange={(e) => setDistCm(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs font-extrabold text-[#0f1b4d] mb-1">
            <span>3. Орындық биіктігі (Тізе бұрышы)</span>
            <span className={kneeDeg >= 85 && kneeDeg <= 95 ? 'text-emerald-700' : 'text-amber-700'}>
              {kneeDeg}°
            </span>
          </div>
          <input
            type="range"
            min={65}
            max={115}
            value={kneeDeg}
            onChange={(e) => setKneeDeg(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </div>

        <div>
          <div className="text-xs font-extrabold text-[#0f1b4d] mb-1.5">
            4. Тінтуір орналасуы
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                ['close', 'Пернетақта жанында'],
                ['far', 'Алшақ (40 см)'],
              ] as const
            ).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMousePos(id)}
                className={`py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                  mousePos === id
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white border-blue-200 text-[#0f1b4d]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="text-xs font-extrabold text-[#0f1b4d] mb-1.5">
            5. Сымдар және экран құпиялылығы
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setCableMode((m) => (m === 'channel' ? 'floor' : 'channel'))}
              className={`py-2 px-2 rounded-xl border text-xs font-bold cursor-pointer ${
                cableMode === 'channel'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-rose-50 text-rose-800 border-rose-300'
              }`}
            >
              {cableMode === 'channel' ? 'Кабель-канал: Иә' : 'Сым еденде'}
            </button>
            <button
              type="button"
              onClick={() => setPrivacyMode((p) => (p === 'shielded' ? 'exposed' : 'shielded'))}
              className={`py-2 px-2 rounded-xl border text-xs font-bold cursor-pointer ${
                privacyMode === 'shielded'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-rose-50 text-rose-800 border-rose-300'
              }`}
            >
              {privacyMode === 'shielded' ? 'Экран қорғалған' : 'Экран дәлізге ашық'}
            </button>
          </div>
        </div>
      </div>

      {/* 5 x 20% Checklist */}
      <div className="rounded-2xl border border-blue-100 bg-white p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-[#0f1b4d]">
            Автоматты бағалау критерийлері (5 × 20% = 100%)
          </span>
          <span className="text-xs font-extrabold text-blue-700 tabular-nums">{scorePct}%</span>
        </div>
        <div className="space-y-1.5">
          {checks.map((c) => (
            <div
              key={c.id}
              className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold border ${
                c.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                {c.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                )}
                {c.label}
              </span>
              <span className="font-mono font-bold">{c.ok ? '+20%' : '0%'}</span>
            </div>
          ))}
        </div>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (passed) {
                if (canAward) onAwardXp();
                setCheckedMsg(
                  alreadyAwarded
                    ? `Симулятор сәтті өтті (${scorePct}%)!`
                    : `Құттықтаймыз! Барлық норма орындалды (${scorePct}%)${canAward ? ' · +30 XP' : ''}.`
                );
              } else {
                setCheckedMsg(`Ағымдағы нәтиже ${scorePct}%. «Өтті» мәртебесі үшін кемінде 80% жинаңыз.`);
              }
            }}
            className="tk-btn tk-btn-primary text-xs"
          >
            {alreadyAwarded ? 'Қайта тексеру' : 'Бағалауды тексеру (+30 XP)'}
          </button>
          <button
            type="button"
            onClick={() => {
              setWindowSide('left');
              setMonitorHeight('eye');
              setDistCm(65);
              setKneeDeg(90);
              setMousePos('close');
              setCableMode('channel');
              setPrivacyMode('shielded');
              setCheckedMsg(null);
            }}
            className="tk-btn text-xs inline-flex items-center gap-1"
          >
            <Sun className="w-3.5 h-3.5" />
            <span>Эталонды көрсету</span>
          </button>
        </div>

        {checkedMsg && (
          <div className={`tk-feedback !mt-2 text-xs ${passed ? 'good' : 'bad'}`}>
            {checkedMsg}
          </div>
        )}
      </div>
    </div>
  );
}
