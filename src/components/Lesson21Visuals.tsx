import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  AlertTriangle,
  Brain,
  CheckCircle2,
  Cpu,
  Eye,
  Layers,
  Mic,
  MonitorCheck,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react';
import type { HotspotSpec } from '../data/lesson11Content';
import { LESSON21_HOTSPOTS } from '../data/lesson21Content';
import type { WorkAnswerItem } from '../types/curriculum';

/* ============================================================================
   1.4.2. THREE.JS WHITE-STUDIO SOLID 3D NEURON & SYNAPSE WEIGHT MODEL
   ============================================================================ */
interface NeuronViewportProps {
  input1: 0 | 1;
  input2: 0 | 1;
  w1: number;
  w2: number;
  threshold: number;
}

function NeuronThreeViewport({ input1, input2, w1, w2, threshold }: NeuronViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const refs = useRef<{
    d1Mesh: THREE.Mesh;
    d2Mesh: THREE.Mesh;
    syn1Mesh: THREE.Mesh;
    syn2Mesh: THREE.Mesh;
    somaMesh: THREE.Mesh;
    somaRing: THREE.Mesh;
    axonMesh: THREE.Mesh;
    pulseBall: THREE.Mesh;
    outputOrb: THREE.Mesh;
    basePedestal: THREE.Mesh;
  } | null>(null);
  const stateRef = useRef({ active: false, pulseT: 0 });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#ffffff');

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 40);
    camera.position.set(0.2, 1.9, 5.2);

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
    controls.minDistance = 2.6;
    controls.maxDistance = 8.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.target.set(0, 0.72, 0);

    // Clean bright studio lighting
    scene.add(new THREE.AmbientLight('#ffffff', 0.9));
    const keyLight = new THREE.DirectionalLight('#ffffff', 1.35);
    keyLight.position.set(2.8, 4.8, 3.6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#dbeafe', 0.65);
    rimLight.position.set(-3.2, 2.2, -2.5);
    scene.add(rimLight);

    // Solid white studio floor + crisp subtle grid
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.92, metalness: 0 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(10, 20, '#cbd5e1', '#e2e8f0');
    grid.position.y = 0.002;
    scene.add(grid);

    // Solid flat pedestal base under neuron assembly
    const basePedestal = new THREE.Mesh(
      new THREE.BoxGeometry(5.2, 0.09, 2.1),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.55, metalness: 0.08 })
    );
    basePedestal.position.set(0, 0.045, 0);
    basePedestal.receiveShadow = true;
    basePedestal.castShadow = true;
    scene.add(basePedestal);

    // Support pillars for solid physical look
    const pillarMat = new THREE.MeshStandardMaterial({ color: '#64748b', roughness: 0.4, metalness: 0.35 });
    [
      [-1.95, 0.45, -0.58],
      [-1.95, 0.45, 0.58],
      [0, 0.42, 0],
      [1.85, 0.42, 0],
    ].forEach(([px, py, pz]) => {
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, py * 1.85, 20), pillarMat);
      pil.position.set(px, py * 0.95, pz);
      pil.castShadow = true;
      scene.add(pil);
    });

    // Dendrite input nodes (solid opaque spheres)
    const d1Mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 28, 28),
      new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.32, metalness: 0.12 })
    );
    d1Mesh.position.set(-1.95, 0.9, -0.58);
    d1Mesh.castShadow = true;
    scene.add(d1Mesh);

    const d2Mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 28, 28),
      new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.32, metalness: 0.12 })
    );
    d2Mesh.position.set(-1.95, 0.9, 0.58);
    d2Mesh.castShadow = true;
    scene.add(d2Mesh);

    // Synapse weight rods connecting dendrites -> soma
    const buildRod = (from: THREE.Vector3, to: THREE.Vector3, color: string) => {
      const dir = new THREE.Vector3().subVectors(to, from);
      const len = dir.length();
      const geo = new THREE.CylinderGeometry(0.08, 0.08, len, 20);
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.18 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(from).add(to).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      mesh.castShadow = true;
      return mesh;
    };

    const syn1Mesh = buildRod(
      new THREE.Vector3(-1.82, 0.9, -0.54),
      new THREE.Vector3(-0.32, 0.9, -0.14),
      '#0284c7'
    );
    const syn2Mesh = buildRod(
      new THREE.Vector3(-1.82, 0.9, 0.54),
      new THREE.Vector3(-0.32, 0.9, 0.14),
      '#0284c7'
    );
    scene.add(syn1Mesh, syn2Mesh);

    // Soma / Nucleus solid body
    const somaMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.52, 36, 36),
      new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.28, metalness: 0.2 })
    );
    somaMesh.position.set(0, 0.92, 0);
    somaMesh.castShadow = true;
    scene.add(somaMesh);

    // Solid threshold collar ring around soma
    const somaRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.055, 16, 48),
      new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.35, metalness: 0.25 })
    );
    somaRing.position.set(0, 0.92, 0);
    somaRing.rotation.x = Math.PI / 2;
    somaRing.castShadow = true;
    scene.add(somaRing);

    // Axon solid cylinder
    const axonMesh = buildRod(
      new THREE.Vector3(0.42, 0.92, 0),
      new THREE.Vector3(1.75, 0.92, 0),
      '#475569'
    );
    scene.add(axonMesh);

    // Solid signal pulse bead traveling along axon when activated
    const pulseBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 20, 20),
      new THREE.MeshStandardMaterial({
        color: '#10b981',
        emissive: '#059669',
        emissiveIntensity: 0.35,
        roughness: 0.25,
      })
    );
    pulseBall.position.set(0.65, 0.92, 0);
    scene.add(pulseBall);

    // Solid output orb (0 = slate, 1 = bright emerald)
    const outputOrb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.42, 32),
      new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.3, metalness: 0.15 })
    );
    outputOrb.position.set(1.85, 0.92, 0);
    outputOrb.rotation.z = Math.PI / 2;
    outputOrb.castShadow = true;
    scene.add(outputOrb);

    refs.current = {
      d1Mesh,
      d2Mesh,
      syn1Mesh,
      syn2Mesh,
      somaMesh,
      somaRing,
      axonMesh,
      pulseBall,
      outputOrb,
      basePedestal,
    };

    let rafId = 0;
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      controls.update();
      const st = stateRef.current;
      if (st.active) {
        st.pulseT = (st.pulseT + 0.016) % 1;
        pulseBall.visible = true;
        pulseBall.position.x = 0.55 + st.pulseT * 1.15;
      } else {
        pulseBall.visible = false;
      }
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
    const activation = input1 * w1 + input2 * w2;
    const isOn = activation > threshold;
    stateRef.current.active = isOn;

    // Input dendrite colors (solid cobalt when 1, solid cool gray when 0)
    (r.d1Mesh.material as THREE.MeshStandardMaterial).color.set(input1 === 1 ? '#2563eb' : '#cbd5e1');
    (r.d2Mesh.material as THREE.MeshStandardMaterial).color.set(input2 === 1 ? '#2563eb' : '#cbd5e1');

    // Synapse thickness reflects weight (0..1)
    const s1 = 0.55 + w1 * 1.15;
    const s2 = 0.55 + w2 * 1.15;
    r.syn1Mesh.scale.set(s1, 1, s1);
    r.syn2Mesh.scale.set(s2, 1, s2);
    (r.syn1Mesh.material as THREE.MeshStandardMaterial).color.set(
      input1 * w1 > 0 ? '#0284c7' : '#94a3b8'
    );
    (r.syn2Mesh.material as THREE.MeshStandardMaterial).color.set(
      input2 * w2 > 0 ? '#0284c7' : '#94a3b8'
    );

    // Soma & output orb reflect activation state
    (r.somaMesh.material as THREE.MeshStandardMaterial).color.set(isOn ? '#059669' : '#334155');
    (r.somaRing.material as THREE.MeshStandardMaterial).color.set(isOn ? '#10b981' : '#f59e0b');
    (r.axonMesh.material as THREE.MeshStandardMaterial).color.set(isOn ? '#059669' : '#64748b');
    (r.outputOrb.material as THREE.MeshStandardMaterial).color.set(isOn ? '#10b981' : '#94a3b8');
  }, [input1, input2, w1, w2, threshold]);

  return (
    <div
      ref={mountRef}
      className="w-full h-[320px] sm:h-[360px] rounded-2xl overflow-hidden border border-slate-200 bg-white cursor-grab active:cursor-grabbing"
    />
  );
}

