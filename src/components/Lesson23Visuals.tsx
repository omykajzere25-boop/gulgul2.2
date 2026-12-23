import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  CheckCircle2,
  KeyRound,
  Layers,
  Lock,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  XCircle,
} from 'lucide-react';
import type { HotspotSpec } from '../data/lesson11Content';
import { LESSON23_HOTSPOTS } from '../data/lesson23Content';
import type { WorkAnswerItem } from '../types/curriculum';

const DIGITAL_KZ_DIRECTIONS = [
  {
    id: 0,
    title: '1. Экономика салаларын цифрландыру',
    color: '#2563eb',
    pillar: 'Қолданыстағы экономиканы цифрландыру',
    law: '«Цифрлық Қазақстан» (2017 ж.)',
    desc: 'Еңбек өнімділігін арттыратын жаңа технологиялар арқылы өндіріс пен дәстүрлі салаларды түрлендіру.',
  },
  {
    id: 1,
    title: '2. Цифрлық мемлекетке көшу',
    color: '#0891b2',
    pillar: 'Қолданыстағы экономиканы цифрландыру',
    law: '«Ақпараттандыру туралы» ҚР Заңы (2015 ж.)',
    desc: 'Халық пен бизнеске электрондық қызмет көрсету (eGov.kz, open.eGov.kz) инфрақұрылымын жетілдіру.',
  },
  {
    id: 2,
    title: '3. Цифрлық Жібек жолы',
    color: '#059669',
    pillar: 'Қолданыстағы экономиканы цифрландыру',
    law: '«Қазақстанның киберқалқаны» (2017 ж.)',
    desc: 'Деректерді беру, сақтау және өңдеуге арналған жоғары жылдамдықты әрі қауіпсіз инфрақұрылымды дамыту.',
  },
  {
    id: 3,
    title: '4. Адам капиталын дамыту',
    color: '#d97706',
    pillar: 'Болашақтың цифрлық индустриясын құру',
    law: '«Ақпараттық Қазақстан-2020» (2013 ж.)',
    desc: 'Білім экономикасына көшу үшін цифрлық сауаттылық пен «креативті қоғам» қалыптастыру.',
  },
  {
    id: 4,
    title: '5. Инновациялық экожүйе құру',
    color: '#7c3aed',
    pillar: 'Болашақтың цифрлық индустриясын құру',
    law: '«Цифрлық Қазақстан» (2017 ж.)',
    desc: 'Бизнес, ғылым және мемлекет арасындағы байланыс арқылы технологиялық кәсіпкерлікті дамыту.',
  },
];

/* ============================================================================
   1. THREE.JS WHITE-STUDIO SOLID 3D «ЦИФРЛЫҚ ҚАЗАҚСТАН» ECOSYSTEM
   ============================================================================ */
