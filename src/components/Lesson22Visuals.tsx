import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  AlertTriangle,
  ArrowRight,
  Blocks,
  CheckCircle2,
  FileCheck2,
  Layers,
  Link2,
  Lock,
  Network,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { HotspotSpec } from '../data/lesson11Content';
import { LESSON22_HOTSPOTS } from '../data/lesson22Content';
import type { WorkAnswerItem } from '../types/curriculum';

/* ============================================================================
   1. THREE.JS WHITE-STUDIO SOLID 3D BLOCKCHAIN INTEGRITY SCENE
   ============================================================================ */
interface BlockCardMeta {
  id: number;
  title: string;
  tx: string;
  prevHash: string;
  hash: string;
  tamperedHash: string;
}

const CHAIN_BLOCKS: BlockCardMeta[] = [
  {
    id: 1,
    title: 'Блок #1',
    tx: 'Genesis · Жүйе бастауы',
    prevHash: '0000...0000',
    hash: '9a4f...c12e',
    tamperedHash: '9a4f...c12e',
  },
  {
    id: 2,
    title: 'Блок #2',
    tx: 'А → В: 12 000 ₸',
    prevHash: '9a4f...c12e',
    hash: '3b8d...77f1',
    tamperedHash: 'ff01...e99a',
  },
  {
    id: 3,
    title: 'Блок #3',
    tx: 'В → С: 5 500 ₸',
    prevHash: '3b8d...77f1',
    hash: '7c2a...08b4',
    tamperedHash: 'INVALID!',
  },
  {
    id: 4,
    title: 'Блок #4',
    tx: 'С → Д: 3 000 ₸',
    prevHash: '7c2a...08b4',
    hash: 'd41e...55a9',
    tamperedHash: 'BROKEN!',
  },
];

function BlockchainThreeViewport({ tampered }: { tampered: boolean }) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const refs = useRef<{
    blockMeshes: THREE.Mesh[];
    capMeshes: THREE.Mesh[];
    linkMeshes: THREE.Mesh[];
    lockRings: THREE.Mesh[];
    pulseOrb: THREE.Mesh;
  } | null>(null);
  const tamperedRef = useRef(tampered);

  useEffect(() => {
    tamperedRef.current = tampered;
  }, [tampered]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 340;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#ffffff');

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 45);
    camera.position.set(0.2, 2.35, 6.2);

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
    controls.target.set(0, 0.72, 0);

    // Bright studio lights
    scene.add(new THREE.AmbientLight('#ffffff', 0.92));
    const keyLight = new THREE.DirectionalLight('#ffffff', 1.35);
    keyLight.position.set(3.5, 6.0, 4.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#dbeafe', 0.7);
    fillLight.position.set(-4.0, 2.5, -2.5);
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

    // Solid flat pedestal base under the chain
    const pedestal = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.14, 1.85),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.55, metalness: 0.08 })
    );
    pedestal.position.set(0, 0.07, 0);
    pedestal.receiveShadow = true;
    pedestal.castShadow = true;
    scene.add(pedestal);

    // Solid pedestal rail trim
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 0.04, 0.28),
      new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.4, metalness: 0.25 })
    );
    rail.position.set(0, 0.16, 0);
    scene.add(rail);

    const positionsX = [-2.35, -0.78, 0.78, 2.35];
    const blockMeshes: THREE.Mesh[] = [];
    const capMeshes: THREE.Mesh[] = [];
    const linkMeshes: THREE.Mesh[] = [];
    const lockRings: THREE.Mesh[] = [];

    positionsX.forEach((px, idx) => {
      // Solid support plinth
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(0.92, 0.12, 0.92),
        new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.5, metalness: 0.12 })
      );
      plinth.position.set(px, 0.2, 0);
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      scene.add(plinth);

      // Solid opaque block cube
      const block = new THREE.Mesh(
        new THREE.BoxGeometry(0.88, 0.92, 0.88),
        new THREE.MeshStandardMaterial({
          color: idx === 0 ? '#0f172a' : '#2563eb',
          roughness: 0.32,
          metalness: 0.18,
        })
      );
      block.position.set(px, 0.72, 0);
      block.castShadow = true;
      block.receiveShadow = true;
      scene.add(block);
      blockMeshes.push(block);

      // Crisp top status cap plate
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(0.94, 0.12, 0.94),
        new THREE.MeshStandardMaterial({ color: '#10b981', roughness: 0.28, metalness: 0.12 })
      );
      cap.position.set(px, 1.24, 0);
      cap.castShadow = true;
      scene.add(cap);
      capMeshes.push(cap);

      // Solid cryptographic signature badge on front face
      const badge = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.24, 0.08),
        new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4, metalness: 0.05 })
      );
      badge.position.set(px, 0.78, 0.46);
      scene.add(badge);

      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.44, 0.06, 0.09),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.5 })
      );
      stripe.position.set(px, 0.78, 0.47);
      scene.add(stripe);

      // Solid top lock ring (seal)
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.2, 0.045, 14, 32),
        new THREE.MeshStandardMaterial({ color: '#059669', roughness: 0.28, metalness: 0.25 })
      );
      ring.position.set(px, 1.44, 0);
      ring.castShadow = true;
      scene.add(ring);
      lockRings.push(ring);

      // Solid chain link cylinder between blocks
      if (idx < positionsX.length - 1) {
        const midX = (px + positionsX[idx + 1]) / 2;
        const link = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.11, 0.72, 24),
          new THREE.MeshStandardMaterial({ color: '#059669', roughness: 0.3, metalness: 0.3 })
        );
        link.position.set(midX, 0.72, 0);
        link.rotation.z = Math.PI / 2;
        link.castShadow = true;
        scene.add(link);
        linkMeshes.push(link);

        // Two solid collar nuts on each link
        [-0.22, 0.22].forEach((offset) => {
          const collar = new THREE.Mesh(
            new THREE.CylinderGeometry(0.16, 0.16, 0.08, 16),
            new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.35, metalness: 0.4 })
          );
          collar.position.set(midX + offset, 0.72, 0);
          collar.rotation.z = Math.PI / 2;
          scene.add(collar);
        });
      }
    });

    // Moving solid verification orb traveling left -> right when chain is valid
    const pulseOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 20, 20),
      new THREE.MeshStandardMaterial({
        color: '#10b981',
        emissive: '#059669',
        emissiveIntensity: 0.35,
        roughness: 0.22,
      })
    );
    pulseOrb.position.set(-2.35, 1.56, 0);
    scene.add(pulseOrb);

    refs.current = { blockMeshes, capMeshes, linkMeshes, lockRings, pulseOrb };

    let rafId = 0;
    let t = 0;
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      t += 0.012;
      controls.update();

      const isBad = tamperedRef.current;
      if (isBad) {
        pulseOrb.visible = false;
        // Subtle shake on broken blocks #3 and #4
        blockMeshes[1].position.y = 0.76 + Math.sin(t * 7) * 0.03;
        blockMeshes[2].position.x = positionsX[2] + Math.sin(t * 14) * 0.02;
        blockMeshes[3].position.x = positionsX[3] - Math.sin(t * 14) * 0.02;
        capMeshes[1].position.y = 1.28 + Math.sin(t * 7) * 0.03;
        lockRings[1].rotation.y = t * 2.5;
        lockRings[2].rotation.z = 0.4;
        lockRings[3].rotation.z = -0.4;
      } else {
        pulseOrb.visible = true;
        const p = (t * 0.45) % 1;
        pulseOrb.position.x = -2.35 + p * 4.7;
        pulseOrb.position.y = 1.62 + Math.sin(p * Math.PI * 6) * 0.08;
        blockMeshes.forEach((b, i) => {
          b.position.x = positionsX[i];
          b.position.y = 0.72;
          capMeshes[i].position.y = 1.24;
          lockRings[i].rotation.set(0, t * 0.6, 0);
        });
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

  useEffect(() => {
    const r = refs.current;
    if (!r) return;
    r.blockMeshes.forEach((b, idx) => {
      const mat = b.material as THREE.MeshStandardMaterial;
      const capMat = r.capMeshes[idx].material as THREE.MeshStandardMaterial;
      const ringMat = r.lockRings[idx].material as THREE.MeshStandardMaterial;
      if (!tampered) {
        mat.color.set(idx === 0 ? '#0f172a' : '#2563eb');
        capMat.color.set('#10b981');
        ringMat.color.set('#059669');
      } else if (idx === 0) {
        mat.color.set('#0f172a');
        capMat.color.set('#10b981');
        ringMat.color.set('#059669');
      } else if (idx === 1) {
        // Tampered block #2 -> Amber
        mat.color.set('#f59e0b');
        capMat.color.set('#d97706');
        ringMat.color.set('#b45309');
      } else {
        // Cascading broken blocks #3 and #4 -> Crimson
        mat.color.set('#dc2626');
        capMat.color.set('#991b1b');
        ringMat.color.set('#ef4444');
      }
    });

    r.linkMeshes.forEach((lnk, idx) => {
      const mat = lnk.material as THREE.MeshStandardMaterial;
      if (!tampered) {
        mat.color.set('#059669');
        lnk.scale.set(1, 1, 1);
      } else if (idx === 0) {
        mat.color.set('#f59e0b');
        lnk.scale.set(0.85, 0.85, 0.85);
      } else {
        mat.color.set('#dc2626');
        lnk.scale.set(0.7, 0.7, 0.7);
      }
    });
  }, [tampered]);

  return <div ref={mountRef} className="w-full h-[330px] rounded-2xl overflow-hidden bg-white" />;
}