export function Neuron3DScene() {
  const [input1, setInput1] = useState<0 | 1>(1);
  const [input2, setInput2] = useState<0 | 1>(1);
  const [w1, setW1] = useState(0.4);
  const [w2, setW2] = useState(0.6);
  const [threshold, setThreshold] = useState(0.5);

  const activation = Number((input1 * w1 + input2 * w2).toFixed(2));
  const output = activation > threshold ? 1 : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-extrabold text-[#0f1b4d]">
            «Жасанды нейрон және синапс салмағы» 3D-моделі
          </h3>
          <p className="text-xs text-slate-600">
            Ақ фондағы қатты 3D модельді 360° айналдырып, кірістер мен w₁, w₂ салмақтарын реттеңіз.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setInput1(1);
            setInput2(1);
            setW1(0.4);
            setW2(0.6);
            setThreshold(0.5);
          }}
          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Эталон (w₁=0.4, w₂=0.6)</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-4 items-start">
        <div className="space-y-3">
          <NeuronThreeViewport
            input1={input1}
            input2={input2}
            w1={w1}
            w2={w2}
            threshold={threshold}
          />

          {/* 4 live status cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="rounded-xl border border-slate-200 bg-white p-2.5 text-xs">
              <div className="text-slate-500 font-semibold">Дендриттер</div>
              <div className="font-extrabold text-[#0f1b4d] mt-0.5 tabular-nums">
                ({input1}, {input2})
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-2.5 text-xs">
              <div className="text-slate-500 font-semibold">Белсендіру</div>
              <div className="font-extrabold text-blue-700 mt-0.5 tabular-nums">{activation}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-2.5 text-xs">
              <div className="text-slate-500 font-semibold">Шек (θ)</div>
              <div className="font-extrabold text-amber-700 mt-0.5 tabular-nums">{threshold.toFixed(2)}</div>
            </div>
            <div
              className={`rounded-xl border p-2.5 text-xs ${
                output === 1
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-slate-100 border-slate-300 text-slate-900'
              }`}
            >
              <div className="font-semibold opacity-80">Аксон шығысы</div>
              <div className="font-extrabold mt-0.5 tabular-nums">
                {output} ({output === 1 ? 'Тұтыну' : 'Тұтынбау'})
              </div>
            </div>
          </div>
        </div>

        {/* Sliders & formula panel */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-4">
          <div className="rounded-xl bg-white border border-slate-200 p-3 text-xs font-mono text-[#0f1b4d]">
            <div className="text-[11px] font-sans font-bold text-slate-500 mb-1">
              Белсендіру формуласы:
            </div>
            <div>
              ({input1} · {w1.toFixed(2)}) + ({input2} · {w2.toFixed(2)}) ={' '}
              <b className={output === 1 ? 'text-emerald-700' : 'text-slate-700'}>
                {activation}
              </b>{' '}
              {output === 1 ? '>' : '≤'} {threshold.toFixed(2)} → <b>{output}</b>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="text-xs font-extrabold text-[#0f1b4d] mb-1">input₁ (Сабақ)</div>
              <div className="grid grid-cols-2 gap-1">
                {([0, 1] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setInput1(v)}
                    className={`py-1.5 rounded-lg border text-xs font-extrabold cursor-pointer ${
                      input1 === v
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-[#0f1b4d] border-slate-200'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-xs font-extrabold text-[#0f1b4d] mb-1">input₂ (Тапсырма)</div>
              <div className="grid grid-cols-2 gap-1">
                {([0, 1] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setInput2(v)}
                    className={`py-1.5 rounded-lg border text-xs font-extrabold cursor-pointer ${
                      input2 === v
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-[#0f1b4d] border-slate-200'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-extrabold text-[#0f1b4d] mb-1">
              <span>Синапс салмағы w₁</span>
              <span className="tabular-nums text-blue-700">{w1.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={w1}
              onChange={(e) => setW1(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-extrabold text-[#0f1b4d] mb-1">
              <span>Синапс салмағы w₂</span>
              <span className="tabular-nums text-blue-700">{w2.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={w2}
              onChange={(e) => setW2(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-extrabold text-[#0f1b4d] mb-1">
              <span>Белсендіру шегі (threshold)</span>
              <span className="tabular-nums text-amber-700">{threshold.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="w-full accent-amber-600"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   1.4.1 & 1.4.3. WHITE-BACKGROUND 2D TIMELINE & EDUCATION ECOSYSTEM DIAGRAM
   ============================================================================ */
const TIMELINE_ITEMS = [
  {
    year: '1950',
    title: 'Алан Тьюринг тесті',
    desc: '«Ойлана алатын машина» ұғымын тексеруге арналған эмпирикалық тест ұсынылды: сұхбаттасушы машинаны адам ретінде қабылдауы керек.',
  },
  {
    year: '1956',
    title: 'Джон Маккарти термині',
    desc: 'Алғаш рет «Artificial intelligence» (жасанды интеллект) термині ресми түрде ғылыми айналымға енгізілді.',
  },
  {
    year: '8 бағыт',
    title: 'Интеллектуалды жүйелер жіктелуі',
    desc: 'Нейронды желілер, есептеу-логикалық, генетикалық, көпагентті, табиғи тілдік және сараптамалық жүйелер қалыптасты.',
  },
  {
    year: 'Бүгін',
    title: 'FaceID және EdTech ЖИ',
    desc: 'Түр-әлпетті тану, бейімдеп оқыту платформалары, прокторинг және шығармашылық жұмыстарды автоматты тексеру қолданылады.',
  },
];

const ECO_NODES = [
  {
    id: 'student',
    label: 'Білім алушы',
    sub: 'Тест, әрекет, камера',
    desc: 'Оқу платформасындағы жауаптар, тапсырма жылдамдығы, емтихан кезіндегі бейне/аудио ағыны кіріс дерегі болады.',
  },
  {
    id: 'adaptive',
    label: 'Бейімдеп оқыту',
    sub: 'Жеке деңгей алгоритмі',
    desc: 'Студенттің үлгерімін үздіксіз бақылап, меңгерілген және қиын тақырыптарға сай жеке оқу жолын құрайды.',
  },
  {
    id: 'teacher',
    label: 'Оқытушы аналитикасы',
    sub: 'Дабыл және есептер',
    desc: 'Оқытушыға топтың қай материалды жақсы, қайсысын нашар меңгергені туралы нақты ақпарат береді.',
  },
  {
    id: 'proctor',
    label: 'Прокторинг / Тексеру',
    sub: 'Адалдық пен эссе',
    desc: 'Қашықтан емтиханда бөгде адам, дыбыс, қосымша қойындыларды бақылап, эсселерді алдын ала тексереді.',
  },
];

export function AITimelineAndEcosystem2D() {
  const [mode, setMode] = useState<'timeline' | 'ecosystem'>('timeline');
  const [yearIdx, setYearIdx] = useState(0);
  const [ecoIdx, setEcoIdx] = useState(1);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-extrabold text-[#0f1b4d]">
            {mode === 'timeline'
              ? '«Тьюринг тестінен бүгінгі ЖИ-ге дейін» интерактивті уақыт шкаласы'
              : '«Болашақ білім беру экожүйесі» интерактивті блок-схемасы'}
          </h3>
          <p className="text-xs text-slate-600">
            Түйіндерді басып, ЖИ-дің даму кезеңдері мен білім берудегі деректер ағынын зерттеңіз.
          </p>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setMode('timeline')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
              mode === 'timeline'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white border-slate-200 text-[#0f1b4d]'
            }`}
          >
            Уақыт шкаласы
          </button>
          <button
            type="button"
            onClick={() => setMode('ecosystem')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
              mode === 'ecosystem'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white border-slate-200 text-[#0f1b4d]'
            }`}
          >
            Экожүйе сызбасы
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 overflow-x-auto">
        {mode === 'timeline' ? (
          <svg viewBox="0 0 680 190" className="w-full h-auto min-w-[520px]">
            <rect x="0" y="0" width="680" height="190" fill="#ffffff" />
            <line x1="75" y1="90" x2="605" y2="90" stroke="#0f1b4d" strokeWidth="5" strokeLinecap="round" />
            {TIMELINE_ITEMS.map((item, idx) => {
              const cx = 85 + idx * 170;
              const active = yearIdx === idx;
              return (
                <g key={item.year} className="cursor-pointer" onClick={() => setYearIdx(idx)}>
                  <circle
                    cx={cx}
                    cy={90}
                    r={active ? 28 : 22}
                    fill={active ? '#2563eb' : '#0f1b4d'}
                    stroke="#ffffff"
                    strokeWidth="4"
                  />
                  <text
                    x={cx}
                    y={95}
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="11"
                    fontWeight="800"
                  >
                    {idx + 1}
                  </text>
                  <rect
                    x={cx - 64}
                    y="16"
                    width="128"
                    height="36"
                    rx="10"
                    fill={active ? '#dbeafe' : '#f1f5f9'}
                    stroke={active ? '#2563eb' : '#cbd5e1'}
                    strokeWidth="2"
                  />
                  <text
                    x={cx}
                    y="39"
                    textAnchor="middle"
                    fill="#0f1b4d"
                    fontSize="13"
                    fontWeight="800"
                  >
                    {item.year}
                  </text>
                  <text
                    x={cx}
                    y="148"
                    textAnchor="middle"
                    fill={active ? '#1d4ed8' : '#334155'}
                    fontSize="12"
                    fontWeight="700"
                  >
                    {item.title}
                  </text>
                </g>
              );
            })}
          </svg>
        ) : (
          <svg viewBox="0 0 680 210" className="w-full h-auto min-w-[520px]">
            <rect x="0" y="0" width="680" height="210" fill="#ffffff" />
            {/* Solid directional arrows */}
            <line x1="158" y1="105" x2="188" y2="105" stroke="#0f1b4d" strokeWidth="4" />
            <polygon points="188,97 202,105 188,113" fill="#0f1b4d" />
            <line x1="334" y1="105" x2="364" y2="105" stroke="#0f1b4d" strokeWidth="4" />
            <polygon points="364,97 378,105 364,113" fill="#0f1b4d" />
            <line x1="510" y1="105" x2="532" y2="105" stroke="#0f1b4d" strokeWidth="4" />
            <polygon points="532,97 546,105 532,113" fill="#0f1b4d" />
            {/* Feedback return arc */}
            <path d="M608,148 L608,184 L88,184 L88,154" fill="none" stroke="#059669" strokeWidth="3" strokeDasharray="6 4" />
            <polygon points="82,158 88,146 94,158" fill="#059669" />
            <text x="348" y="199" textAnchor="middle" fill="#047857" fontSize="11" fontWeight="700">
              Кері байланыс: жеке деңгейді қайта бейімдеу
            </text>

            {ECO_NODES.map((n, idx) => {
              const x = 22 + idx * 176;
              const active = ecoIdx === idx;
              const fill = active ? '#2563eb' : '#f8fafc';
              const stroke = active ? '#1d4ed8' : '#334155';
              return (
                <g key={n.id} className="cursor-pointer" onClick={() => setEcoIdx(idx)}>
                  <rect
                    x={x}
                    y="62"
                    width="136"
                    height="84"
                    rx="14"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth="2.5"
                  />
                  <text
                    x={x + 68}
                    y="98"
                    textAnchor="middle"
                    fill={active ? '#ffffff' : '#0f1b4d'}
                    fontSize="12.5"
                    fontWeight="800"
                  >
                    {n.label}
                  </text>
                  <text
                    x={x + 68}
                    y="120"
                    textAnchor="middle"
                    fill={active ? '#dbeafe' : '#475569'}
                    fontSize="10.5"
                    fontWeight="600"
                  >
                    {n.sub}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>

      <div className="border-l-4 border-blue-600 bg-slate-50 px-4 py-3 rounded-r-xl text-sm text-[#0f1b4d]">
        {mode === 'timeline' ? (
          <>
            <b>{TIMELINE_ITEMS[yearIdx].year} · {TIMELINE_ITEMS[yearIdx].title}:</b>{' '}
            {TIMELINE_ITEMS[yearIdx].desc}
          </>
        ) : (
          <>
            <b>{ECO_NODES[ecoIdx].label}:</b> {ECO_NODES[ecoIdx].desc}
          </>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   2.1. INTERACTIVE NEURON DECISION MODEL & BAR CHART CALCULATOR
   ============================================================================ */
export function NeuronLabCalculator21({
  alreadyAwarded,
  onSave,
}: {
  alreadyAwarded: boolean;
  onSave: (payload: {
    summary: string;
    items: WorkAnswerItem[];
    score: number;
  }) => void;
}) {
  const [w1, setW1] = useState(0.4);
  const [w2, setW2] = useState(0.6);
  const [threshold, setThreshold] = useState(0.5);
  const [saved, setSaved] = useState(false);

  const rows = useMemo(() => {
    const combos: [0 | 1, 0 | 1][] = [
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ];
    return combos.map(([i1, i2]) => {
      const act = Number((i1 * w1 + i2 * w2).toFixed(2));
      const out = act > threshold ? 1 : 0;
      return { i1, i2, act, out };
    });
  }, [w1, w2, threshold]);

  const maxAct = Math.max(1, ...rows.map((r) => r.act));
  const matchesStandard =
    rows[0].out === 0 && rows[1].out === 1 && rows[2].out === 0 && rows[3].out === 1;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-[#0f1b4d]">
            2.1. Нейрон моделін есептеу («Емтиханға жіберу / Жібермеу»)
          </h3>
          <p className="text-xs text-slate-600">
            Файл атауы: Тегі_Аты_2.1_Тапсырма1.py (немесе .xlsx) · Эталон: w₁=0.4, w₂=0.6, шек=0.5
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setW1(0.4);
            setW2(0.6);
            setThreshold(0.5);
            setSaved(false);
          }}
          className="px-3 py-1 rounded-xl border border-slate-300 text-xs font-bold text-[#0f1b4d] bg-slate-50 hover:bg-slate-100 cursor-pointer"
        >
          Эталон мәндер
        </button>
      </div>

      {/* Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs">
          <div className="flex justify-between font-bold text-[#0f1b4d] mb-1">
            <span>w₁ (сабаққа қатысу)</span>
            <span className="tabular-nums text-blue-700">{w1.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.1}
            value={w1}
            onChange={(e) => {
              setW1(Number(e.target.value));
              setSaved(false);
            }}
            className="w-full accent-blue-600"
          />
        </div>
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs">
          <div className="flex justify-between font-bold text-[#0f1b4d] mb-1">
            <span>w₂ (үй тапсырмасы)</span>
            <span className="tabular-nums text-blue-700">{w2.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.1}
            value={w2}
            onChange={(e) => {
              setW2(Number(e.target.value));
              setSaved(false);
            }}
            className="w-full accent-blue-600"
          />
        </div>
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs">
          <div className="flex justify-between font-bold text-[#0f1b4d] mb-1">
            <span>threshold (шек)</span>
            <span className="tabular-nums text-amber-700">{threshold.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.1}
            value={threshold}
            onChange={(e) => {
              setThreshold(Number(e.target.value));
              setSaved(false);
            }}
            className="w-full accent-amber-600"
          />
        </div>
      </div>

      {/* Table + solid SVG bar chart */}
      <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-4 items-center">
        <div className="tk-table-wrap">
          <table className="tk-table text-xs">
            <thead>
              <tr>
                <th>(input₁, input₂)</th>
                <th>activation</th>
                <th>Нәтиже</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={`${r.i1}-${r.i2}`}>
                  <td className="font-mono font-bold text-[#0f1b4d]">
                    ({r.i1}, {r.i2})
                  </td>
                  <td className="font-mono font-bold text-blue-700">{r.act.toFixed(2)}</td>
                  <td className={`font-bold ${r.out === 1 ? 'text-emerald-700' : 'text-slate-600'}`}>
                    {r.out} ({r.out === 1 ? 'Жіберілді' : 'Жіберілмеді'})
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <svg viewBox="0 0 280 150" className="w-full h-auto">
            <rect x="0" y="0" width="280" height="150" fill="#ffffff" />
            <line x1="28" y1="120" x2="265" y2="120" stroke="#334155" strokeWidth="2" />
            {/* Threshold line */}
            <line
              x1="28"
              x2="265"
              y1={120 - (threshold / maxAct) * 95}
              y2={120 - (threshold / maxAct) * 95}
              stroke="#d97706"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <text
              x="262"
              y={Math.max(12, 116 - (threshold / maxAct) * 95)}
              textAnchor="end"
              fill="#b45309"
              fontSize="9"
              fontWeight="800"
            >
              Шек: {threshold.toFixed(1)}
            </text>
            {rows.map((r, idx) => {
              const barH = Math.max(3, (r.act / maxAct) * 95);
              const bx = 46 + idx * 54;
              return (
                <g key={`${r.i1}-${r.i2}`}>
                  <rect
                    x={bx}
                    y={120 - barH}
                    width="34"
                    height={barH}
                    rx="4"
                    fill={r.out === 1 ? '#059669' : '#64748b'}
                  />
                  <text
                    x={bx + 17}
                    y={116 - barH}
                    textAnchor="middle"
                    fill="#0f1b4d"
                    fontSize="9.5"
                    fontWeight="800"
                  >
                    {r.act.toFixed(1)}
                  </text>
                  <text
                    x={bx + 17}
                    y="136"
                    textAnchor="middle"
                    fill="#334155"
                    fontSize="9.5"
                    fontWeight="700"
                  >
                    ({r.i1},{r.i2})
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-600">
          {matchesStandard
            ? 'Тек (0,1) және (1,1) комбинацияларында 1 — синапс салмағы w₂ шешуші рөл атқарады!'
            : 'Эталонды тексеріңіз: w₁=0.4, w₂=0.6, threshold=0.5.'}
        </span>
        <button
          type="button"
          onClick={() => {
            setSaved(true);
            const items: WorkAnswerItem[] = rows.map((r) => {
              const expected = r.i2 === 1 ? 1 : 0;
              return {
                q: `Комбинация (${r.i1}, ${r.i2}) · w₁=${w1.toFixed(2)}, w₂=${w2.toFixed(2)}, θ=${threshold.toFixed(2)}`,
                a: `act=${r.act.toFixed(2)} → ${r.out}`,
                c: `Эталон: ${expected}`,
                ok: r.out === expected,
                xp: r.out === expected ? 7 : 0,
              };
            });
            const score = matchesStandard ? 100 : Math.round((items.filter((i) => i.ok).length / 4) * 100);
            onSave({
              summary: `w₁=${w1.toFixed(2)}, w₂=${w2.toFixed(2)}, θ=${threshold.toFixed(2)} (${score}% сәйкестік)`,
              items,
              score,
            });
          }}
          className="tk-btn tk-btn-primary !py-1.5 !px-3.5 !text-xs"
        >
          {alreadyAwarded || saved ? 'Қайта тіркеу (+30 XP)' : 'Нейрон есебін тіркеу (+30 XP)'}
        </button>
      </div>
      {saved && (
        <div className="tk-feedback good !text-xs">
          Есептеу нәтижесі тіркелді! Енді .py / .xlsx файлыңызда осы 4 комбинацияны сақтаңыз.
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   2.3. VIRTUAL LAB SIMULATOR: «ЖИ-ПРОКТОР ЖӘНЕ БЕЙІМДЕЛГІШ АЛГОРИТМ»
   ============================================================================ */
interface ProctorEvent {
  id: string;
  title: string;
  sensor: string;
  detail: string;
  expected: 'violation' | 'false_alarm';
  reason: string;
}

const PROCTOR_EVENTS: ProctorEvent[] = [
  {
    id: 'ev1',
    title: 'а) Студент ойланып жоғары қарайды (4 сек)',
    sensor: 'Көз трекері: жоғары',
    detail: 'Бөлмеде бөгде адам жоқ, дыбыс қалыпты, браузерде басқа қойынды ашылмаған.',
    expected: 'false_alarm',
    reason: 'Ойлану кезіндегі табиғи мимика — проктор-адам жалған дабыл деп белгілейді.',
  },
  {
    id: 'ev2',
    title: 'ә) Бөлмеге басқа адам кіреді',
    sensor: 'Камера / FaceID: 2 тұлға',
    detail: 'Кадрда екінші адамның сұлбасы тіркеліп, экран жағына еңкейді.',
    expected: 'violation',
    reason: 'Кадрда бөгде адамдардың болуы — академиялық адалдық талабының бұзылуы.',
  },
  {
    id: 'ev3',
    title: 'б) Фондық көше шуы естіледі (көлік сигналы)',
    sensor: 'Микрофон: +62 дБ (1.5 сек)',
    detail: 'Терезе сыртынан қысқа көше шуы өтті, студенттің ерін қозғалысы жоқ.',
    expected: 'false_alarm',
    reason: 'Қысқа сыртқы фондық шу — дауыстық көмек емес, жалған дабыл.',
  },
  {
    id: 'ev4',
    title: 'в) Браузерде жаңа қойынды ашылады',
    sensor: 'Браузер журналы: жаңа tab',
    detail: 'Емтихан кезінде жаңа іздеу беті ашылғаны тіркелді.',
    expected: 'violation',
    reason: 'Емтихан кезінде қосымша браузер қойындысын ашу — заңбұзушылық.',
  },
];

export function AIProctorSimulator({
  alreadyAwarded,
  onComplete,
}: {
  alreadyAwarded: boolean;
  onComplete: (payload: {
    accuracy: number;
    passed: boolean;
    items: WorkAnswerItem[];
  }) => void;
}) {
  const [gazeSec, setGazeSec] = useState<3 | 10>(10);
  const [decisions, setDecisions] = useState<Record<string, 'violation' | 'false_alarm'>>({});
  const [checked, setChecked] = useState(false);

  const allPicked = PROCTOR_EVENTS.every((e) => decisions[e.id]);
  const correctCount = PROCTOR_EVENTS.filter((e) => decisions[e.id] === e.expected).length;
  const accuracy = Math.round((correctCount / PROCTOR_EVENTS.length) * 100);
  const passed = accuracy >= 75;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-blue-700 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Виртуалды зертхана · 2.3
          </div>
          <h3 className="text-lg font-extrabold text-[#0f1b4d]">
            «ЖИ-Проктор және бейімделгіш алгоритм» симуляторы
          </h3>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-[#0f1b4d]">
          <span>Көзді бұру шегі:</span>
          <button
            type="button"
            onClick={() => setGazeSec(3)}
            className={`px-3 py-1.5 rounded-lg border cursor-pointer ${
              gazeSec === 3
                ? 'bg-amber-600 text-white border-amber-600'
                : 'bg-white border-slate-300 text-[#0f1b4d]'
            }`}
          >
            3 сек (қатаң)
          </button>
          <button
            type="button"
            onClick={() => setGazeSec(10)}
            className={`px-3 py-1.5 rounded-lg border cursor-pointer ${
              gazeSec === 10
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white border-slate-300 text-[#0f1b4d]'
            }`}
          >
            10 сек (теңгерімді)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {PROCTOR_EVENTS.map((ev) => {
          const picked = decisions[ev.id];
          const isOk = checked && picked === ev.expected;
          const isBad = checked && picked && picked !== ev.expected;
          return (
            <div
              key={ev.id}
              className={`rounded-2xl border p-4 space-y-2.5 bg-white ${
                isOk
                  ? 'border-emerald-400 bg-emerald-50/40'
                  : isBad
                    ? 'border-rose-400 bg-rose-50/40'
                    : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="text-sm font-extrabold text-[#0f1b4d]">{ev.title}</div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 shrink-0">
                  {ev.sensor}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{ev.detail}</p>
              {ev.id === 'ev1' && gazeSec === 3 && (
                <div className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1 inline-flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  3 сек шегі жалған дабыл санын көбейтеді!
                </div>
              )}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setDecisions((prev) => ({ ...prev, [ev.id]: 'violation' }));
                    setChecked(false);
                  }}
                  className={`py-2 rounded-xl border text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1 ${
                    picked === 'violation'
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Заңбұзушылық
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDecisions((prev) => ({ ...prev, [ev.id]: 'false_alarm' }));
                    setChecked(false);
                  }}
                  className={`py-2 rounded-xl border text-xs font-bold cursor-pointer inline-flex items-center justify-center gap-1 ${
                    picked === 'false_alarm'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Жалған дабыл
                </button>
              </div>
              {checked && (
                <div className={`text-xs font-semibold pt-1 ${isOk ? 'text-emerald-800' : 'text-rose-800'}`}>
                  {isOk ? 'Дұрыс! ' : 'Қате. '}
                  {ev.reason}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="text-xs text-slate-700">
          {checked ? (
            <span>
              Нәтиже: <b className={passed ? 'text-emerald-700' : 'text-rose-700'}>{accuracy}%</b>{' '}
              ({correctCount}/{PROCTOR_EVENTS.length}) · Көз шегі: {gazeSec} сек
            </span>
          ) : (
            'Барлық 4 оқиғаны жіктеп, «Шешімді тексеру» батырмасын басыңыз (өту шегі ≥ 75%).'
          )}
        </div>
        <button
          type="button"
          disabled={!allPicked}
          onClick={() => {
            setChecked(true);
            const items: WorkAnswerItem[] = PROCTOR_EVENTS.map((ev) => ({
              q: ev.title,
              a: decisions[ev.id] === 'violation' ? 'Заңбұзушылық' : 'Жалған дабыл',
              c: ev.expected === 'violation' ? 'Заңбұзушылық' : 'Жалған дабыл',
              ok: decisions[ev.id] === ev.expected,
              xp: decisions[ev.id] === ev.expected ? 7 : 0,
            }));
            onComplete({ accuracy, passed, items });
          }}
          className="tk-btn tk-btn-primary text-xs disabled:opacity-40"
        >
          {alreadyAwarded ? 'Қайта тексеру' : 'Шешімді тексеру (+30 XP)'}
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
   5.1. WHITE-BACKGROUND SOLID 3-LAYER AI ECOSYSTEM INSPECTOR (EXPLODED VIEW)
   ============================================================================ */
export function AIEcosystem3DInspector({
  activeHotspot,
  onSelectHotspot,
}: {
  activeHotspot: HotspotSpec;
  onSelectHotspot: (hs: HotspotSpec) => void;
}) {
  const [exploded, setExploded] = useState(false);
  const [lightMode, setLightMode] = useState<'normal' | 'warning' | 'fault'>('normal');

  const flowColor =
    lightMode === 'normal' ? '#059669' : lightMode === 'warning' ? '#d97706' : '#dc2626';
  const layerGap = exploded ? 96 : 74;

  const layers = [
    {
      y: 24,
      title: '1-қабат · Деректер жинау және кіріс түйіндері (Дендриттер)',
      bg: '#eff6ff',
      border: '#2563eb',
      leftHs: LESSON21_HOTSPOTS[0],
      rightHs: LESSON21_HOTSPOTS[1],
      leftIcon: <Eye className="w-4 h-4 text-blue-700" />,
      rightIcon: <Mic className="w-4 h-4 text-blue-700" />,
    },
    {
      y: 24 + layerGap,
      title: '2-қабат · Өңдеу және нейронды ядро (w₁…wₙ, Белсендіру)',
      bg: '#f8fafc',
      border: '#0f1b4d',
      leftHs: LESSON21_HOTSPOTS[2],
      rightHs: LESSON21_HOTSPOTS[3],
      leftIcon: <Brain className="w-4 h-4 text-[#0f1b4d]" />,
      rightIcon: <Cpu className="w-4 h-4 text-[#0f1b4d]" />,
    },
    {
      y: 24 + layerGap * 2,
      title: '3-қабат · Шығыс және шешім қабылдау модулі',
      bg: '#ecfdf5',
      border: '#059669',
      leftHs: LESSON21_HOTSPOTS[4],
      rightHs: LESSON21_HOTSPOTS[5],
      leftIcon: <Users className="w-4 h-4 text-emerald-700" />,
      rightIcon: <MonitorCheck className="w-4 h-4 text-emerald-700" />,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer inline-flex items-center gap-1.5 ${
              exploded
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white border-slate-300 text-[#0f1b4d]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            {exploded ? 'Бөлшектелген (Exploded)' : 'Қабаттарды ашу (Exploded)'}
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-bold">
          {(
            [
              ['normal', 'Қалыпты', 'bg-emerald-600'],
              ['warning', 'Шектік', 'bg-amber-500'],
              ['fault', 'Ақау', 'bg-rose-600'],
            ] as const
          ).map(([id, lbl, dot]) => (
            <button
              key={id}
              type="button"
              onClick={() => setLightMode(id)}
              className={`px-2.5 py-1 rounded-lg border cursor-pointer inline-flex items-center gap-1.5 ${
                lightMode === id
                  ? 'bg-[#0f1b4d] text-white border-[#0f1b4d]'
                  : 'bg-white border-slate-200 text-[#0f1b4d]'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${dot}`} />
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* Solid white-background interactive 3-layer stack */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
        {layers.map((layer, lIdx) => (
          <div key={layer.title} className="space-y-2">
            <div
              className="rounded-2xl border-2 p-3.5 transition-all"
              style={{
                backgroundColor: layer.bg,
                borderColor: layer.border,
                marginTop: exploded && lIdx > 0 ? 12 : 0,
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="text-xs font-extrabold text-[#0f1b4d]">{layer.title}</span>
                <span
                  className="text-[10px] font-extrabold text-white px-2 py-0.5 rounded-md"
                  style={{ backgroundColor: flowColor }}
                >
                  {lightMode === 'normal'
                    ? 'Жасыл ағын'
                    : lightMode === 'warning'
                      ? 'Сары ескерту'
                      : 'Қызыл ақау'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  { hs: layer.leftHs, icon: layer.leftIcon },
                  { hs: layer.rightHs, icon: layer.rightIcon },
                ].map(({ hs, icon }) => {
                  const sel = activeHotspot.id === hs.id;
                  return (
                    <button
                      key={hs.id}
                      type="button"
                      onClick={() => onSelectHotspot(hs)}
                      className={`text-left rounded-xl border-2 p-3 bg-white cursor-pointer transition-colors ${
                        sel ? 'border-[#c99142] shadow-sm' : 'border-slate-200 hover:border-blue-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0f1b4d]">
                          {icon}
                          {hs.title}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 font-semibold">
                        {hs.badge} · {hs.status}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
            {lIdx < layers.length - 1 && (
              <div className="flex justify-center">
                <div
                  className="w-1.5 rounded-full transition-all"
                  style={{
                    height: exploded ? 20 : 10,
                    backgroundColor: flowColor,
                  }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
