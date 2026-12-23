import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  CheckCircle2,
  Code2,
  FileText,
  HardDrive,
  Lock,
  RotateCcw,
  ShieldCheck,
  Unlock,
  XCircle,
} from 'lucide-react';
import type { HotspotSpec } from '../data/lesson11Content';
import { LESSON72_HOTSPOTS } from '../data/lesson72Content';
import type { WorkAnswerItem } from '../types/curriculum';

type StreamMode = 'r' | 'w' | 'a' | 'closed';

/* ============================================================================
   1. THREE.JS WHITE-STUDIO SOLID 3D FILE STREAM & BUFFER GATE
   ============================================================================ */
function FileStreamViewport({ mode }: { mode: StreamMode }) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<StreamMode>(mode);
  const gateMeshRef = useRef<THREE.Mesh | null>(null);
  const cubesRef = useRef<THREE.Mesh[]>([]);

  useEffect(() => {
    modeRef.current = mode;
    const colorMap: Record<StreamMode, string> = {
      r: '#2563eb',
      w: '#dc2626',
      a: '#059669',
      closed: '#475569',
    };
    cubesRef.current.forEach((c) => {
      if (c.material instanceof THREE.MeshStandardMaterial) {
        c.material.color.set(colorMap[mode]);
      }
      c.visible = mode !== 'closed';
    });
  }, [mode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 350;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#ffffff');

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 50);
    camera.position.set(0.2, 2.75, 6.9);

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
    controls.target.set(0, 0.95, 0);

    scene.add(new THREE.AmbientLight('#ffffff', 0.96));
    const keyLight = new THREE.DirectionalLight('#ffffff', 1.35);
    keyLight.position.set(4, 7.5, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#dbeafe', 0.7);
    fillLight.position.set(-4, 2.5, -3);
    scene.add(fillLight);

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

    // Left solid block: Python Code Editor (RAM)
    const ramBlock = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 1.55, 1.55),
      new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4, metalness: 0.25 })
    );
    ramBlock.position.set(-2.6, 0.78, 0);
    ramBlock.castShadow = true;
    ramBlock.receiveShadow = true;
    scene.add(ramBlock);

    const ramScreen = new THREE.Mesh(
      new THREE.BoxGeometry(1.38, 0.92, 0.08),
      new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.25 })
    );
    ramScreen.position.set(-2.6, 0.9, 0.79);
    scene.add(ramScreen);

    // Right solid block: Hard Disk (HDD/SSD)
    const diskBlock = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 1.55, 1.55),
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.42, metalness: 0.35 })
    );
    diskBlock.position.set(2.6, 0.78, 0);
    diskBlock.castShadow = true;
    diskBlock.receiveShadow = true;
    scene.add(diskBlock);

    const diskPlatter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 0.14, 28),
      new THREE.MeshStandardMaterial({ color: '#0ea5e9', roughness: 0.28, metalness: 0.55 })
    );
    diskPlatter.rotation.x = Math.PI / 2;
    diskPlatter.position.set(2.6, 0.9, 0.79);
    scene.add(diskPlatter);

    // Center channel rail (open() pipe)
    const railBottom = new THREE.Mesh(
      new THREE.BoxGeometry(3.45, 0.16, 0.92),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5 })
    );
    railBottom.position.set(0, 0.42, 0);
    railBottom.receiveShadow = true;
    scene.add(railBottom);

    // Solid gate door representing close() / open()
    const gate = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 1.25, 1.05),
      new THREE.MeshStandardMaterial({ color: '#10b981', roughness: 0.32, metalness: 0.2 })
    );
    gate.position.set(0, 1.85, 0);
    gate.castShadow = true;
    scene.add(gate);
    gateMeshRef.current = gate;

    // Animated solid data packet cubes
    const cubes: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const cube = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.32, 0.32),
        new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.28, metalness: 0.15 })
      );
      cube.position.set(-1.3 + i * 0.85, 0.72, 0);
      cube.castShadow = true;
      scene.add(cube);
      cubes.push(cube);
    }
    cubesRef.current = cubes;

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 350;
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
      const m = modeRef.current;

      // Animate gate height (open = raised up, closed = down sealing channel)
      const targetGateY = m === 'closed' ? 1.08 : 2.02;
      if (gateMeshRef.current) {
        gateMeshRef.current.position.y += (targetGateY - gateMeshRef.current.position.y) * 0.12;
        if (gateMeshRef.current.material instanceof THREE.MeshStandardMaterial) {
          gateMeshRef.current.material.color.set(
            m === 'closed' ? '#dc2626' : m === 'w' ? '#d97706' : '#10b981'
          );
        }
      }

      // Move solid data cubes left ("r": Disk -> RAM) or right ("w"/"a": RAM -> Disk)
      if (m !== 'closed') {
        const dir = m === 'r' ? -1 : 1;
        cubes.forEach((cube) => {
          cube.position.x += dir * dt * 1.45;
          if (cube.position.x < -1.55) cube.position.x = 1.55;
          if (cube.position.x > 1.55) cube.position.x = -1.55;
        });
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
      className="w-full h-[330px] sm:h-[360px] rounded-2xl border border-slate-200 overflow-hidden bg-white"
    />
  );
}