function DigitalKazakhstanViewport({ selectedIdx }: { selectedIdx: number }) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const towersRef = useRef<THREE.Mesh[]>([]);
  const selectedRef = useRef(selectedIdx);

  useEffect(() => {
    selectedRef.current = selectedIdx;
    towersRef.current.forEach((mesh, idx) => {
      const mat = mesh.material;
      if (mat instanceof THREE.MeshStandardMaterial) {
        mat.emissive.set(idx === selectedIdx ? DIGITAL_KZ_DIRECTIONS[idx].color : '#000000');
        mat.emissiveIntensity = idx === selectedIdx ? 0.25 : 0;
      }
    });
  }, [selectedIdx]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 350;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#ffffff');

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(0, 4.8, 9.2);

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
    controls.target.set(0, 0.9, 0);
    controls.minDistance = 5;
    controls.maxDistance = 14;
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
      new THREE.PlaneGeometry(24, 24),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.95 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Base foundation plate
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(3.7, 3.9, 0.24, 48),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.55, metalness: 0.1 })
    );
    base.position.y = 0.12;
    base.receiveShadow = true;
    base.castShadow = true;
    scene.add(base);

    // Two solid foundation pillars ("Қолданыстағы экономика" & "Болашақ индустриясы")
    const pillarMat1 = new THREE.MeshStandardMaterial({ color: '#0f1b4d', roughness: 0.35, metalness: 0.2 });
    const pillar1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.36, 1.3), pillarMat1);
    pillar1.position.set(-1.35, 0.42, 0.95);
    pillar1.castShadow = true;
    pillar1.receiveShadow = true;
    scene.add(pillar1);

    const pillarMat2 = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.35, metalness: 0.2 });
    const pillar2 = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.36, 1.3), pillarMat2);
    pillar2.position.set(1.75, 0.42, 0.95);
    pillar2.castShadow = true;
    pillar2.receiveShadow = true;
    scene.add(pillar2);

    // 5 solid direction towers arranged in a crisp arc
    const towerGroup: THREE.Mesh[] = [];
    const heights = [1.85, 2.35, 2.05, 1.75, 2.2];
    const xCoords = [-2.55, -1.28, 0, 1.28, 2.55];
    const zCoords = [-0.45, -0.75, -0.95, -0.75, -0.45];

    DIGITAL_KZ_DIRECTIONS.forEach((dir, idx) => {
      const h = heights[idx];
      const tower = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, h, 0.95),
        new THREE.MeshStandardMaterial({
          color: dir.color,
          roughness: 0.28,
          metalness: 0.12,
          emissive: idx === selectedRef.current ? dir.color : '#000000',
          emissiveIntensity: idx === selectedRef.current ? 0.25 : 0,
        })
      );
      tower.position.set(xCoords[idx], 0.24 + h / 2, zCoords[idx]);
      tower.castShadow = true;
      tower.receiveShadow = true;
      scene.add(tower);
      towerGroup.push(tower);

      // Solid white cap
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(1.04, 0.14, 1.04),
        new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.3 })
      );
      cap.position.set(xCoords[idx], 0.24 + h + 0.07, zCoords[idx]);
      cap.castShadow = true;
      scene.add(cap);
    });
    towersRef.current = towerGroup;

    // Connecting beam bar
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.14, 0.22),
      new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.4, metalness: 0.35 })
    );
    beam.position.set(0, 0.9, -0.65);
    scene.add(beam);

    // Central floating hub sphere
    const hub = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 1),
      new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.22, metalness: 0.35 })
    );
    hub.position.set(0, 2.95, 0.1);
    hub.castShadow = true;
    scene.add(hub);

    let raf = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      hub.rotation.y = t * 0.7;
      hub.position.y = 2.95 + Math.sin(t * 1.8) * 0.08;
      towersRef.current.forEach((mesh, idx) => {
        const baseH = heights[idx];
        const targetY =
          idx === selectedRef.current
            ? 0.24 + baseH / 2 + 0.2 + Math.sin(t * 2.5) * 0.03
            : 0.24 + baseH / 2;
        mesh.position.y += (targetY - mesh.position.y) * 0.1;
      });
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 350;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(raf);
      controls.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="w-full h-[330px] sm:h-[360px] rounded-2xl border border-slate-200 bg-white overflow-hidden" />;
}

