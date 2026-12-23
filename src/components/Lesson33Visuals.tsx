import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Anchor,
  BarChart3,
  CheckCircle2,
  Filter,
  Layers,
  Palette,
  Plus,
  RotateCcw,
  Send,
  Table2,
  XCircle,
} from 'lucide-react';
import type { HotspotSpec } from '../data/lesson11Content';
import { LESSON33_HOTSPOTS } from '../data/lesson33Content';
import type { WorkAnswerItem } from '../types/curriculum';

const WORKBOOK_SHEETS = [
  {
    id: 0,
    title: '1-парақ · Таңғы ас',
    color: '#2563eb',
    kcal: 540,
    desc: 'Бастапқы деректер: өнім атауы, салмағы, 100 г-дағы калориясы және =$F$4*E4/100 формуласы.',
  },
  {
    id: 1,
    title: '2-парақ · Түскі ас',
    color: '#0891b2',
    kcal: 860,
    desc: 'Негізгі тағамдар тізімі, бос емес жолдарға қойылған сүзгі және толтыру маркері.',
  },
  {
    id: 2,
    title: '3-парақ · Бесіндік',
    color: '#d97706',
    kcal: 380,
    desc: 'Қосымша өнімдер, абсолютті сілтеме арқылы коэффициент есебі.',
  },
  {
    id: 3,
    title: '4-парақ · Кешкі ас',
    color: '#7c3aed',
    kcal: 640,
    desc: 'Кешкі рацион есебі және MS Excel (.xlsx) форматына толық үйлесімділік.',
  },
  {
    id: 4,
    title: '5-парақ · Қорытынды есеп',
    color: '#059669',
    kcal: 2420,
    desc: 'СУММ арқылы 1–4 парақтарды біріктіру, Диаграмма шебері және Шартты пішімдеу (жасыл ұяшықтар).',
  },
];

/* ============================================================================
   1. THREE.JS 3D SCENE: 5-SHEET WORKBOOK LAYERS (PURE WHITE, SOLID GEOMETRY)
   ============================================================================ */