export function Blockchain3DScene() {
  const [tampered, setTampered] = useState(false);

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
            3D Студия · Нақты уақыттағы криптографиялық тізбек
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
            Blockchain тізбегінің бүтіндік моделі (4 блок)
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Сахнаны тінтуірмен бұрап, жақындатыңыз. «Блок №2 дерегін өзгерту» батырмасын басып, өзгерістің бүкіл тізбекке әсерін бақылаңыз.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setTampered(true)}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition cursor-pointer ${
              tampered
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-amber-50 text-amber-800 border border-amber-300 hover:bg-amber-100'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            Блок №2 дерегін өзгерту
          </button>
          <button
            type="button"
            onClick={() => setTampered(false)}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition cursor-pointer ${
              !tampered
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            Бүтіндікті қалпына келтіру
          </button>
        </div>
      </div>

      {/* Alert banner */}
      {tampered ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-red-800">
            <b>Бүтіндік бұзылды!</b> Блок #2 дерегі рұқсатсыз өзгертілгендіктен оның сандық сигнатурасы сәйкес келмей қалды. Нәтижесінде <b>Блок #3</b> және <b>Блок #4</b> пен олардың байланыс буындары қызыл күйге өтіп, жүйе әрекетті тоқтатты.
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
          <div className="text-xs sm:text-sm text-emerald-800">
            <b>Тізбек бүтіндігі 100%:</b> барлық 4 блоктың сандық сигнатуралары мен алдыңғы блокқа сілтемелері толық сәйкес келеді.
          </div>
        </div>
      )}

      {/* White studio 3D canvas */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <BlockchainThreeViewport tampered={tampered} />
      </div>

      {/* 4 solid block status cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {CHAIN_BLOCKS.map((blk, idx) => {
          const isAmber = tampered && idx === 1;
          const isCrimson = tampered && idx >= 2;
          const toneClass = isCrimson
            ? 'bg-red-50 border-red-300'
            : isAmber
              ? 'bg-amber-50 border-amber-300'
              : 'bg-slate-50 border-slate-200';
          const headerClass = isCrimson
            ? 'bg-red-600 text-white'
            : isAmber
              ? 'bg-amber-500 text-white'
              : idx === 0
                ? 'bg-slate-900 text-white'
                : 'bg-blue-600 text-white';

          return (
            <div key={blk.id} className={`rounded-2xl border overflow-hidden ${toneClass}`}>
              <div className={`px-3.5 py-2 flex items-center justify-between text-xs font-bold ${headerClass}`}>
                <span>{blk.title}</span>
                <span>{isCrimson ? 'Бұзылды' : isAmber ? 'Өзгертілді!' : 'Жарамды'}</span>
              </div>
              <div className="p-3.5 space-y-1.5 text-[11px]">
                <div className="font-semibold text-slate-900">
                  {isAmber ? 'А → В: 999 000 ₸ (өзгертілген)' : blk.tx}
                </div>
                <div className="text-slate-600">
                  Prev:{' '}
                  <span className={`font-mono font-bold ${isCrimson ? 'text-red-700' : 'text-slate-800'}`}>
                    {isCrimson && idx === 2 ? 'ff01...?≠3b8d' : blk.prevHash}
                  </span>
                </div>
                <div className="text-slate-600">
                  Hash:{' '}
                  <span
                    className={`font-mono font-bold ${
                      isCrimson ? 'text-red-700' : isAmber ? 'text-amber-700' : 'text-emerald-700'
                    }`}
                  >
                    {tampered ? blk.tamperedHash : blk.hash}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
   2. 2D WHITE-BACKGROUND TRANSACTION 6-STEP FLOW & ECOSYSTEM MAP
   ============================================================================ */
const TX_STEPS = [
  {
    n: 1,
    title: 'Сұраныс жіберу (A)',
    desc: 'А қатысушысы В қатысушысына аударым немесе дерек жіберу туралы транзакция жасайды.',
    color: '#2563eb',
  },
  {
    n: 2,
    title: 'Блокқа жинау',
    desc: 'Транзакция басқа сұраныстармен бірге нөмірленген жаңа блокқа біріктіріледі.',
    color: '#0284c7',
  },
  {
    n: 3,
    title: '5–6 түйінге тарату',
    desc: 'Жаңа блок желідегі барлық қатысушы құрылғыларға (Node A–F) тексеру үшін таратылады.',
    color: '#7c3aed',
  },
  {
    n: 4,
    title: '«Қате жоқ» тексерісі',
    desc: 'Түйіндер күрделі математикалық есептеулер арқылы блоктың дұрыстығын растап, сандық сигнатура береді.',
    color: '#059669',
  },
  {
    n: 5,
    title: 'Көшірмеге жазу',
    desc: 'Расталған блок әр қатысушының мәліметтер қорындағы дербес көшірмесіне жазылады.',
    color: '#0d9488',
  },
  {
    n: 6,
    title: 'Тізбекке қосылып B-ға жету',
    desc: 'Блок хронологиялық тізбектің ең соңына жалғанып, аударым B қатысушысына сәтті жетеді.',
    color: '#0f172a',
  },
];

interface EcoNode {
  id: string;
  label: string;
  short: string;
  example: string;
  x: number;
  y: number;
  color: string;
}

const ECO_NODES: EcoNode[] = [
  {
    id: 'bank',
    label: 'Банк жүйесі',
    short: 'Банк',
    example: 'Делдалсыз халықаралық аударымдар мен жылдам есеп айырысуды қорғайды.',
    x: 340,
    y: 44,
    color: '#2563eb',
  },
  {
    id: 'med',
    label: 'Медицина',
    short: 'Медицина',
    example: 'Науқастың электронды медициналық картасын қауіпсіз әрі өзгермейтін түрде сақтайды.',
    x: 525,
    y: 86,
    color: '#059669',
  },
  {
    id: 'log',
    label: 'Логистика',
    short: 'Логистика',
    example: 'Тауардың зауыттан дүкенге дейінгі әр қадамын нақты уақытта қадағалайды.',
    x: 585,
    y: 185,
    color: '#0284c7',
  },
  {
    id: 'vote',
    label: 'Электронды дауыс беру',
    short: 'Эл. дауыс беру',
    example: 'Сайлау мен колледж дауыс беруінде әр дауыстың бұрмаланбауын қамтамасыз етеді.',
    x: 525,
    y: 284,
    color: '#7c3aed',
  },
  {
    id: 'smart',
    label: 'Смарт келісімшарт',
    short: 'Смарт шарт',
    example: 'Шарт талабы орындалған бойда төлемді автоматты түрде іске қосады.',
    x: 340,
    y: 326,
    color: '#0f172a',
  },
  {
    id: 'iot',
    label: 'IoT (Заттар интернеті)',
    short: 'IoT',
    example: 'Ақылды датчиктер арасындағы дерек алмасуды орталық серверсіз қорғайды.',
    x: 155,
    y: 284,
    color: '#d97706',
  },
  {
    id: 'copy',
    label: 'Авторлық құқық',
    short: 'Авторлық құқық',
    example: 'Бағдарлама коды, дизайн не музыканың кімге тиесілі екенін уақыт белгісімен бекітеді.',
    x: 95,
    y: 185,
    color: '#dc2626',
  },
  {
    id: 'wallet',
    label: 'Электронды әмиян',
    short: 'Эл. әмиян',
    example: 'Цифрлық активтер мен кілттерді криптографиялық түрде қауіпсіз сақтайды.',
    x: 155,
    y: 86,
    color: '#0d9488',
  },
];

export function BlockchainTxAndMap2D() {
  const [mode, setMode] = useState<'tx' | 'map'>('tx');
  const [txStep, setTxStep] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [selectedEco, setSelectedEco] = useState<EcoNode>(ECO_NODES[0]);

  useEffect(() => {
    if (!playing || mode !== 'tx') return;
    const id = window.setInterval(() => {
      setTxStep((prev) => (prev >= 6 ? 1 : prev + 1));
    }, 1500);
    return () => window.clearInterval(id);
  }, [playing, mode]);

  const activeTx = TX_STEPS[txStep - 1];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            2D Интерактивті сызба · Ақ студиялық фон
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
            {mode === 'tx'
              ? 'Транзакцияның 6 қадамдық жолы'
              : 'Blockchain экожүйесінің қолданылу картасы'}
          </h3>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode('tx')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              mode === 'tx'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            6 қадамдық транзакция
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setMode('map');
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
              mode === 'map'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            Қолданылу картасы (8 сала)
          </button>
        </div>
      </div>

      {mode === 'tx' ? (
        <div className="space-y-4">
          {/* Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5 hover:bg-blue-700 cursor-pointer"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? 'Тоқтату' : 'Анимацияны қосу'}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setTxStep((s) => (s >= 6 ? 1 : s + 1));
              }}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs font-bold flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer"
            >
              Келесі қадам <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setTxStep(1);
              }}
              className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-bold flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Басынан
            </button>
            <span className="ml-auto text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg">
              Қадам {txStep} / 6
            </span>
          </div>

          {/* Crisp pure-white SVG diagram */}
          <div className="rounded-2xl border border-slate-200 bg-white p-3 overflow-x-auto">
            <svg viewBox="0 0 680 265" className="w-full min-w-[560px] h-auto block bg-white">
              {/* Connecting pipeline lines */}
              {[
                { x1: 92, y1: 84, x2: 185, y2: 84, active: txStep >= 2 },
                { x1: 275, y1: 84, x2: 375, y2: 84, active: txStep >= 3 },
                { x1: 420, y1: 118, x2: 420, y2: 162, active: txStep >= 4 },
                { x1: 375, y1: 196, x2: 275, y2: 196, active: txStep >= 5 },
                { x1: 185, y1: 196, x2: 92, y2: 196, active: txStep >= 6 },
              ].map((ln, idx) => (
                <line
                  key={idx}
                  x1={ln.x1}
                  y1={ln.y1}
                  x2={ln.x2}
                  y2={ln.y2}
                  stroke={ln.active ? '#059669' : '#cbd5e1'}
                  strokeWidth={ln.active ? 5 : 3}
                  strokeLinecap="round"
                />
              ))}

              {/* Node 1: Participant A */}
              <g onClick={() => { setPlaying(false); setTxStep(1); }} className="cursor-pointer">
                <rect
                  x="16"
                  y="42"
                  width="112"
                  height="84"
                  rx="14"
                  fill={txStep === 1 ? '#2563eb' : '#f1f5f9'}
                  stroke={txStep >= 1 ? '#1d4ed8' : '#cbd5e1'}
                  strokeWidth="2.5"
                />
                <text x="72" y="74" textAnchor="middle" fontSize="13" fontWeight="800" fill={txStep === 1 ? '#ffffff' : '#0f172a'}>
                  1. Қатысушы A
                </text>
                <text x="72" y="96" textAnchor="middle" fontSize="10.5" fill={txStep === 1 ? '#dbeafe' : '#475569'}>
                  Сұраныс жіберу
                </text>
              </g>

              {/* Node 2: Block packing */}
              <g onClick={() => { setPlaying(false); setTxStep(2); }} className="cursor-pointer">
                <rect
                  x="176"
                  y="42"
                  width="118"
                  height="84"
                  rx="14"
                  fill={txStep === 2 ? '#0284c7' : '#f1f5f9'}
                  stroke={txStep >= 2 ? '#0369a1' : '#cbd5e1'}
                  strokeWidth="2.5"
                />
                <text x="235" y="74" textAnchor="middle" fontSize="13" fontWeight="800" fill={txStep === 2 ? '#ffffff' : '#0f172a'}>
                  2. Жаңа блок
                </text>
                <text x="235" y="96" textAnchor="middle" fontSize="10.5" fill={txStep === 2 ? '#e0f2fe' : '#475569'}>
                  Блокқа жинау
                </text>
              </g>

              {/* Node 3: Broadcast 5-6 nodes */}
              <g onClick={() => { setPlaying(false); setTxStep(3); }} className="cursor-pointer">
                <rect
                  x="342"
                  y="24"
                  width="180"
                  height="104"
                  rx="14"
                  fill={txStep === 3 ? '#7c3aed' : '#f8fafc'}
                  stroke={txStep >= 3 ? '#6d28d9' : '#cbd5e1'}
                  strokeWidth="2.5"
                />
                <text x="432" y="48" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={txStep === 3 ? '#ffffff' : '#0f172a'}>
                  3. 5–6 түйінге тарату
                </text>
                {[372, 402, 432, 462, 492].map((cx, i) => (
                  <circle
                    key={cx}
                    cx={cx}
                    cy={i % 2 === 0 ? 78 : 96}
                    r="11"
                    fill={txStep >= 3 ? '#10b981' : '#cbd5e1'}
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                ))}
                <text x="432" y="118" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={txStep === 3 ? '#ede9fe' : '#64748b'}>
                  Node A · B · C · D · E
                </text>
              </g>

              {/* Node 4: Verification OK */}
              <g onClick={() => { setPlaying(false); setTxStep(4); }} className="cursor-pointer">
                <rect
                  x="342"
                  y="156"
                  width="180"
                  height="84"
                  rx="14"
                  fill={txStep === 4 ? '#059669' : '#f1f5f9'}
                  stroke={txStep >= 4 ? '#047857' : '#cbd5e1'}
                  strokeWidth="2.5"
                />
                <text x="432" y="188" textAnchor="middle" fontSize="13" fontWeight="800" fill={txStep === 4 ? '#ffffff' : '#0f172a'}>
                  4. «Қате жоқ»
                </text>
                <text x="432" y="210" textAnchor="middle" fontSize="10.5" fill={txStep === 4 ? '#d1fae5' : '#475569'}>
                  Түйіндер растады
                </text>
              </g>

              {/* Node 5: Ledger copy */}
              <g onClick={() => { setPlaying(false); setTxStep(5); }} className="cursor-pointer">
                <rect
                  x="176"
                  y="156"
                  width="118"
                  height="84"
                  rx="14"
                  fill={txStep === 5 ? '#0d9488' : '#f1f5f9'}
                  stroke={txStep >= 5 ? '#0f766e' : '#cbd5e1'}
                  strokeWidth="2.5"
                />
                <text x="235" y="188" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={txStep === 5 ? '#ffffff' : '#0f172a'}>
                  5. Көшірмеге жазу
                </text>
                <text x="235" y="210" textAnchor="middle" fontSize="10.5" fill={txStep === 5 ? '#ccfbf1' : '#475569'}>
                  Барлық түйіндер
                </text>
              </g>

              {/* Node 6: Appended & reached B */}
              <g onClick={() => { setPlaying(false); setTxStep(6); }} className="cursor-pointer">
                <rect
                  x="16"
                  y="156"
                  width="112"
                  height="84"
                  rx="14"
                  fill={txStep === 6 ? '#0f172a' : '#f1f5f9'}
                  stroke={txStep >= 6 ? '#0f172a' : '#cbd5e1'}
                  strokeWidth="2.5"
                />
                <text x="72" y="188" textAnchor="middle" fontSize="12.5" fontWeight="800" fill={txStep === 6 ? '#ffffff' : '#0f172a'}>
                  6. Қатысушы B
                </text>
                <text x="72" y="210" textAnchor="middle" fontSize="10.5" fill={txStep === 6 ? '#e2e8f0' : '#475569'}>
                  Тізбекке қосылды
                </text>
              </g>

              {/* Legend chip */}
              <rect x="546" y="42" width="118" height="198" rx="14" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1.5" />
              <text x="605" y="68" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0f172a">
                Блокчейн тізбегі
              </text>
              {[0, 1, 2].map((i) => (
                <g key={i}>
                  <rect x="568" y={84 + i * 42} width="74" height="28" rx="6" fill="#2563eb" />
                  <text x="605" y={102 + i * 42} textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffffff">
                    Блок #{i + 1}
                  </text>
                </g>
              ))}
              <rect
                x="568"
                y="206"
                width="74"
                height="24"
                rx="6"
                fill={txStep === 6 ? '#059669' : '#e2e8f0'}
                stroke={txStep === 6 ? '#047857' : '#94a3b8'}
                strokeWidth="1.5"
              />
              <text
                x="605"
                y="222"
                textAnchor="middle"
                fontSize="10"
                fontWeight="800"
                fill={txStep === 6 ? '#ffffff' : '#475569'}
              >
                {txStep === 6 ? 'Блок #4 ✓' : 'Блок #4 ?'}
              </text>
            </svg>
          </div>

          {/* Active step description */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 flex items-start gap-3">
            <div
              className="w-9 h-9 rounded-xl text-white font-extrabold flex items-center justify-center shrink-0 text-sm"
              style={{ backgroundColor: activeTx.color }}
            >
              {activeTx.n}
            </div>
            <div>
              <div className="font-extrabold text-sm text-slate-900">{activeTx.title}</div>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{activeTx.desc}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-3 overflow-x-auto">
            <svg viewBox="0 0 680 370" className="w-full min-w-[560px] h-auto block bg-white">
              {/* Solid radial connector lines */}
              {ECO_NODES.map((node) => {
                const isActive = selectedEco.id === node.id;
                return (
                  <line
                    key={`ln-${node.id}`}
                    x1="340"
                    y1="185"
                    x2={node.x}
                    y2={node.y}
                    stroke={isActive ? node.color : '#cbd5e1'}
                    strokeWidth={isActive ? 4.5 : 2.2}
                  />
                );
              })}

              {/* Center core node */}
              <circle cx="340" cy="185" r="54" fill="#0f172a" stroke="#2563eb" strokeWidth="5" />
              <text x="340" y="180" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#ffffff">
                Blockchain
              </text>
              <text x="340" y="198" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#93c5fd">
                өзегі
              </text>

              {/* 8 clickable domain nodes */}
              {ECO_NODES.map((node) => {
                const isActive = selectedEco.id === node.id;
                return (
                  <g
                    key={node.id}
                    onClick={() => setSelectedEco(node)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={node.x - 66}
                      y={node.y - 24}
                      width="132"
                      height="48"
                      rx="14"
                      fill={isActive ? node.color : '#f8fafc'}
                      stroke={node.color}
                      strokeWidth={isActive ? 3 : 2}
                    />
                    <text
                      x={node.x}
                      y={node.y + 5}
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="800"
                      fill={isActive ? '#ffffff' : '#0f172a'}
                    >
                      {node.short}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div
            className="rounded-2xl border p-4 bg-white"
            style={{ borderColor: selectedEco.color }}
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: selectedEco.color }}>
              <Network className="w-4 h-4" />
              Таңдалған қолдану саласы
            </div>
            <div className="text-base font-extrabold text-slate-900 mt-1">{selectedEco.label}</div>
            <p className="text-xs sm:text-sm text-slate-700 mt-1">{selectedEco.example}</p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   3. 2.1 PRACTICAL ARCHITECTURE DESIGN LAB (bc_arch_22)
   ============================================================================ */
interface ArchDomain {
  id: string;
  label: string;
  recommended: 'public' | 'private';
  hint: string;
}

const ARCH_DOMAINS: ArchDomain[] = [
  {
    id: 'diploma',
    label: 'Колледж дипломдары мен сертификаттарын сақтау',
    recommended: 'private',
    hint: 'Дипломдарды тек оқу орны жаза алуы тиіс, ал тексеру рұқсат бойынша немесе ашық жүреді — сондықтан бейресми (жеке) тізбек тиімді.',
  },
  {
    id: 'voting',
    label: 'Колледж студенттерінің электронды дауыс беруі',
    recommended: 'private',
    hint: 'Тек бекітілген студенттер дауыс беруі тиіс, сондықтан басым түйіндері бар бейресми (жеке) Blockchain таңдалады.',
  },
  {
    id: 'freelance',
    label: 'Смарт келісімшарт негізіндегі фриланс-төлем',
    recommended: 'public',
    hint: 'Әр түрлі елдердегі тәуелсіз қатысушылар оқып, шартты тексере алуы үшін ресми (ашық) Blockchain қолданылады.',
  },
  {
    id: 'copyright',
    label: 'Бағдарлама кодының авторлық құқығын қорғау',
    recommended: 'public',
    hint: 'Уақыт белгісі мен хэшті кез келген тарап тәуелсіз тексере алуы үшін ресми (ашық) Blockchain тиімді.',
  },
];

const ADVANTAGE_ITEMS = ['Қауіпсіздік', 'Қашықтық', 'Қорғалғандық'];
const DRAWBACK_ITEMS = ['Құқықтық реттеу шектеулері', 'Жүйенің толық жетілдірілмегендігі'];

export function BlockchainArchLab22({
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
  const [domainId, setDomainId] = useState(ARCH_DOMAINS[0].id);
  const [chainType, setChainType] = useState<'public' | 'private' | null>(null);
  const [justification, setJustification] = useState('');
  const [selectedAdv, setSelectedAdv] = useState<string[]>([]);
  const [selectedDraw, setSelectedDraw] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  const domain = ARCH_DOMAINS.find((d) => d.id === domainId) || ARCH_DOMAINS[0];
  const typeOk = chainType === domain.recommended;

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const handleSubmit = () => {
    if (!chainType) return;
    const justOk = justification.trim().length >= 15;
    const advOk = selectedAdv.length === ADVANTAGE_ITEMS.length;
    const drawOk = selectedDraw.length >= 1;

    const score =
      (typeOk ? 40 : 15) +
      (justOk ? 25 : 10) +
      (advOk ? 20 : Math.round((selectedAdv.length / 3) * 20)) +
      (drawOk ? 15 : 0);

    const items: WorkAnswerItem[] = [
      {
        q: 'Таңдалған қолданбалы сала',
        a: domain.label,
        ok: true,
        xp: 0,
      },
      {
        q: 'Blockchain түрін таңдау',
        a: chainType === 'public' ? 'Ресми (ашық)' : 'Бейресми (жеке)',
        c: domain.recommended === 'public' ? 'Ресми (ашық)' : 'Бейресми (жеке)',
        ok: typeOk,
        xp: typeOk ? 15 : 0,
      },
      {
        q: 'Негіздеме (2–3 сөйлем)',
        a: justification.trim() || 'Толтырылмады',
        ok: justOk,
        xp: justOk ? 10 : 0,
      },
      {
        q: '3 артықшылық пен кемшіліктер',
        a: `Артықшылықтар: ${selectedAdv.join(', ') || '—'} · Кемшіліктер: ${selectedDraw.join(', ') || '—'}`,
        ok: advOk && drawOk,
        xp: advOk && drawOk ? 5 : 0,
      },
    ];

    setSubmitted(true);
    onSave({
      workKey: 'bc_arch_22',
      title: '2.2 · Blockchain архитектурасын жобалау',
      summaryAnswer: `${domain.label} → ${chainType === 'public' ? 'Ашық' : 'Жеке'} (${score}%)`,
      items,
      score,
      earnedXp: 30,
    });
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
            2.1. Практикалық жоба · Жеке тапсырма
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
            Қолданбалы салалар үшін Blockchain архитектурасын жобалау
          </h3>
        </div>
        <div className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
          <FileCheck2 className="w-3.5 h-3.5 text-purple-700" />
          PDF атауы: Тегі_Топ_2.2_Blockchain.pdf
        </div>
      </div>

      {/* Step 1: Domain */}
      <div className="space-y-2">
        <label className="text-xs font-extrabold text-slate-800 block">
          1-қадам. Қолданбалы саланы таңдаңыз
        </label>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {ARCH_DOMAINS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setDomainId(d.id);
                setSubmitted(false);
              }}
              className={`p-3.5 rounded-2xl border text-left text-xs font-bold transition cursor-pointer ${
                domainId === d.id
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-white'
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Step 2: Public vs Private */}
      <div className="space-y-2">
        <label className="text-xs font-extrabold text-slate-800 block">
          2-қадам. Тізбек түрін таңдаңыз
        </label>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            {
              key: 'public' as const,
              title: 'Ресми (ашық) Blockchain',
              desc: 'Әрбір қатысушы мәліметтерді оқи да, жаза да алады.',
            },
            {
              key: 'private' as const,
              title: 'Бейресми (жеке) Blockchain',
              desc: 'Қолжетімділігі шектеулі, тек бекітілген тұлғалар басқарады.',
            },
          ].map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => {
                setChainType(opt.key);
                setSubmitted(false);
              }}
              className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                chainType === opt.key
                  ? 'bg-blue-50 border-blue-500 text-slate-900'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="text-sm font-extrabold">{opt.title}</div>
              <div className="text-xs text-slate-600 mt-1">{opt.desc}</div>
            </button>
          ))}
        </div>
        {chainType && (
          <div
            className={`rounded-2xl border px-4 py-3 text-xs flex items-start gap-2.5 ${
              typeOk
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            {typeOk ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
            )}
            <span>
              <b>{typeOk ? 'Дұрыс таңдау!' : 'Қайта ойланыңыз:'}</b> {domain.hint}
            </span>
          </div>
        )}
      </div>

      {/* Step 3: Justification */}
      <div className="space-y-1.5">
        <label className="text-xs font-extrabold text-slate-800 block">
          3-қадам. Таңдауыңызды 2–3 сөйлеммен негіздеңіз
        </label>
        <textarea
          value={justification}
          onChange={(e) => setJustification(e.target.value)}
          rows={3}
          placeholder="Неліктен бұл салаға ашық не жеке блокчейн тиімді? Транзакцияның 6 қадамы қалай өтеді?"
          className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Step 4: Advantages & drawbacks */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="text-xs font-extrabold text-slate-900">3 артықшылықты белгілеңіз</div>
          {ADVANTAGE_ITEMS.map((item) => (
            <label key={item} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedAdv.includes(item)}
                onChange={() => toggleItem(selectedAdv, setSelectedAdv, item)}
                className="accent-emerald-600 w-4 h-4"
              />
              {item}
            </label>
          ))}
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="text-xs font-extrabold text-slate-900">Кемшіліктерді белгілеңіз</div>
          {DRAWBACK_ITEMS.map((item) => (
            <label key={item} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedDraw.includes(item)}
                onChange={() => toggleItem(selectedDraw, setSelectedDraw, item)}
                className="accent-amber-600 w-4 h-4"
              />
              {item}
            </label>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="text-xs text-slate-500">
          Сызбаны Draw.io / Figma / Canva ортасында дайындап, PDF форматында сақтаңыз.
        </div>
        <button
          type="button"
          disabled={!chainType}
          onClick={handleSubmit}
          className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-bold disabled:opacity-40 hover:bg-slate-800 cursor-pointer"
        >
          Жобаны тапсыру (+30 XP)
        </button>
      </div>

      {submitted && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          Жоба сәтті сақталды және оқытушы журналына жіберілді!
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   4. 2.2 VIRTUAL LAB SIMULATOR: «BlockChain Inspector»
   ============================================================================ */
export function BlockChainInspectorSim({
  onComplete,
}: {
  onComplete: (result: { score: number; passed: boolean; items: WorkAnswerItem[] }) => void;
}) {
  const [step1Done, setStep1Done] = useState(false); // +25
  const [step2Done, setStep2Done] = useState(false); // +25 (isolate Node D)
  const [step3Done, setStep3Done] = useState(false); // +30 (restore integrity on Block #2)
  const [step4Done, setStep4Done] = useState(false); // +20 (lock append-only)
  const [isolatedNode, setIsolatedNode] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const score =
    (step1Done ? 25 : 0) +
    (step2Done ? 25 : 0) +
    (step3Done ? 30 : 0) +
    (step4Done ? 20 : 0);

  const nodes = [
    { id: 'A', label: 'Node A', hash: 'a9c1', bad: false },
    { id: 'B', label: 'Node B', hash: 'a9c1', bad: false },
    { id: 'C', label: 'Node C', hash: 'a9c1', bad: false },
    { id: 'D', label: 'Node D', hash: 'ff09!', bad: true },
    { id: 'E', label: 'Node E', hash: 'a9c1', bad: false },
  ];

  const handleIsolateNode = (id: string, bad: boolean) => {
    setIsolatedNode(id);
    if (bad) {
      setStep2Done(true);
      setFeedback('Дұрыс! Node D қате есептеу (ff09!) берді және желіден оқшауланды (+25 б.).');
    } else {
      setFeedback(`Node ${id} жарамды көшірмеге (a9c1) ие. Қате хэші бар түйінді табыңыз.`);
    }
  };

  const handleFinish = () => {
    const passed = score >= 75;
    const items: WorkAnswerItem[] = [
      {
        q: '1) «А-дан В-ға 5000 тг» транзакциясын блокқа біріктіру',
        a: step1Done ? 'Блок #5 құрылды' : 'Орындалмады',
        ok: step1Done,
        xp: step1Done ? 25 : 0,
      },
      {
        q: '2) 5 түйінде есептеуді тексеріп, қате түйінді оқшаулау',
        a: step2Done ? 'Node D (ff09!) оқшауланды' : isolatedNode ? `Node ${isolatedNode} таңдалды` : 'Орындалмады',
        c: 'Node D',
        ok: step2Done,
        xp: step2Done ? 25 : 0,
      },
      {
        q: '3) Блок #2 жасырын өзгерісін анықтап, бүтіндікті қалпына келтіру',
        a: step3Done ? 'Бүтіндік қалпына келтірілді' : 'Орындалмады',
        ok: step3Done,
        xp: step3Done ? 30 : 0,
      },
      {
        q: '4) «Жаңа блокты тек соңына қосу» режиміне бекіту',
        a: step4Done ? 'Append-only режимі белсенді' : 'Орындалмады',
        ok: step4Done,
        xp: step4Done ? 20 : 0,
      },
    ];
    setFinished(true);
    onComplete({ score, passed, items });
  };

  const handleReset = () => {
    setStep1Done(false);
    setStep2Done(false);
    setStep3Done(false);
    setStep4Done(false);
    setIsolatedNode(null);
    setFeedback(null);
    setFinished(false);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
            2.2. Виртуалды зертхана · Интерактивті симулятор
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-0.5">
            BlockChain Inspector: Блокты тексеру және тізбекті қорғау
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-extrabold tabular-nums">
            {score} / 100 балл
          </span>
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
          >
            Қайта бастау
          </button>
        </div>
      </div>

      {/* Live visual chain strip */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700">Тізбек күйі</span>
          <span
            className={`text-[11px] font-bold px-2.5 py-1 rounded-lg ${
              step3Done ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
            }`}
          >
            {step3Done ? 'Тізбек бүтін ✓' : 'Дабыл: Блок #2 бұрмаланған!'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {[
            { num: 1, label: 'Genesis', ok: true },
            { num: 2, label: step3Done ? 'Қалпына келді' : 'Өзгертілген!', ok: step3Done },
            { num: 3, label: step3Done ? 'Расталған' : 'Байланыс үзілді', ok: step3Done },
            { num: 4, label: step3Done ? 'Расталған' : 'Байланыс үзілді', ok: step3Done },
            ...(step1Done
              ? [{ num: 5, label: 'A→B: 5000 тг', ok: true }]
              : [{ num: 5, label: 'Күтілуде...', ok: false }]),
          ].map((b) => (
            <div
              key={b.num}
              className={`rounded-xl border p-3 text-center transition ${
                b.num === 5 && !step1Done
                  ? 'bg-white border-dashed border-slate-300 text-slate-400'
                  : b.ok
                    ? 'bg-white border-emerald-400 text-slate-900'
                    : b.num === 2
                      ? 'bg-amber-50 border-amber-400 text-amber-900'
                      : 'bg-red-50 border-red-400 text-red-900'
              }`}
            >
              <div className="text-xs font-extrabold">Блок #{b.num}</div>
              <div className="text-[10px] font-semibold mt-0.5">{b.label}</div>
            </div>
          ))}
        </div>

        {/* 5 Nodes */}
        <div>
          <div className="text-[11px] font-bold text-slate-600 mb-2">
            5 түйінді тексеріп, қате есептеу берген түйінді оқшаулаңыз:
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {nodes.map((n) => {
              const isIsolated = step2Done && n.bad;
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => handleIsolateNode(n.id, n.bad)}
                  className={`rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
                    isIsolated
                      ? 'bg-slate-200 border-slate-400 text-slate-500 line-through'
                      : n.bad
                        ? 'bg-red-50 border-red-300 text-red-900 hover:bg-red-100'
                        : 'bg-white border-slate-200 text-slate-800 hover:border-blue-400'
                  }`}
                >
                  <div className="text-xs font-extrabold">{n.label}</div>
                  <div className="text-[10px] font-mono">hash: {n.hash}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4 Action checklist */}
      <div className="grid sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            setStep1Done(true);
            setFeedback('«А-дан В-ға 5000 тг» транзакциясы жаңа Блок #5-ке біріктірілді (+25 б.).');
          }}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
            step1Done ? 'bg-emerald-50 border-emerald-400' : 'bg-white border-slate-200 hover:border-blue-400'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-900">
            <span>1-әрекет (+25 б.)</span>
            {step1Done && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          </div>
          <p className="text-xs text-slate-600 mt-1">
            «А-дан В-ға 5000 тг» жаңа транзакциясын Блок #5-ке біріктіру
          </p>
        </button>

        <div
          className={`p-4 rounded-2xl border ${
            step2Done ? 'bg-emerald-50 border-emerald-400' : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-900">
            <span>2-әрекет (+25 б.)</span>
            {step2Done && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Жоғарыдағы 5 түйіннен қате хэші бар түйінді (Node D) басып оқшаулаңыз
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setStep3Done(true);
            setFeedback('Блок #2 түпнұсқа көшірмелер бойынша қалпына келтірілді! Бүтіндік 100% (+30 б.).');
          }}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
            step3Done ? 'bg-emerald-50 border-emerald-400' : 'bg-white border-slate-200 hover:border-emerald-400'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-900">
            <span>3-әрекет (+30 б.)</span>
            {step3Done && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Блок #2 жасырын өзгерісін анықтап, «Бүтіндікті қалпына келтіру»
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            setStep4Done(true);
            setFeedback('«Жаңа блокты тек соңына қосу» (Append-only) режимі бекітілді (+20 б.).');
          }}
          className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
            step4Done ? 'bg-emerald-50 border-emerald-400' : 'bg-white border-slate-200 hover:border-blue-400'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-extrabold text-slate-900">
            <span>4-әрекет (+20 б.)</span>
            {step4Done && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          </div>
          <p className="text-xs text-slate-600 mt-1">
            «Жаңа блокты тек соңына қосу» қауіпсіз режиміне бекіту
          </p>
        </button>
      </div>

      {feedback && (
        <div className="rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 text-xs sm:text-sm font-medium text-slate-800">
          {feedback}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="text-xs text-slate-500">
          Өту шегі: кемінде 75 / 100 балл (+30 XP).
        </div>
        <button
          type="button"
          onClick={handleFinish}
          className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-bold hover:bg-blue-700 cursor-pointer"
        >
          Нәтижені бекіту және жіберу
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
            ? `Симулятор сәтті аяқталды (${score}/100 балл)! Нәтиже журналға жазылды.`
            : `Нәтиже: ${score}/100 балл. Өту үшін барлық әрекеттерді орындап, ≥ 75 балл жинаңыз.`}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   5. 5.2 INTERACTIVE 2-LEVEL INSPECTOR: «Blockchain Core 3D» (WHITE BG)
   ============================================================================ */
export function BlockchainCore3DInspector({
  activeHotspot,
  onSelectHotspot,
}: {
  activeHotspot: HotspotSpec;
  onSelectHotspot: (hs: HotspotSpec) => void;
}) {
  const [view, setView] = useState<'macro' | 'micro'>('macro');

  const macroSpots = useMemo(() => LESSON22_HOTSPOTS.slice(0, 2), []);
  const microSpots = useMemo(() => LESSON22_HOTSPOTS.slice(2, 6), []);

  const switchView = (next: 'macro' | 'micro') => {
    setView(next);
    if (next === 'macro') onSelectHotspot(macroSpots[0]);
    else onSelectHotspot(microSpots[0]);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            5.2. Интерактивті сызбалар · 2 деңгейлі бөлшектеу
          </div>
          <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
            Blockchain Core 3D · Макро және микро құрылым
          </h3>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => switchView('macro')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1.5 ${
              view === 'macro'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Blocks className="w-3.5 h-3.5" /> Макро-көрініс
          </button>
          <button
            type="button"
            onClick={() => switchView('micro')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1.5 ${
              view === 'micro'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Микро-көрініс (бөлшектеу)
          </button>
        </div>
      </div>

      {/* Pure white SVG inspector */}
      <div className="rounded-2xl border border-slate-200 bg-white p-3 overflow-x-auto">
        {view === 'macro' ? (
          <svg viewBox="0 0 640 280" className="w-full min-w-[520px] h-auto block bg-white">
            {/* Background subtle card zones */}
            <rect x="20" y="20" width="600" height="106" rx="18" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
            <text x="40" y="44" fontSize="11.5" fontWeight="800" fill="#0f172a">
              Хронологиялық блоктар тізбегі (басу арқылы бөлшектеуге өту)
            </text>
            {[0, 1, 2, 3].map((i) => {
              const bx = 56 + i * 140;
              return (
                <g
                  key={i}
                  onClick={() => switchView('micro')}
                  className="cursor-pointer"
                >
                  {i < 3 && (
                    <line
                      x1={bx + 96}
                      y1="84"
                      x2={bx + 140}
                      y2="84"
                      stroke="#059669"
                      strokeWidth="5"
                    />
                  )}
                  <rect
                    x={bx}
                    y="58"
                    width="96"
                    height="52"
                    rx="12"
                    fill={i === 0 ? '#0f172a' : '#2563eb'}
                    stroke={activeHotspot.id === macroSpots[0].id ? '#10b981' : '#1e40af'}
                    strokeWidth="2.5"
                  />
                  <text x={bx + 48} y="88" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ffffff">
                    Блок #{i + 1}
                  </text>
                </g>
              );
            })}

            {/* P2P Network nodes row */}
            <rect x="20" y="150" width="600" height="110" rx="18" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
            <text x="40" y="174" fontSize="11.5" fontWeight="800" fill="#0f172a">
              Үлестірілген P2P-түйіндер желісі (Node A–E)
            </text>
            {['A', 'B', 'C', 'D', 'E'].map((ch, idx) => {
              const cx = 86 + idx * 117;
              return (
                <g
                  key={ch}
                  onClick={() => onSelectHotspot(macroSpots[1])}
                  className="cursor-pointer"
                >
                  {idx < 4 && (
                    <line x1={cx} y1="214" x2={cx + 117} y2="214" stroke="#94a3b8" strokeWidth="2.5" />
                  )}
                  <line x1={cx} y1="190" x2={cx} y2="126" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="4 4" />
                  <circle
                    cx={cx}
                    cy="214"
                    r="24"
                    fill={activeHotspot.id === macroSpots[1].id ? '#059669' : '#0284c7'}
                    stroke="#ffffff"
                    strokeWidth="3"
                  />
                  <text x={cx} y="219" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">
                    Node {ch}
                  </text>
                </g>
              );
            })}
          </svg>
        ) : (
          <svg viewBox="0 0 640 280" className="w-full min-w-[520px] h-auto block bg-white">
            {/* Exploded single block anatomy on pure white background */}
            <rect x="22" y="18" width="596" height="244" rx="20" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
            <text x="320" y="42" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#0f172a">
              Блок #2 · Бөлшектелген микро-құрылым (4 негізгі бөлік)
            </text>

            {/* Center link arrows */}
            <line x1="252" y1="100" x2="388" y2="100" stroke="#94a3b8" strokeWidth="2.5" />
            <line x1="252" y1="194" x2="388" y2="194" stroke="#94a3b8" strokeWidth="2.5" />
            <line x1="158" y1="136" x2="158" y2="158" stroke="#94a3b8" strokeWidth="2.5" />
            <line x1="482" y1="136" x2="482" y2="158" stroke="#94a3b8" strokeWidth="2.5" />

            {[
              { hs: microSpots[0], x: 54, y: 64, color: '#0f172a', tag: 'Индекс: #0002' },
              { hs: microSpots[1], x: 378, y: 64, color: '#2563eb', tag: 'A → B: 12 000 ₸' },
              { hs: microSpots[2], x: 54, y: 158, color: '#059669', tag: 'Сигнатура: 3b8d...77f1' },
              { hs: microSpots[3], x: 378, y: 158, color: '#7c3aed', tag: 'Prev: 9a4f...c12e' },
            ].map((part) => {
              const selected = activeHotspot.id === part.hs.id;
              return (
                <g
                  key={part.hs.id}
                  onClick={() => onSelectHotspot(part.hs)}
                  className="cursor-pointer"
                >
                  <rect
                    x={part.x}
                    y={part.y}
                    width="208"
                    height="72"
                    rx="14"
                    fill={selected ? part.color : '#ffffff'}
                    stroke={part.color}
                    strokeWidth={selected ? 3.5 : 2.2}
                  />
                  <text
                    x={part.x + 104}
                    y={part.y + 30}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="800"
                    fill={selected ? '#ffffff' : '#0f172a'}
                  >
                    {part.hs.badge}
                  </text>
                  <text
                    x={part.x + 104}
                    y={part.y + 50}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="600"
                    fill={selected ? '#e2e8f0' : '#475569'}
                  >
                    {part.tag}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>

      {/* Clickable hotspot pills */}
      <div className="flex flex-wrap gap-2">
        {LESSON22_HOTSPOTS.map((hs) => {
          const active = activeHotspot.id === hs.id;
          const isMicro = hs.id.startsWith('bc_micro');
          return (
            <button
              key={hs.id}
              type="button"
              onClick={() => {
                setView(isMicro ? 'micro' : 'macro');
                onSelectHotspot(hs);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1.5 ${
                active
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {isMicro ? <Lock className="w-3 h-3" /> : <Link2 className="w-3 h-3" />}
              {hs.badge}
            </button>
          );
        })}
      </div>
    </div>
  );
}