export function FileStream3DScene() {
  const [mode, setMode] = useState<StreamMode>('r');

  const descMap: Record<StreamMode, { title: string; text: string }> = {
    r: {
      title: 'Режим "r" (Оқу)',
      text: 'Деректер қатқыл дискіден Python кодына қарай ағады. Файлды өзгертуге болмайды.',
    },
    w: {
      title: 'Режим "w" (Жаңадан жазу)',
      text: 'Ескі деректер жойылады! Python кодынан жаңа буфер дискіге жазылады.',
    },
    a: {
      title: 'Режим "a" (Соңына қосу)',
      text: 'Ескі мазмұн сақталады, жаңа жолдар файлдың соңына жалғанады.',
    },
    closed: {
      title: 'close() — Шлюз жабық',
      text: 'Буфер деректері дискіге бекітілді, файл босатылды (file.closed == True).',
    },
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
            3D-сахна · Файлдық ағын және буферлік шлюз
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d]">
            Python (RAM) ↔ open() арнасы ↔ Қатқыл диск (HDD/SSD)
          </h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {([
            ['r', 'open("r")'],
            ['w', 'open("w")'],
            ['a', 'open("a")'],
            ['closed', 'close()'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                mode === key
                  ? key === 'closed'
                    ? 'bg-rose-600 text-white border-rose-600'
                    : key === 'w'
                      ? 'bg-amber-600 text-white border-amber-600'
                      : key === 'a'
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <FileStreamViewport mode={mode} />

      <div className="rounded-xl border border-slate-200 bg-white p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div>
          <strong className="text-[#0f1b4d]">{descMap[mode].title}:</strong>{' '}
          <span className="text-slate-600">{descMap[mode].text}</span>
        </div>
        <span className="inline-flex items-center gap-1 font-mono font-bold text-[#0f1b4d] px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50">
          {mode === 'closed' ? <Lock className="w-3.5 h-3.5 text-rose-600" /> : <Unlock className="w-3.5 h-3.5 text-emerald-600" />}
          closed={mode === 'closed' ? 'True' : 'False'}
        </span>
      </div>
    </div>
  );
}

/* ============================================================================
   2. 2D INTERACTIVE MODES TRAFFIC LIGHT & read() vs readline() CURSOR
   ============================================================================ */
export function ModesAndCursor2D() {
  const [selectedMode, setSelectedMode] = useState<'r' | 'w' | 'a' | 'r+'>('r');
  const [fileLines, setFileLines] = useState<string[]>([
    '1-жол: Алма',
    '2-жол: Алмұрт',
    '3-жол: Өрік',
    '4-жол: Шие',
  ]);
  const [cursorLine, setCursorLine] = useState(0);
  const [readOutput, setReadOutput] = useState('Оқу әдісін басыңыз...');

  const applyWrite = () => {
    if (selectedMode === 'r') return;
    if (selectedMode === 'w') {
      setFileLines(['Жаңа жазба: 100']);
      setCursorLine(0);
    } else if (selectedMode === 'a') {
      setFileLines((prev) => [...prev, `${prev.length + 1}-жол: Қосылған дерек`]);
    } else {
      setFileLines((prev) => ['Өзгертілген 1-жол', ...prev.slice(1)]);
    }
  };

  const resetFile = () => {
    setFileLines(['1-жол: Алма', '2-жол: Алмұрт', '3-жол: Өрік', '4-жол: Шие']);
    setCursorLine(0);
    setReadOutput('Файл қалпына келтірілді.');
  };

  const doReadAll = () => {
    setCursorLine(fileLines.length);
    setReadOutput(fileLines.join(' | '));
  };

  const doReadline = () => {
    if (cursorLine >= fileLines.length) {
      setReadOutput('"" (бос жол — курсор файл соңында!)');
      return;
    }
    setReadOutput(fileLines[cursorLine]);
    setCursorLine((c) => c + 1);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-5">
      {/* Mode traffic light */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
              2D интерактивті схема · Кіру режимдері
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d]">
              Кіру режимдерінің бағдаршамы (r, w, a, r+)
            </h3>
          </div>
          <button
            type="button"
            onClick={resetFile}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Қалпына келтіру
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {([
            ['r', '"r" — тек оқу'],
            ['w', '"w" — қайта жазу'],
            ['a', '"a" — соңына қосу'],
            ['r+', '"r+" — оқу+жазу'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedMode(key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                selectedMode === key
                  ? key === 'w'
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white border-slate-200 text-[#0f1b4d]'
              }`}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            disabled={selectedMode === 'r'}
            onClick={applyWrite}
            className="px-3.5 py-1.5 rounded-xl text-xs font-extrabold bg-emerald-600 text-white disabled:opacity-40 cursor-pointer"
          >
            write() орындау
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-1.5">
            <div className="text-xs font-extrabold text-[#0f1b4d]">demo.txt мазмұны:</div>
            {fileLines.map((line, idx) => (
              <div
                key={idx}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono border ${
                  idx === cursorLine
                    ? 'border-blue-500 bg-blue-50 text-blue-900 font-bold'
                    : 'border-slate-100 bg-slate-50 text-slate-700'
                }`}
              >
                {idx === cursorLine ? '▶ ' : ''}{line}
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3">
            <div className="text-xs font-extrabold text-[#0f1b4d]">
              read() vs readline() оқу курсоры:
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={doReadline}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-600 text-white cursor-pointer"
              >
                readline() (1 жол)
              </button>
              <button
                type="button"
                onClick={doReadAll}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-violet-600 text-white cursor-pointer"
              >
                read() (түгел)
              </button>
              <button
                type="button"
                onClick={() => {
                  setCursorLine(0);
                  setReadOutput('Курсор басына қайтарылды.');
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-200 bg-white cursor-pointer"
              >
                Курсорды басына
              </button>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs font-mono text-[#0f1b4d]">
              Нәтиже: {readOutput}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   3. PRACTICAL TASK 1 CHECKLIST (LESSON 7.2)
   ============================================================================ */
export function StaffFilterChecklist72({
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
  const [codeNote, setCodeNote] = useState('');
  const [saved, setSaved] = useState(false);

  const reqs = [
    { id: 'staff_in', label: 'staff.txt файлында кемінде 6 жол дерек бар (Тегі Жасы Лауазымы)' },
    { id: 'open_modes', label: 'fin = open("staff.txt", "r") және fout = open("young_staff.txt", "w") дұрыс ашылды' },
    { id: 'filter_int', label: 'Жасы int() арқылы санға айналдырылып, жасы < 40 шартпен сүзілді' },
    { id: 'write_fmt', label: 'Нәтиже young_staff.txt файлына write() және format() арқылы жазылды' },
    { id: 'closed_true', label: 'Екі файл да close() арқылы жабылып, fin.closed == True тексерілді' },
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
    if (codeNote.trim()) {
      items.push({ q: 'Python файлы / ескертпе', a: codeNote.trim(), ok: true });
    }
    onSave({
      workKey: 'pyfile_proj_72',
      title: '7.2 · Қызметкерлер дерекқорын сүзу (.py чек-парағы)',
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
            Практикум 2.1 · Өзін-өзі тексеру чек-парағы
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d]">
            staff.txt → young_staff.txt Python скрипті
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
          Тапсырылатын файл атауы немесе қысқаша код үзіндісі:
        </label>
        <input
          type="text"
          value={codeNote}
          onChange={(e) => {
            setSaved(false);
            setCodeNote(e.target.value);
          }}
          placeholder="Мысалы: staff_filter.py, young_staff.txt"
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
          {saved ? 'Сақталды ✓' : 'Чек-парақты сақтау'}
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
   4. VIRTUAL LAB SIMULATOR: «PyFile Debugger»
   ============================================================================ */
export function PyFileDebuggerSim({
  onComplete,
}: {
  onComplete: (result: { score: number; passed: boolean; items: WorkAnswerItem[] }) => void;
}) {
  const [inMode, setInMode] = useState<'r' | 'w' | 'a'>('w');
  const [logMode, setLogMode] = useState<'r' | 'w' | 'a'>('w');
  const [useIntCast, setUseIntCast] = useState(false);
  const [useFormatWrite, setUseFormatWrite] = useState(false);
  const [closedAll, setClosedAll] = useState(false);
  const [result, setResult] = useState<{ score: number; passed: boolean } | null>(null);

  const numbersContent = inMode === 'w' ? 'БОС (ескі сандар жойылды!)' : '12, 5, 8, 21, 4';
  const resultContent = useIntCast
    ? useFormatWrite
      ? 'Min: 4, Max: 21'
      : '4 21'
    : 'TypeError: "12" < 21';

  const evaluate = () => {
    const step1Ok = inMode === 'r' && logMode === 'a';
    const step2Ok = useIntCast;
    const step3Ok = useFormatWrite;
    const step4Ok = closedAll;

    const score =
      (step1Ok ? 30 : 0) +
      (step2Ok ? 30 : 0) +
      (step3Ok ? 20 : 0) +
      (step4Ok ? 20 : 0);
    const passed = score >= 75;

    const items: WorkAnswerItem[] = [
      {
        q: '1. Кіру режимдері (numbers.txt / log.txt)',
        a: `numbers.txt: "${inMode}" · log.txt: "${logMode}"`,
        c: 'numbers.txt: "r" · log.txt: "a"',
        ok: step1Ok,
        xp: step1Ok ? 30 : 0,
      },
      {
        q: '2. Оқылған жолды int() арқылы санға айналдыру',
        a: useIntCast ? 'int() қолданылды' : 'Жол күйінде қалды',
        c: 'int() түрлендіруі міндетті',
        ok: step2Ok,
        xp: step2Ok ? 30 : 0,
      },
      {
        q: '3. write() + format() арқылы жазу',
        a: useFormatWrite ? 'format() үлгісі қолданылды' : 'Қолданылмады',
        c: 'write("{:d}...".format(...))',
        ok: step3Ok,
        xp: step3Ok ? 20 : 0,
      },
      {
        q: '4. Барлық файлдарды close() арқылы жабу',
        a: closedAll ? 'closed == True' : 'closed == False',
        c: 'fin.close(), fout.close()',
        ok: step4Ok,
        xp: step4Ok ? 20 : 0,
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
            PyFile Debugger · Виртуалды симулятор (өту шегі: 75/100)
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d]">
            numbers.txt → result.txt және log.txt ағындарын баптаңыз
          </h3>
        </div>
        {result && (
          <span
            className={`px-3 py-1 rounded-xl text-xs font-extrabold ${
              result.passed ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
            }`}
          >
            {result.score}/100 · {result.passed ? 'Өтті ✓' : 'Қайталау қажет'}
          </span>
        )}
      </div>

      {/* Live file preview panels */}
      <div className="grid sm:grid-cols-3 gap-2.5 text-xs font-mono">
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="font-bold text-[#0f1b4d] flex items-center gap-1 mb-1">
            <FileText className="w-3.5 h-3.5 text-blue-600" /> numbers.txt ({inMode})
          </div>
          <div className={inMode === 'w' ? 'text-rose-600 font-bold' : 'text-slate-700'}>
            {numbersContent}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="font-bold text-[#0f1b4d] flex items-center gap-1 mb-1">
            <Code2 className="w-3.5 h-3.5 text-emerald-600" /> result.txt
          </div>
          <div className={!useIntCast ? 'text-rose-600 font-bold' : 'text-emerald-700 font-bold'}>
            {resultContent}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <div className="font-bold text-[#0f1b4d] flex items-center gap-1 mb-1">
            <HardDrive className="w-3.5 h-3.5 text-amber-600" /> closed күйі
          </div>
          <div className={closedAll ? 'text-emerald-700 font-bold' : 'text-rose-600 font-bold'}>
            {closedAll ? 'True (Сақталды)' : 'False (Ашық!)'}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="text-xs font-extrabold text-[#0f1b4d]">
            1. numbers.txt оқу режимі (+30 балл бөлігі)
          </div>
          <div className="flex flex-wrap gap-2">
            {(['r', 'w', 'a'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setInMode(m)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold border cursor-pointer ${
                  inMode === m
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                "{m}"
              </button>
            ))}
          </div>
          <div className="text-xs font-extrabold text-[#0f1b4d] pt-1">
            log.txt соңына уақыт қосу режимі:
          </div>
          <div className="flex flex-wrap gap-2">
            {(['r', 'w', 'a'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setLogMode(m)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold border cursor-pointer ${
                  logMode === m
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                "{m}"
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="text-xs font-extrabold text-[#0f1b4d]">
            2–4. Өңдеу, жазу және жабу (+70 балл)
          </div>
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={useIntCast}
              onChange={(e) => setUseIntCast(e.target.checked)}
              className="accent-blue-600"
            />
            Жолдарды int() функциясымен санға айналдыру (+30 балл)
          </label>
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={useFormatWrite}
              onChange={(e) => setUseFormatWrite(e.target.checked)}
              className="accent-violet-600"
            />
            {'fout.write("Min: {:d}, Max: {:d}\\n".format(...))'} қолдану (+20 балл)
          </label>
          <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={closedAll}
              onChange={(e) => setClosedAll(e.target.checked)}
              className="accent-emerald-600"
            />
            fin.close() және fout.close() шақыру (+20 балл)
          </label>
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
            <strong>Нәтиже: {result.score}/100 балл.</strong>{' '}
            {result.passed
              ? 'PyFile Debugger сәтті орындалды (+30 XP)! Нәтиже оқытушыға жіберілді.'
              : 'Өту шегі — 75 балл. numbers.txt ("r"), log.txt ("a"), int(), write/format және close() тексеріңіз.'}
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={evaluate}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-extrabold bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
        >
          <Code2 className="w-4 h-4" />
          Кодты тексеру және бағалау
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
   5. DIGITAL DIAGNOSTICS 4-NODE INSPECTOR: «FileStream Architecture 3D»
   ============================================================================ */
export function FileStreamInspector3D({
  activeId,
  onSelect,
}: {
  activeId: string;
  onSelect: (hs: HotspotSpec) => void;
}) {
  const nodes = [
    { hs: LESSON72_HOTSPOTS[0], x: 30, y: 28, color: '#0284c7', tag: '.txt / .png / .mp3 · HDD/SSD' },
    { hs: LESSON72_HOTSPOTS[1], x: 340, y: 28, color: '#2563eb', tag: 'r / w / a / r+ / rb / wb' },
    { hs: LESSON72_HOTSPOTS[2], x: 30, y: 150, color: '#7c3aed', tag: 'read() · readline() · write()' },
    { hs: LESSON72_HOTSPOTS[3], x: 340, y: 150, color: '#059669', tag: 'Буферді сақтау · closed=True' },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
      <div className="text-xs font-extrabold text-[#0f1b4d]">
        Интерактивті сызба: «FileStream Architecture 3D» (түйінді басыңыз)
      </div>

      <svg
        viewBox="0 0 610 265"
        className="w-full rounded-xl border border-slate-200 bg-white"
      >
        <line x1="270" y1="74" x2="340" y2="74" stroke="#94a3b8" strokeWidth="2.5" />
        <line x1="150" y1="120" x2="150" y2="150" stroke="#94a3b8" strokeWidth="2.5" />
        <line x1="460" y1="120" x2="460" y2="150" stroke="#94a3b8" strokeWidth="2.5" />
        <line x1="270" y1="196" x2="340" y2="196" stroke="#94a3b8" strokeWidth="2.5" />

        {nodes.map(({ hs, x, y, color, tag }) => {
          const isActive = activeId === hs.id;
          return (
            <g key={hs.id} onClick={() => onSelect(hs)} style={{ cursor: 'pointer' }}>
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
              <text x={x + 34} y={y + 24} fontSize="11" fontWeight="800" fill="#0f1b4d">
                {hs.badge}
              </text>
              <text x={x + 14} y={y + 49} fontSize="12" fontWeight="700" fill="#0f1b4d">
                {hs.title.slice(0, 32)}
              </text>
              <text x={x + 14} y={y + 70} fontSize="10.5" fontWeight="600" fill="#475569">
                {tag}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap gap-2">
        {LESSON72_HOTSPOTS.map((hs) => (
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