export function MultiSheetWorkbook3DScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [activeSheet, setActiveSheet] = useState<number>(4);
  const activeSheetRef = useRef<number>(4);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  useEffect(() => {
    activeSheetRef.current = activeSheet;
  }, [activeSheet]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = 380;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#ffffff');

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(7.6, 5.8, 8.8);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const ambient = new THREE.AmbientLight('#ffffff', 0.8);
    scene.add(ambient);
    const dir = new THREE.DirectionalLight('#ffffff', 1.15);
    dir.position.set(7, 12, 6);
    scene.add(dir);
    const fill = new THREE.DirectionalLight('#e2e8f0', 0.5);
    fill.position.set(-7, 4, -5);
    scene.add(fill);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.target.set(0, 1.5, 0);
    controls.maxPolarAngle = Math.PI / 2.05;
    controls.minDistance = 5;
    controls.maxDistance = 16;
    controls.update();
    controlsRef.current = controls;

    // Subtle crisp base grid on pure white floor
    const grid = new THREE.GridHelper(12, 12, '#cbd5e1', '#e2e8f0');
    grid.position.y = -0.35;
    scene.add(grid);

    const root = new THREE.Group();
    scene.add(root);

    const sheetMeshes: THREE.Mesh[] = [];
    const sheetGroups: THREE.Group[] = [];
    const spacingY = 0.88;

    WORKBOOK_SHEETS.forEach((s, idx) => {
      const grp = new THREE.Group();
      grp.position.set(0, idx * spacingY, 0);

      // Solid opaque sheet plate
      const plateGeo = new THREE.BoxGeometry(5.0, 0.14, 3.2);
      const plateMat = new THREE.MeshStandardMaterial({
        color: '#f8fafc',
        roughness: 0.45,
        metalness: 0.05,
      });
      const plate = new THREE.Mesh(plateGeo, plateMat);
      grp.add(plate);
      sheetMeshes.push(plate);

      // Solid color-coded header bar (sheet tab / header row)
      const headerGeo = new THREE.BoxGeometry(5.02, 0.16, 0.42);
      const headerMat = new THREE.MeshStandardMaterial({
        color: s.color,
        roughness: 0.35,
        metalness: 0.1,
      });
      const header = new THREE.Mesh(headerGeo, headerMat);
      header.position.set(0, 0.01, -1.4);
      grp.add(header);

      // Solid grid lines (raised subtle ribs representing columns & rows)
      const ribMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.7 });
      [-1.5, -0.5, 0.5, 1.5].forEach((rx) => {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 2.7), ribMat);
        rib.position.set(rx, 0.08, 0.15);
        grp.add(rib);
      });
      [-0.7, 0.0, 0.7].forEach((rz) => {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.02, 0.03), ribMat);
        rib.position.set(0, 0.08, rz + 0.15);
        grp.add(rib);
      });

      // Highlighted cell blocks (representing active data cells / conditional formatting on sheet 5)
      if (idx < 4) {
        const cellMat = new THREE.MeshStandardMaterial({ color: s.color, roughness: 0.4 });
        const cell = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.48), cellMat);
        cell.position.set(-1.0 + (idx % 2) * 2.0, 0.11, 0.15);
        grp.add(cell);

        // Solid vertical СУММ conduit connecting this sheet to Sheet 5 (top)
        const topY = (4 - idx) * spacingY;
        const pipeX = -1.8 + idx * 1.2;
        const pipeGeo = new THREE.CylinderGeometry(0.055, 0.055, topY, 16);
        const pipeMat = new THREE.MeshStandardMaterial({ color: s.color, roughness: 0.35, metalness: 0.15 });
        const pipe = new THREE.Mesh(pipeGeo, pipeMat);
        pipe.position.set(pipeX, topY / 2, 1.25);
        grp.add(pipe);

        // Small node cap at top & bottom of conduit
        const nodeGeo = new THREE.SphereGeometry(0.11, 16, 16);
        const nodeBtm = new THREE.Mesh(nodeGeo, pipeMat);
        nodeBtm.position.set(pipeX, 0.08, 1.25);
        grp.add(nodeBtm);
      } else {
        // Sheet 5: Summary conditional formatting green cells + solid 3D bar chart!
        const greenMat = new THREE.MeshStandardMaterial({ color: '#10b981', roughness: 0.35 });
        const blueMat = new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.35 });
        const cyanMat = new THREE.MeshStandardMaterial({ color: '#0891b2', roughness: 0.35 });
        const amberMat = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.35 });
        const purpleMat = new THREE.MeshStandardMaterial({ color: '#7c3aed', roughness: 0.35 });

        // Green highlighted summary cells
        [-1.0, 0.0, 1.0].forEach((gx) => {
          const gCell = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.09, 0.45), greenMat);
          gCell.position.set(gx, 0.115, 0.78);
          grp.add(gCell);
        });

        // 4 solid 3D bar chart pillars representing kcal from sheets 1-4
        const bars = [
          { x: -1.35, h: 0.56, mat: blueMat },
          { x: -0.45, h: 0.92, mat: cyanMat },
          { x: 0.45, h: 0.42, mat: amberMat },
          { x: 1.35, h: 0.68, mat: purpleMat },
        ];
        bars.forEach((b) => {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.54, b.h, 0.54), b.mat);
          bar.position.set(b.x, 0.08 + b.h / 2, -0.35);
          grp.add(bar);
        });

        // Small node spheres where СУММ conduits arrive
        WORKBOOK_SHEETS.slice(0, 4).forEach((src, sIdx) => {
          const capMat = new THREE.MeshStandardMaterial({ color: src.color, roughness: 0.3 });
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), capMat);
          cap.position.set(-1.8 + sIdx * 1.2, 0.09, 1.25);
          grp.add(cap);
        });
      }

      root.add(grp);
      sheetGroups.push(grp);
    });

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const sel = activeSheetRef.current;
      sheetMeshes.forEach((m, i) => {
        const mat = m.material as THREE.MeshStandardMaterial;
        if (i === sel) {
          mat.color.set('#eff6ff');
          mat.emissive.set(WORKBOOK_SHEETS[i].color);
          mat.emissiveIntensity = 0.08;
        } else {
          mat.color.set('#f8fafc');
          mat.emissive.set('#000000');
          mat.emissiveIntensity = 0;
        }
      });
      sheetGroups.forEach((g, i) => {
        const targetZ = i === sel ? 0.38 : 0;
        g.position.z += (targetZ - g.position.z) * 0.1;
      });
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      const w = container.clientWidth || 640;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  const resetCam = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(7.6, 5.8, 8.8);
      controlsRef.current.target.set(0, 1.5, 0);
      controlsRef.current.update();
    }
  };

  const current = WORKBOOK_SHEETS[activeSheet];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 bg-slate-50">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-emerald-600" />
          <span className="text-sm font-extrabold text-[#0f1b4d]">
            3D-сахна: Көппарақты Google Кесте қабаттары («Тәуліктік тамақтану рационы»)
          </span>
        </div>
        <button
          type="button"
          onClick={resetCam}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Бастапқы ракурс
        </button>
      </div>

      <div ref={mountRef} className="w-full h-[380px] bg-white" />

      <div className="p-4 border-t border-slate-200 bg-white space-y-3">
        <div className="flex flex-wrap gap-2">
          {WORKBOOK_SHEETS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveSheet(s.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                activeSheet === s.id
                  ? 'text-white border-transparent'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
              style={activeSheet === s.id ? { backgroundColor: s.color } : undefined}
            >
              {s.title}
            </button>
          ))}
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-sm font-extrabold text-[#0f1b4d]">{current.title}</div>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{current.desc}</p>
          </div>
          <span
            className="px-3 py-1 rounded-lg text-xs font-extrabold text-white shrink-0"
            style={{ backgroundColor: current.color }}
          >
            {current.kcal} ккал
          </span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. 2D INTERACTIVE: ABSOLUTE ($F$4) VS RELATIVE (F4) & GOOGLE FORM PIPELINE
   ============================================================================ */
const SAMPLE_ROWS = [
  { row: 4, item: 'Сұлы ботқасы', grams: 200 },
  { row: 5, item: 'Қара бидай наны', grams: 80 },
  { row: 6, item: 'Сүзбе (5%)', grams: 120 },
  { row: 7, item: 'Алма', grams: 150 },
  { row: 8, item: 'Ірімшік', grams: 50 },
  { row: 9, item: 'Тауық еті', grams: 180 },
  { row: 10, item: 'Йогурт', grams: 160 },
];

const KCAL_PER_100G = 250; // F4 cell

export function AbsoluteRefAndFormPipeline2D() {
  const [tab, setTab] = useState<'ref' | 'pipeline'>('ref');
  const [isAbsolute, setIsAbsolute] = useState<boolean>(true);
  const [dragEndRow, setDragEndRow] = useState<number>(7);

  const [formResponses, setFormResponses] = useState<
    { id: number; name: string; tool: string; score: number }[]
  >([
    { id: 1, name: 'Айжан', tool: 'Формула ($)', score: 5 },
    { id: 2, name: 'Нұрлан', tool: 'Сүзгі', score: 4 },
    { id: 3, name: 'Меруерт', tool: 'Диаграмма', score: 5 },
  ]);

  const addResponse = (tool: string) => {
    const names = ['Данияр', 'Әсем', 'Бекзат', 'Сәуле', 'Ерлан', 'Томирис'];
    const nextId = formResponses.length + 1;
    const name = names[nextId % names.length];
    const score = 4 + (nextId % 2);
    setFormResponses((prev) => [...prev.slice(-6), { id: nextId, name, tool, score }]);
  };

  const toolCounts = [
    { label: 'Формула ($)', color: '#2563eb', count: formResponses.filter((r) => r.tool === 'Формула ($)').length },
    { label: 'Сүзгі', color: '#0891b2', count: formResponses.filter((r) => r.tool === 'Сүзгі').length },
    { label: 'Диаграмма', color: '#059669', count: formResponses.filter((r) => r.tool === 'Диаграмма').length },
  ];
  const maxCount = Math.max(1, ...toolCounts.map((t) => t.count));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 bg-slate-50">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('ref')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
              tab === 'ref'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Anchor className="w-3.5 h-3.5" />
            Абсолютті ($F$4) vs салыстырмалы (F4)
          </button>
          <button
            type="button"
            onClick={() => setTab('pipeline')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
              tab === 'pipeline'
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            Google Форма → Кесте → Диаграмма
          </button>
        </div>
      </div>

      {tab === 'ref' ? (
        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsAbsolute(true)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border cursor-pointer ${
                  isAbsolute
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                =$F$4*E4/100 (Зәкірленген $)
              </button>
              <button
                type="button"
                onClick={() => setIsAbsolute(false)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border cursor-pointer ${
                  !isAbsolute
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                =F4*E4/100 (Қате: $ жоқ)
              </button>
            </div>
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <span>Толтыру маркері (J4 → J{dragEndRow}):</span>
              <input
                type="range"
                min={4}
                max={10}
                value={dragEndRow}
                onChange={(e) => setDragEndRow(Number(e.target.value))}
                className="accent-blue-600 cursor-pointer"
              />
            </label>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-xs sm:text-sm border-collapse bg-white">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="border-b border-r border-slate-200 px-2.5 py-2 text-center w-10">#</th>
                  <th className="border-b border-r border-slate-200 px-3 py-2 text-left">D · Өнім</th>
                  <th className="border-b border-r border-slate-200 px-3 py-2 text-right">E · Салмағы (г)</th>
                  <th className="border-b border-r border-slate-200 px-3 py-2 text-center">F · Тариф (100 г)</th>
                  <th className="border-b border-r border-slate-200 px-3 py-2 text-left">J · Формула</th>
                  <th className="border-b border-slate-200 px-3 py-2 text-right">Нәтиже (ккал)</th>
                </tr>
              </thead>
              <tbody>
                {SAMPLE_ROWS.map((r) => {
                  const active = r.row <= dragEndRow;
                  const fRef = isAbsolute ? '$F$4' : `F${r.row}`;
                  const fVal = isAbsolute ? KCAL_PER_100G : r.row === 4 ? KCAL_PER_100G : 0;
                  const result = active ? Math.round((fVal * r.grams) / 100) : null;
                  const isError = active && !isAbsolute && r.row > 4;
                  const isF4Cell = r.row === 4;
                  return (
                    <tr key={r.row} className={isError ? 'bg-rose-50' : active ? 'bg-white' : 'bg-slate-50/70'}>
                      <td className="border-b border-r border-slate-200 px-2.5 py-2 text-center font-bold text-slate-500">
                        {r.row}
                      </td>
                      <td className="border-b border-r border-slate-200 px-3 py-2 text-slate-800">{r.item}</td>
                      <td className="border-b border-r border-slate-200 px-3 py-2 text-right font-mono">{r.grams}</td>
                      <td
                        className={`border-b border-r border-slate-200 px-3 py-2 text-center font-mono ${
                          isF4Cell
                            ? 'bg-emerald-50 text-emerald-800 font-extrabold'
                            : !isAbsolute && active
                              ? 'bg-rose-100 text-rose-800 font-bold'
                              : 'text-slate-400'
                        }`}
                      >
                        {isF4Cell ? (
                          <span className="inline-flex items-center gap-1">
                            {isAbsolute && <Anchor className="w-3 h-3 text-emerald-600" />}
                            {KCAL_PER_100G}
                          </span>
                        ) : (
                          'бос (0)'
                        )}
                      </td>
                      <td className="border-b border-r border-slate-200 px-3 py-2 font-mono text-xs">
                        {active ? (
                          <span className={isError ? 'text-rose-700 font-bold' : 'text-blue-700 font-bold'}>
                            ={fRef}*E{r.row}/100
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                      <td
                        className={`border-b border-slate-200 px-3 py-2 text-right font-mono font-extrabold ${
                          isError ? 'text-rose-700' : active ? 'text-emerald-700' : 'text-slate-300'
                        }`}
                      >
                        {result !== null ? result : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-600">
            {isAbsolute
              ? '✔ Дұрыс: $F$4 сілтемесі зәкірмен бекітілген, сондықтан толтыру маркерін J10-ға дейін созсаңыз да барлық жолдар дұрыс есептеледі.'
              : '✖ Қате: $ белгісі болмағандықтан, F4 сілтемесі төмен қарай F5, F6, F7 бос ұяшықтарына сырғып, нәтижелер 0 болып шығады!'}
          </p>
        </div>
      ) : (
        <div className="p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
            {/* Step 1: Google Form */}
            <div className="rounded-xl border border-purple-200 bg-purple-50/40 p-3.5 flex flex-col justify-between gap-3">
              <div>
                <div className="text-xs font-extrabold text-purple-700 uppercase">1. Google Форма</div>
                <div className="text-sm font-bold text-[#0f1b4d] mt-1">Қай құрал ең пайдалы?</div>
                <p className="text-xs text-slate-600 mt-1">Батырманы басып жауап жіберіңіз:</p>
              </div>
              <div className="flex flex-col gap-1.5">
                {['Формула ($)', 'Сүзгі', 'Диаграмма'].map((tool) => (
                  <button
                    key={tool}
                    type="button"
                    onClick={() => addResponse(tool)}
                    className="inline-flex items-center justify-between px-3 py-1.5 rounded-lg border border-purple-200 bg-white text-xs font-bold text-slate-800 hover:bg-purple-50 cursor-pointer"
                  >
                    <span>{tool}</span>
                    <Plus className="w-3.5 h-3.5 text-purple-600" />
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Google Sheet */}
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3.5">
              <div className="text-xs font-extrabold text-emerald-700 uppercase flex items-center gap-1.5">
                <Table2 className="w-3.5 h-3.5" />
                2. Google Кесте ({formResponses.length} жауап)
              </div>
              <table className="w-full text-xs mt-2 border-collapse bg-white rounded-lg overflow-hidden border border-slate-200">
                <thead>
                  <tr className="bg-slate-100 text-slate-700">
                    <th className="px-2 py-1 text-left border-b border-slate-200">Есімі</th>
                    <th className="px-2 py-1 text-left border-b border-slate-200">Таңдау</th>
                    <th className="px-2 py-1 text-right border-b border-slate-200">Баға</th>
                  </tr>
                </thead>
                <tbody>
                  {formResponses.map((resp) => (
                    <tr key={resp.id} className="border-b border-slate-100 last:border-b-0">
                      <td className="px-2 py-1 font-semibold text-slate-800">{resp.name}</td>
                      <td className="px-2 py-1 text-slate-600">{resp.tool}</td>
                      <td className="px-2 py-1 text-right font-mono font-bold text-emerald-700">{resp.score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Step 3: Live Chart */}
            <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-3.5 flex flex-col justify-between">
              <div className="text-xs font-extrabold text-blue-700 uppercase flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5" />
                3. Диаграмма шебері
              </div>
              <div className="space-y-2.5 mt-3">
                {toolCounts.map((tc) => (
                  <div key={tc.label} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>{tc.label}</span>
                      <span>{tc.count}</span>
                    </div>
                    <div className="h-5 w-full rounded bg-white border border-slate-200 overflow-hidden">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${Math.round((tc.count / maxCount) * 100)}%`,
                          backgroundColor: tc.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-slate-600 mt-3">
                Форма бағандары → кесте өрістері; жаңа жауап → жаңа жол → диаграмма лезде өседі.
              </p>
            </div>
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

const SHEET_CHECK_ITEMS = [
  '1. ІТ_Зертхана_Бюджеті_[Тегі] атауымен 3 парақты (1_Компьютерлер, 2_Желілік_жабдық, 3_Қорытынды) Google Кесте құрдым.',
  '2. $F$2 абсолютті мекенжайын қолданып, толтыру маркерімен барлық жолға көшірдім және СУММ функциясын қостым.',
  '3. Мәліметтер → Сүзгі арқылы «бос емес» жолдарды тексеріп, бастапқы күйге қайтардым.',
  '4. 3_Қорытынды парағында Диаграмма шеберімен диаграмма және Шартты пішімдеу (қызыл/жасыл) баптадым.',
  '5. Топтасыма «Пікір жазу» сілтемесін жіберіп пікір алдым және .xlsx резервтік көшірмесін экспорттадым.',
];

export function ITLabBudgetChecklist33({
  onSave,
}: {
  onSave: (payload: ChecklistSavePayload) => void;
}) {
  const [checked, setChecked] = useState<boolean[]>(() => SHEET_CHECK_ITEMS.map(() => false));
  const [saved, setSaved] = useState(false);

  const count = checked.filter(Boolean).length;
  const score = Math.round((count / SHEET_CHECK_ITEMS.length) * 100);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
            Практикалық тапсырма №1 · gs_proj_33
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d]">
            «Колледж ІТ-зертханасының бюджеті» чек-парағы
          </h3>
        </div>
        <span className="px-3 py-1 rounded-lg bg-slate-100 text-xs font-extrabold text-slate-700">
          {count}/{SHEET_CHECK_ITEMS.length} · {score}%
        </span>
      </div>

      <div className="space-y-2">
        {SHEET_CHECK_ITEMS.map((label, idx) => (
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
              onChange={() => {
                setSaved(false);
                setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)));
              }}
              className="mt-0.5 w-4 h-4 accent-emerald-600 cursor-pointer"
            />
            <span className="text-sm text-slate-800">{label}</span>
          </label>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => {
            setSaved(true);
            onSave({
              workKey: 'gs_proj_33',
              title: '3.3 · ІТ-зертхана бюджеті чек-парағы',
              summaryAnswer: `${count}/${SHEET_CHECK_ITEMS.length} қадам орындалды (${score}%)`,
              items: SHEET_CHECK_ITEMS.map((q, i) => ({
                q,
                a: checked[i] ? 'Орындалды' : 'Орындалмады',
                c: 'Орындалды',
                ok: checked[i],
                xp: checked[i] ? 6 : 0,
              })),
              score,
              earnedXp: count === SHEET_CHECK_ITEMS.length ? 30 : Math.round((count / 5) * 30),
            });
          }}
          className="tk-btn tk-btn-primary"
        >
          Прогресті сақтау (+30 XP)
        </button>
        {saved && (
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700">
            <CheckCircle2 className="w-4 h-4" />
            Мұғалімге сақталды!
          </span>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   4. VIRTUAL LAB SIMULATOR (2.2): SheetLab
   ============================================================================ */
interface SimCompletePayload {
  workKey: string;
  title: string;
  summaryAnswer: string;
  items: WorkAnswerItem[];
  score: number;
  passed: boolean;
  earnedXp: number;
}

export function SheetLabSimulator({
  onComplete,
}: {
  onComplete: (payload: SimCompletePayload) => void;
}) {
  const [formulaFix, setFormulaFix] = useState<'none' | 'abs' | 'rel'>('none');
  const [filterFix, setFilterFix] = useState<'none' | 'nonempty' | 'empty'>('none');
  const [cfFix, setCfFix] = useState<'none' | 'single_gt' | 'none_color'>('none');
  const [formMapFix, setFormMapFix] = useState<'none' | 'col_field' | 'random'>('none');
  const [result, setResult] = useState<{ score: number; passed: boolean; feedback: string } | null>(null);

  const previewRows = [
    { name: 'Таңғы ас', grams: 220, kcal: formulaFix === 'abs' ? 550 : 550 },
    { name: 'Түскі ас', grams: 380, kcal: formulaFix === 'abs' ? 950 : 0 },
    { name: '', grams: 0, kcal: 0, isBlank: true },
    { name: 'Кешкі ас', grams: 520, kcal: formulaFix === 'abs' ? 2750 : 0 },
  ].filter((r) => !(filterFix === 'nonempty' && r.isBlank));

  const evaluate = () => {
    let score = 0;
    const checks: WorkAnswerItem[] = [];

    const c1 = formulaFix === 'abs';
    if (c1) score += 25;
    checks.push({
      q: '1. Формулада абсолютті мекенжай ($F$4)',
      a: formulaFix === 'abs' ? '=$F$4*E4/100' : formulaFix,
      c: '=$F$4*E4/100',
      ok: c1,
      xp: c1 ? 25 : 0,
    });

    const c2 = filterFix === 'nonempty';
    if (c2) score += 25;
    checks.push({
      q: '2. Бос жолдарды жасыру сүзгісі',
      a: filterFix === 'nonempty' ? 'бос емес' : filterFix,
      c: 'бос емес',
      ok: c2,
      xp: c2 ? 25 : 0,
    });

    const c3 = cfFix === 'single_gt';
    if (c3) score += 25;
    checks.push({
      q: '3. Шартты пішімдеу ережесі',
      a: cfFix === 'single_gt' ? 'Бір түсті · > 2600 ккал' : cfFix,
      c: 'Бір түсті · > 2600 ккал',
      ok: c3,
      xp: c3 ? 25 : 0,
    });

    const c4 = formMapFix === 'col_field';
    if (c4) score += 25;
    checks.push({
      q: '4. Google Форма бағандарын сәйкестендіру',
      a: formMapFix === 'col_field' ? 'Баған = сұрақ өрісі, Жол = жауап' : formMapFix,
      c: 'Баған = сұрақ өрісі, Жол = жауап',
      ok: c4,
      xp: c4 ? 25 : 0,
    });

    const passed = score >= 75;
    const feedback = passed
      ? `Жарайсыз! SheetLab симуляторы сәтті аяқталды (${score}/100). Барлық 4 олқылық түзетілді.`
      : `Нәтиже: ${score}/100. Өту шегі — 75%. Қызыл түспен белгіленген баптауларды қайта тексеріңіз.`;

    setResult({ score, passed, feedback });
    onComplete({
      workKey: 'm3_sim_33',
      title: '3.3 · SheetLab: Бұлттық аналитика тренажері',
      summaryAnswer: `Балл: ${score}/100 (${passed ? 'Өтті' : 'Қайталау керек'})`,
      items: checks,
      score,
      passed,
      earnedXp: passed ? 40 : 10,
    });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
            Виртуалды зертхана · SheetLab (m3_sim_33)
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-[#0f1b4d]">
            SheetLab: 4 олқылығы бар «Тәуліктік тамақтану рационы» кестесін емдеу
          </h3>
        </div>
        <span className="px-3 py-1 rounded-lg bg-blue-50 border border-blue-200 text-xs font-extrabold text-blue-800">
          Өту шегі: 75/100
        </span>
      </div>

      {/* Live Preview Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-xs sm:text-sm border-collapse bg-white">
          <thead>
            <tr className="bg-slate-100 text-slate-700">
              <th className="px-3 py-2 text-left border-b border-r border-slate-200">Бөлім</th>
              <th className="px-3 py-2 text-right border-b border-r border-slate-200">Салмағы (г)</th>
              <th className="px-3 py-2 text-right border-b border-slate-200">Есептелген ккал</th>
            </tr>
          </thead>
          <tbody>
            {previewRows.map((r, i) => {
              const highlight = cfFix === 'single_gt' && r.kcal > 2600;
              return (
                <tr key={i} className={r.isBlank ? 'bg-amber-50/70 text-slate-400' : 'bg-white'}>
                  <td className="px-3 py-2 border-b border-r border-slate-200">
                    {r.isBlank ? '(бос жол)' : r.name}
                  </td>
                  <td className="px-3 py-2 text-right font-mono border-b border-r border-slate-200">
                    {r.grams || '—'}
                  </td>
                  <td
                    className={`px-3 py-2 text-right font-mono font-extrabold border-b border-slate-200 ${
                      highlight
                        ? 'bg-emerald-100 text-emerald-800'
                        : r.kcal === 0 && !r.isBlank
                          ? 'text-rose-600'
                          : 'text-slate-800'
                    }`}
                  >
                    {r.kcal}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 4 Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50/60">
          <div className="text-xs font-extrabold text-[#0f1b4d] flex items-center gap-1.5">
            <Anchor className="w-3.5 h-3.5 text-blue-600" />
            1) Формула ($F$4 бекіту)
          </div>
          <select
            value={formulaFix}
            onChange={(e) => setFormulaFix(e.target.value as 'none' | 'abs' | 'rel')}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
          >
            <option value="none">Таңдаңыз...</option>
            <option value="abs">=$F$4*E4/100 (абсолютті мекенжай)</option>
            <option value="rel">=F4*E4/100 (салыстырмалы сілтеме)</option>
          </select>
        </div>

        <div className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50/60">
          <div className="text-xs font-extrabold text-[#0f1b4d] flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-cyan-600" />
            2) Сүзгі шарты (Мәліметтер → Сүзгі)
          </div>
          <select
            value={filterFix}
            onChange={(e) => setFilterFix(e.target.value as 'none' | 'nonempty' | 'empty')}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
          >
            <option value="none">Таңдаңыз...</option>
            <option value="nonempty">«бос емес» (тек толтырылған жолдар)</option>
            <option value="empty">«бос» (тек бос жолдар)</option>
          </select>
        </div>

        <div className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50/60">
          <div className="text-xs font-extrabold text-[#0f1b4d] flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-emerald-600" />
            3) Шартты пішімдеу (Пішім → Шартты пішімдеу)
          </div>
          <select
            value={cfFix}
            onChange={(e) => setCfFix(e.target.value as 'none' | 'single_gt' | 'none_color')}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
          >
            <option value="none">Таңдаңыз...</option>
            <option value="single_gt">«Бір түсті»: мәні 2600-ден үлкен → жасыл</option>
            <option value="none_color">Түссіз қалдыру</option>
          </select>
        </div>

        <div className="rounded-xl border border-slate-200 p-3 space-y-2 bg-slate-50/60">
          <div className="text-xs font-extrabold text-[#0f1b4d] flex items-center gap-1.5">
            <Table2 className="w-3.5 h-3.5 text-purple-600" />
            4) Google Форма баған реті
          </div>
          <select
            value={formMapFix}
            onChange={(e) => setFormMapFix(e.target.value as 'none' | 'col_field' | 'random')}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
          >
            <option value="none">Таңдаңыз...</option>
            <option value="col_field">Кесте бағандары = форма өрістері, жауаптар = жолдар</option>
            <option value="random">Әр жауап жеке файлға түссін</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={evaluate} className="tk-btn tk-btn-primary">
          Тексеру және нәтижені сақтау
        </button>
        {result && (
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
              result.passed
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            {result.passed ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
            <span>{result.feedback}</span>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   5. DIAGNOSTICS 5.1: EXPLODED VIEW — GOOGLE SHEETS CORE & CLOUD SYNC
   ============================================================================ */
export function SheetsCoreInspector3D({
  activeId,
  onSelect,
}: {
  activeId: string;
  onSelect: (hs: HotspotSpec) => void;
}) {
  const [faultMode, setFaultMode] = useState(false);

  const layers = [
    { hs: LESSON33_HOTSPOTS[0], fill: '#eff6ff', stroke: '#2563eb', badge: 'Chrome / UI' },
    { hs: LESSON33_HOTSPOTS[1], fill: '#ecfdf5', stroke: '#059669', badge: '$F$4 · СУММ' },
    { hs: LESSON33_HOTSPOTS[2], fill: '#fffbeb', stroke: '#d97706', badge: 'Сүзгі · График' },
    { hs: LESSON33_HOTSPOTS[3], fill: '#f5f3ff', stroke: '#7c3aed', badge: '15 ГБ · XLSX' },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm font-extrabold text-[#0f1b4d]">
          Exploded View: «Google Кесте ядросы және бұлттық синхрондау» (4 түйін)
        </div>
        <button
          type="button"
          onClick={() => setFaultMode((v) => !v)}
          className={`px-3 py-1 rounded-lg text-xs font-extrabold border cursor-pointer ${
            faultMode
              ? 'bg-rose-600 text-white border-rose-600'
              : 'bg-blue-50 text-blue-700 border-blue-200'
          }`}
        >
          {faultMode ? 'Қате режимі: Қосулы (қызыл)' : 'Синхрондау импульсі: Көк'}
        </button>
      </div>

      <svg viewBox="0 0 600 280" className="w-full h-auto rounded-xl border border-slate-200 bg-white">
        {/* Vertical sync conduit */}
        <line
          x1="300"
          y1="26"
          x2="300"
          y2="254"
          stroke={faultMode ? '#dc2626' : '#2563eb'}
          strokeWidth="4"
          strokeDasharray={faultMode ? '8 6' : undefined}
        />
        {layers.map((layer, idx) => {
          const y = 20 + idx * 62;
          const isActive = activeId === layer.hs.id;
          const stroke = faultMode && idx === 1 ? '#dc2626' : isActive ? layer.stroke : '#cbd5e1';
          const fill = faultMode && idx === 1 ? '#fef2f2' : layer.fill;
          return (
            <g
              key={layer.hs.id}
              transform={`translate(45, ${y})`}
              onClick={() => onSelect(layer.hs)}
              className="cursor-pointer"
            >
              <rect
                width="510"
                height="48"
                rx="12"
                fill={fill}
                stroke={stroke}
                strokeWidth={isActive ? 3 : 1.75}
              />
              <circle cx="26" cy="24" r="9" fill={faultMode && idx === 1 ? '#dc2626' : layer.stroke} />
              <text x="46" y="21" fontSize="12.5" fontWeight="800" fill="#0f1b4d">
                {layer.hs.title}
              </text>
              <text x="46" y="37" fontSize="10.5" fill="#475569">
                {layer.hs.status}
              </text>
              <rect x="385" y="13" width="110" height="22" rx="6" fill="#ffffff" stroke={stroke} strokeWidth="1" />
              <text x="440" y="28" textAnchor="middle" fontSize="10" fontWeight="800" fill={faultMode && idx === 1 ? '#dc2626' : layer.stroke}>
                {layer.badge}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