export function DigitalKazakhstan3DScene() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = DIGITAL_KZ_DIRECTIONS[selectedIdx];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
            3D-карта · 2 тірек + 5 стратегиялық бағыт
          </div>
          <h3 className="text-lg font-extrabold text-[#0f1b4d]">
            «Цифрлық Қазақстан» экожүйесінің интерактивті 3D-моделі
          </h3>
        </div>
        <span className="text-[11px] font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg">
          Тышқанмен айналдырыңыз / жақындатыңыз
        </span>
      </div>

      <DigitalKazakhstanViewport selectedIdx={selectedIdx} />

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {DIGITAL_KZ_DIRECTIONS.map((dir, idx) => (
          <button
            key={dir.id}
            type="button"
            onClick={() => setSelectedIdx(idx)}
            className={`text-left px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
              selectedIdx === idx
                ? 'bg-[#0f1b4d] text-white border-[#0f1b4d]'
                : 'bg-white text-[#0f1b4d] border-slate-200 hover:bg-slate-50'
            }`}
          >
            {dir.title}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-block w-3 h-3 rounded-sm shrink-0"
            style={{ backgroundColor: current.color }}
          />
          <span className="text-sm font-extrabold text-[#0f1b4d]">{current.title}</span>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-700">
            Тірек: {current.pillar}
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{current.desc}</p>
        <div className="text-xs font-bold text-blue-700">Құқықтық негіз: {current.law}</div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. INTERACTIVE 2D TIMELINE & EDS AUTH FLOW
   ============================================================================ */
const EGOV_STAGES = [
  {
    step: '01',
    name: 'Ақпараттық кезең',
    years: '...–2006 жж.',
    color: '#64748b',
    detail: 'Мемлекеттік органдар сайттарында статистикалық ақпарат, қызмет ережелері мен қажетті құжаттар тізімі жарияланды.',
    tag: 'Статикалық анықтама',
  },
  {
    step: '02',
    name: 'Интербелсенді кезең',
    years: '2007–2009 жж.',
    color: '#2563eb',
    detail: 'Электрондық қызметтер, өтініш тапсыру, сұраныс мәртебесін бақылау және электрондық лицензиялау іске қосылды.',
    tag: 'Электрондық өтініш',
  },
  {
    step: '03',
    name: 'Транзакциялық кезең',
    years: '2010–2011 жж.',
    color: '#0891b2',
    detail: 'Салық, коммуналдық қызмет пен айыппұлдарды онлайн төлеу және мемлекеттік сатып алу жүйесі пайда болды.',
    tag: 'Онлайн төлемдер',
  },
  {
    step: '04',
    name: 'Интеграциялық кезең',
    years: '2011 ж. бастап',
    color: '#059669',
    detail: 'Оңтайландырылған кешенді мемлекеттік қызметтер басымдыққа ие болып, электрондық формат қағаз нұсқадан озды.',
    tag: 'Кешенді қызмет',
  },
];

export function EGovTimelineAndAuth2D() {
  const [tab, setTab] = useState<'timeline' | 'auth'>('timeline');
  const [stageIdx, setStageIdx] = useState(0);
  const [authBranch, setAuthBranch] = useState<'eds' | 'sms' | 'qr'>('eds');

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('timeline')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
            tab === 'timeline'
              ? 'bg-[#0f1b4d] text-white border-[#0f1b4d]'
              : 'bg-white text-[#0f1b4d] border-slate-200 hover:bg-slate-50'
          }`}
        >
          eGov.kz дамуының 4 эволюциялық сатысы
        </button>
        <button
          type="button"
          onClick={() => setTab('auth')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
            tab === 'auth'
              ? 'bg-blue-600 text-white border-blue-600'
              : 'bg-white text-[#0f1b4d] border-slate-200 hover:bg-slate-50'
          }`}
        >
          ЭЦҚ және eGov.kz авторизация ағыны
        </button>
      </div>

      {tab === 'timeline' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            {EGOV_STAGES.map((st, idx) => (
              <button
                key={st.step}
                type="button"
                onClick={() => setStageIdx(idx)}
                className={`text-left p-3.5 rounded-xl border-2 transition-colors cursor-pointer bg-white ${
                  stageIdx === idx
                    ? 'border-[#0f1b4d] bg-slate-50'
                    : 'border-slate-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className="text-xs font-extrabold text-white px-2 py-0.5 rounded-md"
                    style={{ backgroundColor: st.color }}
                  >
                    {st.step}
                  </span>
                  <span className="text-[11px] font-bold text-slate-500">{st.years}</span>
                </div>
                <div className="text-sm font-extrabold text-[#0f1b4d]">{st.name}</div>
                <div className="text-[11px] font-semibold text-blue-700 mt-1">{st.tag}</div>
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1">
            <div className="text-sm font-extrabold text-[#0f1b4d]">
              {EGOV_STAGES[stageIdx].name} ({EGOV_STAGES[stageIdx].years})
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {EGOV_STAGES[stageIdx].detail}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setAuthBranch('eds')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                authBranch === 'eds'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              ЭЦҚ (ҰКО · NCALayer)
            </button>
            <button
              type="button"
              onClick={() => setAuthBranch('sms')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                authBranch === 'sms'
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Бірреттік SMS-код (МАБ)
            </button>
            <button
              type="button"
              onClick={() => setAuthBranch('qr')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                authBranch === 'qr'
                  ? 'bg-violet-600 text-white border-violet-600'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              Digital-ID / QR-код
            </button>
          </div>

          <div className="w-full overflow-x-auto bg-white rounded-xl border border-slate-200 p-4">
            <svg viewBox="0 0 680 180" className="w-full min-w-[540px] h-auto" role="img" aria-label="ЭЦҚ және eGov.kz авторизация блок-схемасы">
              <defs>
                <marker id="egovArrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#0f1b4d" />
                </marker>
              </defs>
              {/* User Device */}
              <rect x="20" y="60" width="130" height="60" rx="12" fill="#f8fafc" stroke="#0f1b4d" strokeWidth="2" />
              <text x="85" y="86" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f1b4d">Пайдаланушы</text>
              <text x="85" y="104" textAnchor="middle" fontSize="10" fill="#475569">ДК / Смартфон</text>

              <line x1="150" y1="90" x2="215" y2="90" stroke="#0f1b4d" strokeWidth="2" markerEnd="url(#egovArrow)" />

              {/* eGov Server */}
              <rect x="220" y="55" width="140" height="70" rx="12" fill="#eff6ff" stroke="#2563eb" strokeWidth="2" />
              <text x="290" y="84" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1d4ed8">eGov.kz</text>
              <text x="290" y="102" textAnchor="middle" fontSize="10" fill="#334155">Авторизация сервері</text>

              {/* Branch arrows */}
              <line x1="360" y1="70" x2="438" y2="38" stroke={authBranch === 'eds' ? '#059669' : '#cbd5e1'} strokeWidth={authBranch === 'eds' ? 3 : 1.5} markerEnd="url(#egovArrow)" />
              <line x1="360" y1="90" x2="438" y2="90" stroke={authBranch === 'sms' ? '#d97706' : '#cbd5e1'} strokeWidth={authBranch === 'sms' ? 3 : 1.5} markerEnd="url(#egovArrow)" />
              <line x1="360" y1="110" x2="438" y2="142" stroke={authBranch === 'qr' ? '#7c3aed' : '#cbd5e1'} strokeWidth={authBranch === 'qr' ? 3 : 1.5} markerEnd="url(#egovArrow)" />

              {/* EDS */}
              <rect x="445" y="12" width="215" height="46" rx="10" fill={authBranch === 'eds' ? '#ecfdf5' : '#f8fafc'} stroke={authBranch === 'eds' ? '#059669' : '#cbd5e1'} strokeWidth={authBranch === 'eds' ? 2.5 : 1.5} />
              <text x="552" y="32" textAnchor="middle" fontSize="11" fontWeight="800" fill="#065f46">ҰКО (pki.gov.kz) · NCALayer</text>
              <text x="552" y="48" textAnchor="middle" fontSize="10" fill="#475569">Ашық/жабық кілт · Хэш-тексеру</text>

              {/* SMS */}
              <rect x="445" y="67" width="215" height="46" rx="10" fill={authBranch === 'sms' ? '#fffbeb' : '#f8fafc'} stroke={authBranch === 'sms' ? '#d97706' : '#cbd5e1'} strokeWidth={authBranch === 'sms' ? 2.5 : 1.5} />
              <text x="552" y="87" textAnchor="middle" fontSize="11" fontWeight="800" fill="#92400e">МАБ SMS-шлюзі</text>
              <text x="552" y="103" textAnchor="middle" fontSize="10" fill="#475569">ЖСН + телефон → 30 қызмет</text>

              {/* QR */}
              <rect x="445" y="122" width="215" height="46" rx="10" fill={authBranch === 'qr' ? '#f5f3ff' : '#f8fafc'} stroke={authBranch === 'qr' ? '#7c3aed' : '#cbd5e1'} strokeWidth={authBranch === 'qr' ? 2.5 : 1.5} />
              <text x="552" y="142" textAnchor="middle" fontSize="11" fontWeight="800" fill="#5b21b6">eGov mobile · Digital-ID / QR</text>
              <text x="552" y="158" textAnchor="middle" fontSize="10" fill="#475569">Биометрия + жылдам кіру</text>
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   3. PRACTICAL TASK CHECKLIST (2.1)
   ============================================================================ */
interface ChecklistSavePayload {
  workKey: string;
  title: string;
  summaryAnswer: string;
  items: WorkAnswerItem[];
  score: number;
  earnedXp: number;
}

const EGOV_CHECK_ITEMS = [
  '1. eGov.kz порталының «Азаматтарға» және «Бизнеске» бөлімдерінің құрылымын зерттедім.',
  '2. Барлық 6 авторизация тәсілін (логин, ЭЦҚ, SIM-ЭЦҚ, SMS-код, Digital-ID, QR-код) кестеге түсірдім.',
  '3. Таңдаған мемлекеттік қызметтің блок-схемасын (басталу, тексеру, шарт, аяқталу) сыздым.',
  '4. «Ашық диалог» премодерация ережесіне сай 1 сұрақ жобасын дайындадым.',
  '5. Скриншоттарда ЖСН, телефон нөмірі және құпия сөздерді жасырып, Тегі_2.3_eGov.pdf файлын сақтадым.',
];

export function EGovMapChecklist23({
  onSave,
}: {
  onSave: (payload: ChecklistSavePayload) => void;
}) {
  const [checked, setChecked] = useState<boolean[]>(() => EGOV_CHECK_ITEMS.map(() => false));
  const [saved, setSaved] = useState(false);

  const count = checked.filter(Boolean).length;
  const score = Math.round((count / EGOV_CHECK_ITEMS.length) * 100);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
            Практикалық тапсырма №1 · egov_proj_23
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d]">
            «eGov.kz функционалдық картасы және ЭЦҚ талдауы» чек-парағы
          </h3>
        </div>
        <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 tabular-nums">
          {count}/{EGOV_CHECK_ITEMS.length} · {score}%
        </span>
      </div>

      <div className="space-y-2">
        {EGOV_CHECK_ITEMS.map((label, idx) => (
          <label
            key={label}
            className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
              checked[idx]
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-slate-50 border-slate-200 text-[#0f1b4d] hover:bg-white'
            }`}
          >
            <input
              type="checkbox"
              checked={checked[idx]}
              onChange={() => {
                setSaved(false);
                setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)));
              }}
              className="mt-0.5 accent-emerald-600 w-4 h-4 shrink-0"
            />
            <span className="text-xs sm:text-sm font-semibold">{label}</span>
          </label>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => {
            const earnedXp = score >= 80 ? 30 : score >= 40 ? 15 : 0;
            onSave({
              workKey: 'egov_proj_23',
              title: '2.3 · eGov.kz функционалдық картасы чек-парағы',
              summaryAnswer: `Орындалды: ${count}/${EGOV_CHECK_ITEMS.length} қадам (${score}%)`,
              items: EGOV_CHECK_ITEMS.map((q, i) => ({
                q,
                a: checked[i] ? 'Орындалды' : 'Орындалмады',
                ok: checked[i],
                xp: checked[i] ? 6 : 0,
              })),
              score,
              earnedXp,
            });
            setSaved(true);
          }}
          className="tk-btn tk-btn-primary text-xs"
        >
          Оқытушыға жіберу (+30 XP)
        </button>
        {saved && (
          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700">
            <CheckCircle2 className="w-4 h-4" /> Сақталды және жіберілді
          </span>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   4. VIRTUAL SIMULATOR (2.2): «eGov-Lab: Мемлекеттік қызмет көрсету тренажері»
   ============================================================================ */
interface SimCompletePayload {
  score: number;
  passed: boolean;
  items: WorkAnswerItem[];
}

export function EGovCryptoLabSim({
  onComplete,
}: {
  onComplete: (payload: SimCompletePayload) => void;
}) {
  const [loginKey, setLoginKey] = useState<'none' | 'AUTH_RSA' | 'RSA'>('none');
  const [certStatus, setCertStatus] = useState<'none' | 'valid' | 'expired'>('none');
  const [signKey, setSignKey] = useState<'none' | 'AUTH_RSA' | 'RSA_GOST'>('none');
  const [smsMethod, setSmsMethod] = useState<'none' | 'otp' | 'email'>('none');
  const [mabFix, setMabFix] = useState<'none' | 'link_eds' | 'ignore'>('none');
  const [result, setResult] = useState<{ score: number; passed: boolean; feedback: string } | null>(null);

  const evaluate = () => {
    let score = 0;
    const checks: WorkAnswerItem[] = [];

    const c1 = loginKey === 'AUTH_RSA';
    if (c1) score += 20;
    checks.push({
      q: '(а) Порталға кіруге арналған ЭЦҚ кілті',
      a: loginKey === 'AUTH_RSA' ? 'AUTH_RSA' : loginKey,
      c: 'AUTH_RSA',
      ok: c1,
      xp: c1 ? 6 : 0,
    });

    const c2 = certStatus === 'valid';
    if (c2) score += 15;
    checks.push({
      q: '(а) Сертификат мерзімін тексеру',
      a: certStatus === 'valid' ? '1 жыл ішінде жарамды' : certStatus,
      c: '1 жыл ішінде жарамды',
      ok: c2,
      xp: c2 ? 5 : 0,
    });

    const c3 = signKey === 'RSA_GOST';
    if (c3) score += 20;
    checks.push({
      q: '(а) Құжатқа қол қоюға арналған кілт',
      a: signKey === 'RSA_GOST' ? 'RSA / GOST' : signKey,
      c: 'RSA / GOST',
      ok: c3,
      xp: c3 ? 6 : 0,
    });

    const c4 = smsMethod === 'otp';
    if (c4) score += 25;
    checks.push({
      q: '(ә) ЭЦҚ-сыз техпаспорт көшірмесіне өтініш',
      a: smsMethod === 'otp' ? 'ЖСН + телефон + бірреттік SMS-код' : smsMethod,
      c: 'ЖСН + телефон + бірреттік SMS-код',
      ok: c4,
      xp: c4 ? 7 : 0,
    });

    const c5 = mabFix === 'link_eds';
    if (c5) score += 20;
    checks.push({
      q: '(б) «Телефон МАБ-да табылмады» шешімі',
      a: mabFix === 'link_eds' ? 'Алдымен ЭЦҚ арқылы нөмірді МАБ-қа тіркеу' : mabFix,
      c: 'Алдымен ЭЦҚ арқылы нөмірді МАБ-қа тіркеу',
      ok: c5,
      xp: c5 ? 6 : 0,
    });

    const passed = score >= 75;
    const feedback = passed
      ? `Керемет! Барлық криптографиялық және eGov.kz қадамдары дұрыс орындалды (${score}/100).`
      : `Қазіргі нәтиже: ${score}/100. Өту үшін кемінде 75 балл қажет. Кілт типтерін (AUTH_RSA vs RSA/GOST) және МАБ байланысын тексеріңіз.`;

    setResult({ score, passed, feedback });
    onComplete({ score, passed, items: checks });
  };

  const reset = () => {
    setLoginKey('none');
    setCertStatus('none');
    setSignKey('none');
    setSmsMethod('none');
    setMabFix('none');
    setResult(null);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0" />
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
              Симулятор · m2_sim_23
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d]">
              eGov-Lab: Мемлекеттік қызмет көрсету және ЭЦҚ крипто-шлюзі
            </h3>
          </div>
        </div>
        <button type="button" onClick={reset} className="tk-btn text-xs">
          <RotateCcw className="w-3.5 h-3.5" /> Тазалау
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Task A */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#0f1b4d]">
            <KeyRound className="w-4 h-4 text-emerald-600" />
            (а) ЭЦҚ арқылы жылжымайтын мүлік анықтамасы
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-bold text-slate-700">1. Аутентификация (кіру) кілті:</div>
            <div className="flex flex-wrap gap-2">
              {([
                ['AUTH_RSA', 'AUTH_RSA'],
                ['RSA', 'RSA (тек қол қою)'],
              ] as const).map(([val, lbl]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setLoginKey(val)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    loginKey === val
                      ? 'bg-[#0f1b4d] text-white border-[#0f1b4d]'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-bold text-slate-700">2. Сертификат мерзімін тексеру:</div>
            <div className="flex flex-wrap gap-2">
              {([
                ['valid', '1 жыл ішінде жарамды'],
                ['expired', 'Мерзімі өткен'],
              ] as const).map(([val, lbl]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setCertStatus(val)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    certStatus === val
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-bold text-slate-700">3. Құжатқа қол қою кілті:</div>
            <div className="flex flex-wrap gap-2">
              {([
                ['AUTH_RSA', 'AUTH_RSA'],
                ['RSA_GOST', 'RSA / GOST'],
              ] as const).map(([val, lbl]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setSignKey(val)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    signKey === val
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tasks B & C */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#0f1b4d]">
              <Smartphone className="w-4 h-4 text-amber-600" />
              (ә) ЭЦҚ-сыз техпаспорт көшірмесін алу
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSmsMethod('otp')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  smsMethod === 'otp'
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                ЖСН + телефон + бірреттік SMS-код
              </button>
              <button
                type="button"
                onClick={() => setSmsMethod('email')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  smsMethod === 'email'
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                Тек электрондық пошта арқылы
              </button>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-200">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#0f1b4d]">
              <Lock className="w-4 h-4 text-rose-600" />
              (б) Ескерту: «Телефон нөмірі МАБ-да табылмады»
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setMabFix('link_eds')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  mabFix === 'link_eds'
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                ЭЦҚ арқылы нөмірді МАБ-қа байланыстыру
              </button>
              <button
                type="button"
                onClick={() => setMabFix('ignore')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  mabFix === 'ignore'
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                Қайталап SMS сұрай беру
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={evaluate} className="tk-btn tk-btn-primary text-xs">
          Симуляторды тексеру (100 балл)
        </button>
        {result && (
          <div
            className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold border ${
              result.passed
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-rose-50 border-rose-300 text-rose-900'
            }`}
          >
            {result.passed ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{result.feedback}</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   5. DIAGNOSTICS INSPECTOR (5.1): «eGov.kz көпдеңгейлі архитектурасы»
   ============================================================================ */
export function EGovArchInspector3D({
  activeId,
  onSelect,
}: {
  activeId: string;
  onSelect: (hs: HotspotSpec) => void;
}) {
  const [exploded, setExploded] = useState(true);
  const [faultId, setFaultId] = useState<string | null>(null);

  const layers = [
    { hs: LESSON23_HOTSPOTS[0], fill: '#eff6ff', stroke: '#2563eb', badge: 'Front-end' },
    { hs: LESSON23_HOTSPOTS[1], fill: '#ecfdf5', stroke: '#059669', badge: 'ҰКО / МАБ' },
    { hs: LESSON23_HOTSPOTS[2], fill: '#fffbeb', stroke: '#d97706', badge: 'Шлюз' },
    { hs: LESSON23_HOTSPOTS[3], fill: '#f5f3ff', stroke: '#7c3aed', badge: 'Back-end' },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-blue-700">
          <Layers className="w-4 h-4" />
          eGov.kz · Exploded View архитектура инспекторы
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setExploded((prev) => !prev)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 bg-white text-[#0f1b4d] hover:bg-slate-50 cursor-pointer"
          >
            {exploded ? 'Қабаттарды біріктіру' : 'Қабаттарды ажырату (Exploded View)'}
          </button>
          <button
            type="button"
            onClick={() => setFaultId((prev) => (prev ? null : 'egov_auth'))}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
              faultId
                ? 'bg-rose-600 text-white border-rose-600'
                : 'bg-white text-rose-700 border-rose-200 hover:bg-rose-50'
            }`}
          >
            {faultId ? 'Ақауды өшіру' : 'Ақау имитациясы (ҰКО)'}
          </button>
        </div>
      </div>

      <div className={`flex flex-col ${exploded ? 'gap-4' : 'gap-1'} transition-all duration-300`}>
        {layers.map(({ hs, fill, stroke, badge }, idx) => {
          const isActive = activeId === hs.id;
          const isFault = faultId === hs.id;
          return (
            <div key={hs.id} className="relative">
              <button
                type="button"
                onClick={() => onSelect(hs)}
                className="w-full text-left rounded-xl p-4 border-2 transition-all cursor-pointer"
                style={{
                  backgroundColor: isFault ? '#fef2f2' : fill,
                  borderColor: isFault ? '#dc2626' : isActive ? '#0f1b4d' : stroke,
                  transform: isActive ? 'translateX(6px)' : 'none',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-extrabold text-[#0f1b4d]">{hs.title}</div>
                  <span
                    className="text-[11px] font-extrabold px-2 py-0.5 rounded-md text-white"
                    style={{ backgroundColor: isFault ? '#dc2626' : stroke }}
                  >
                    {isFault ? 'АҚАУ · Қызыл индикатор' : badge}
                  </span>
                </div>
                <p className="text-xs text-slate-700 mt-1 leading-relaxed">{hs.desc}</p>
              </button>
              {exploded && idx < layers.length - 1 && (
                <div className="flex justify-center py-0.5">
                  <div
                    className="w-1 h-3 rounded-full"
                    style={{ backgroundColor: faultId && idx >= 1 ? '#dc2626' : '#10b981' }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
