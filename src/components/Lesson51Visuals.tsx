import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  CheckCircle2,
  Compass,
  Eye,
  Layers,
  QrCode,
  RotateCcw,
  Sliders,
  XCircle,
} from 'lucide-react';
import type { HotspotSpec } from '../data/lesson11Content';
import { LESSON51_HOTSPOTS } from '../data/lesson51Content';
import type { WorkAnswerItem } from '../types/curriculum';

const detectSoftwareGl = (): boolean => {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
};

/* ============================================================================
   1. THREE.JS 3D SCENE: VR vs AR SPECTRUM & DEVICES (PURE WHITE, SOLID GEOM)
   ============================================================================ */

const VR_AR_FOCUS = [
  {
    id: 'all',
    title: 'Жалпы көрініс',
    desc: 'Сол жақта толық оқшауланған VR ортасы (HMD шлем, CAVE бөлмесі, Teslasuit / Dexmo), оң жақта шынайы нысан үстіне цифрлық қабат қосатын AR ортасы (бинокулярлы 180° / монокулярлы 140° смарт-көзілдірік және QR-маркер сканері).',
  },
  {
    id: 'vr',
    title: 'VR · Виртуалды шындық',
    desc: 'HMD шлемінде көз алдында қос дисплей, жарықтан қорғайтын қалқан, стерео құлаққап және акселерометр орналасқан. CAVE бөлмесі қозғалыс паралаксы арқылы көлемді кескін береді, ал Dexmo/Teslasuit тактильді кері байланыс қосады.',
  },
  {
    id: 'ar',
    title: 'AR · Кеңейтілген шындық',
    desc: 'Смарт-көзілдірік линзаға қосымша ақпарат проекциялайды: бинокулярлы ~180° (HoloLens, DAQRI), монокулярлы ~140° (GoogleGlass, Vuzix M3000). Мобильді құрылғылар маркерлер мен QR-кодтарды лезде таниды.',
  },
];

export function VRARCompare3DScene() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [focus, setFocus] = useState<'all' | 'vr' | 'ar'>('all');
  const [arMode, setArMode] = useState<'bino' | 'mono'>('bino');
  const arConeRef = useRef<THREE.Mesh | null>(null);
  const arCone2Ref = useRef<THREE.Mesh | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const reqRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = el.clientWidth || 720;
    const height = 380;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 4.3, 8.8);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(0xffffff, 0xe2e8f0, 1.15);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xffffff, 1.2);
    dir.position.set(5, 9, 6);
    dir.castShadow = !isSoftwareGl;
    dir.shadow.mapSize.set(1024, 1024);
    scene.add(dir);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minDistance = 4.2;
    controls.maxDistance = 15;
    controls.target.set(0, 1.0, 0);
    controls.update();
    controlsRef.current = controls;

    // Clean white studio base platform & subtle grid
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(8.5, 8.5, 0.08, 48),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9, metalness: 0 })
    );
    floor.position.y = -0.04;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(12, 16, 0xcbd5e1, 0xe2e8f0);
    grid.position.y = 0.002;
    scene.add(grid);

    // Center divider strip
    const divider = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.05, 4.6),
      new THREE.MeshStandardMaterial({ color: 0x0f1b4d, roughness: 0.5 })
    );
    divider.position.set(0, 0.025, 0);
    scene.add(divider);

    // ==== LEFT SIDE: VR ZONE (x = -2.4) ====
    const vrGroup = new THREE.Group();
    vrGroup.position.set(-2.45, 0, 0);

    // VR pedestal base
    const vrBase = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.16, 3.4),
      new THREE.MeshStandardMaterial({ color: 0xeff6ff, roughness: 0.7 })
    );
    vrBase.position.y = 0.08;
    vrBase.receiveShadow = true;
    vrGroup.add(vrBase);

    // CAVE room walls (solid opaque architectural corner walls)
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.55, metalness: 0.05 });
    const screenMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35, metalness: 0.1 });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.1, 0.12), wallMat);
    backWall.position.set(0, 1.2, -1.5);
    backWall.castShadow = true;
    vrGroup.add(backWall);
    const backScreen = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.65, 0.04), screenMat);
    backScreen.position.set(0, 1.2, -1.42);
    vrGroup.add(backScreen);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.1, 3.0), wallMat);
    leftWall.position.set(-1.5, 1.2, 0);
    leftWall.castShadow = true;
    vrGroup.add(leftWall);
    const leftScreen = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.65, 2.6), screenMat);
    leftScreen.position.set(-1.42, 1.2, 0);
    vrGroup.add(leftScreen);

    // HMD Headset composite (stand + visor + dual lenses + strap + headphones)
    const standPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.12, 1.15, 16),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.6 })
    );
    standPole.position.set(0.2, 0.74, 0.15);
    standPole.castShadow = true;
    vrGroup.add(standPole);

    const hmdGroup = new THREE.Group();
    hmdGroup.position.set(0.2, 1.48, 0.15);

    const visorBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.56, 0.58),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.35 })
    );
    visorBody.castShadow = true;
    hmdGroup.add(visorBody);

    const faceShield = new THREE.Mesh(
      new THREE.BoxGeometry(1.06, 0.48, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.2, metalness: 0.5 })
    );
    faceShield.position.z = 0.31;
    hmdGroup.add(faceShield);

    const lensMat = new THREE.MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.12, metalness: 0.6 });
    const lLens = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 20), lensMat);
    lLens.rotation.x = Math.PI / 2;
    lLens.position.set(-0.24, 0, -0.3);
    hmdGroup.add(lLens);
    const rLens = lLens.clone();
    rLens.position.x = 0.24;
    hmdGroup.add(rLens);

    const strap = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.065, 10, 24, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 })
    );
    strap.rotation.x = Math.PI / 2;
    strap.rotation.z = Math.PI;
    strap.position.set(0, 0.04, -0.2);
    hmdGroup.add(strap);

    const earCupL = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.12, 16),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.4 })
    );
    earCupL.rotation.z = Math.PI / 2;
    earCupL.position.set(-0.62, 0, -0.1);
    hmdGroup.add(earCupL);
    const earCupR = earCupL.clone();
    earCupR.position.x = 0.62;
    hmdGroup.add(earCupR);

    vrGroup.add(hmdGroup);

    // Tactile Glove (Dexmo) accent block on right of VR pedestal
    const gloveBlock = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.26, 0.56),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45, metalness: 0.25 })
    );
    gloveBlock.position.set(1.1, 0.29, 0.85);
    gloveBlock.castShadow = true;
    vrGroup.add(gloveBlock);

    // Tactile Vest / Teslasuit torso prism accent
    const suitTorso = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.72, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 })
    );
    suitTorso.position.set(-0.92, 0.52, 0.78);
    suitTorso.castShadow = true;
    vrGroup.add(suitTorso);
    const suitNode = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.12, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.5 })
    );
    suitNode.position.set(-0.92, 0.62, 0.94);
    vrGroup.add(suitNode);

    scene.add(vrGroup);

    // ==== RIGHT SIDE: AR ZONE (x = +2.45) ====
    const arGroup = new THREE.Group();
    arGroup.position.set(2.45, 0, 0);

    const arBase = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.16, 3.4),
      new THREE.MeshStandardMaterial({ color: 0xecfdf5, roughness: 0.7 })
    );
    arBase.position.y = 0.08;
    arBase.receiveShadow = true;
    arGroup.add(arBase);

    // Real-world desk / QR marker card
    const cardCanvas = document.createElement('canvas');
    cardCanvas.width = 256;
    cardCanvas.height = 256;
    const ctx = cardCanvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 10;
      ctx.strokeRect(12, 12, 232, 232);
      // Simplified crisp QR pattern
      const cells = [
        [2, 2, 5, 5],
        [11, 2, 5, 5],
        [2, 11, 5, 5],
        [9, 9, 2, 2],
        [12, 10, 2, 2],
        [14, 13, 2, 2],
        [9, 13, 2, 3],
        [12, 14, 2, 2],
      ];
      ctx.fillStyle = '#0f172a';
      cells.forEach(([x, y, w, h]) => ctx.fillRect(x * 13 + 18, y * 13 + 18, w * 13, h * 13));
    }
    const qrTex = new THREE.CanvasTexture(cardCanvas);
    qrTex.colorSpace = THREE.SRGBColorSpace;
    const qrPlate = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.06, 1.1),
      new THREE.MeshStandardMaterial({ map: qrTex, roughness: 0.6 })
    );
    qrPlate.position.set(0.35, 0.2, 0.65);
    qrPlate.receiveShadow = true;
    arGroup.add(qrPlate);

    // Solid 3D virtual object "popping out" above QR marker (e.g. Tenge 3D / AR building)
    const arCube = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.38, 0),
      new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.25, metalness: 0.4 })
    );
    arCube.position.set(0.35, 0.92, 0.65);
    arCube.castShadow = true;
    arGroup.add(arCube);

    // AR ring frame around virtual object
    const arRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.5, 0.03, 12, 32),
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3, metalness: 0.5 })
    );
    arRing.rotation.x = Math.PI / 2;
    arRing.position.set(0.35, 0.56, 0.65);
    arGroup.add(arRing);

    // AR Smart Glasses composite on rear stand
    const arStand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.11, 1.25, 16),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.35, metalness: 0.6 })
    );
    arStand.position.set(-0.45, 0.78, -0.55);
    arStand.castShadow = true;
    arGroup.add(arStand);

    const frameBar = new THREE.Mesh(
      new THREE.BoxGeometry(1.22, 0.12, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.4 })
    );
    frameBar.position.set(-0.45, 1.48, -0.55);
    arGroup.add(frameBar);

    const arLensMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.15, metalness: 0.4 });
    const arLensL = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.04), arLensMat);
    arLensL.position.set(-0.72, 1.32, -0.52);
    arGroup.add(arLensL);
    const arLensR = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.04), arLensMat);
    arLensR.position.set(-0.18, 1.32, -0.52);
    arGroup.add(arLensR);

    // Solid opaque FOV rays/cones for binocular 180° vs monocular 140°
    const coneGeo = new THREE.ConeGeometry(0.55, 1.25, 4);
    const coneMatL = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.45, metalness: 0.1 });
    const coneMatR = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.45, metalness: 0.1 });
    const arConeL = new THREE.Mesh(coneGeo, coneMatL);
    arConeL.position.set(-0.62, 1.05, 0.08);
    arConeL.rotation.x = -Math.PI / 2 + 0.45;
    arConeL.scale.set(0.42, 0.85, 0.42);
    arGroup.add(arConeL);
    arConeRef.current = arConeL;

    const arConeR = new THREE.Mesh(coneGeo, coneMatR);
    arConeR.position.set(-0.12, 1.05, 0.08);
    arConeR.rotation.x = -Math.PI / 2 + 0.45;
    arConeR.scale.set(0.42, 0.85, 0.42);
    arGroup.add(arConeR);
    arCone2Ref.current = arConeR;

    // Smartphone scanning QR
    const phoneBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.82, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.5 })
    );
    phoneBody.position.set(1.18, 0.62, 0.15);
    phoneBody.rotation.y = -0.5;
    phoneBody.rotation.x = -0.25;
    phoneBody.castShadow = true;
    arGroup.add(phoneBody);
    const phoneScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.68, 0.02),
      new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.25 })
    );
    phoneScreen.position.set(1.16, 0.62, 0.19);
    phoneScreen.rotation.y = -0.5;
    phoneScreen.rotation.x = -0.25;
    arGroup.add(phoneScreen);

    scene.add(arGroup);

    // Subtle crisp floating canvas labels for VR & AR sides
    const makeLabel = (text: string, bg: string, fg: string) => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 96;
      const g = c.getContext('2d');
      if (g) {
        g.fillStyle = bg;
        g.fillRect(0, 0, 512, 96);
        g.strokeStyle = fg;
        g.lineWidth = 6;
        g.strokeRect(3, 3, 506, 90);
        g.fillStyle = fg;
        g.font = 'bold 42px sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(text, 256, 50);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex }));
      sp.scale.set(2.8, 0.52, 1);
      return sp;
    };

    const vrLbl = makeLabel('VR · HMD + CAVE', '#eff6ff', '#1d4ed8');
    vrLbl.position.set(-2.45, 2.75, -0.5);
    scene.add(vrLbl);

    const arLbl = makeLabel('AR · 180° / 140° + QR', '#ecfdf5', '#047857');
    arLbl.position.set(2.45, 2.75, -0.5);
    scene.add(arLbl);

    // On-demand render scheduler
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }
    const requestRender = () => {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };
    reqRenderRef.current = requestRender;
    controls.addEventListener('change', requestRender);
    requestRender();

    const onResize = () => {
      if (!el) return;
      const w = el.clientWidth || 720;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('change', requestRender);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controls.dispose();
      envTex.dispose();
      qrTex.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat) mat.dispose();
      });
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    if (focus === 'vr') {
      cam.position.set(-1.3, 3.3, 6.0);
      ctrl.target.set(-2.45, 1.0, 0);
    } else if (focus === 'ar') {
      cam.position.set(1.4, 3.2, 5.8);
      ctrl.target.set(2.45, 0.9, 0);
    } else {
      cam.position.set(0, 4.3, 8.8);
      ctrl.target.set(0, 1.0, 0);
    }
    ctrl.update();
    reqRenderRef.current?.();
  }, [focus]);

  useEffect(() => {
    if (arCone2Ref.current) {
      arCone2Ref.current.visible = arMode === 'bino';
    }
    if (arConeRef.current) {
      arConeRef.current.position.x = arMode === 'bino' ? -0.62 : -0.45;
    }
    reqRenderRef.current?.();
  }, [arMode]);

  const activeInfo = VR_AR_FOCUS.find((f) => f.id === focus) || VR_AR_FOCUS[0];

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {VR_AR_FOCUS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFocus(item.id as 'all' | 'vr' | 'ar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                focus === item.id
                  ? 'bg-[#0f1b4d] text-white border-[#0f1b4d]'
                  : 'bg-white border-slate-200 text-[#0f1b4d] hover:bg-slate-50'
              }`}
            >
              {item.title}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setArMode('bino')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
              arMode === 'bino'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            AR: Бинокулярлы (~180°)
          </button>
          <button
            type="button"
            onClick={() => setArMode('mono')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
              arMode === 'mono'
                ? 'bg-white text-amber-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            AR: Монокулярлы (~140°)
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="w-full h-[380px] rounded-xl border border-slate-200 bg-white overflow-hidden"
      />

      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <span className="font-bold text-[#0f1b4d]">{activeInfo.title}:</span> {activeInfo.desc}
      </div>
    </div>
  );
}

/* ============================================================================
   2. 2D VISUALIZER: NODAL POINT & PARALLAX + 8+8+Z+N SPHERE GRID (PURE WHITE)
   ============================================================================ */

export function NodalAndSphere2D() {
  const [tab, setTab] = useState<'nodal' | 'sphere'>('nodal');
  const [offsetMm, setOffsetMm] = useState(32); // 0 = aligned, >0 = parallax error
  const [yawDeg, setYawDeg] = useState(22);
  const [overlapPct, setOverlapPct] = useState(25);
  const [selectedZone, setSelectedZone] = useState<'Z' | 'upper' | 'lower' | 'N'>('upper');

  const isAligned = Math.abs(offsetMm) <= 5;
  const parallaxShift = Math.round(offsetMm * Math.sin((yawDeg * Math.PI) / 180) * 1.45);
  const overlapOk = overlapPct >= 20 && overlapPct <= 30;

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setTab('nodal')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              tab === 'nodal' ? 'bg-white text-[#0f1b4d] shadow-sm' : 'text-slate-600'
            }`}
          >
            Нодалды нүкте және паралакс
          </button>
          <button
            type="button"
            onClick={() => setTab('sphere')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
              tab === 'sphere' ? 'bg-white text-[#0f1b4d] shadow-sm' : 'text-slate-600'
            }`}
          >
            Сфералық 8+8+Z+N торлы үлгісі
          </button>
        </div>
        <span className="text-xs text-slate-500">
          {tab === 'nodal'
            ? isAligned
              ? 'Калибрленген · паралакс жоқ'
              : `Паралакс ығысуы: ${Math.abs(parallaxShift)} px`
            : overlapOk
              ? `Қабаттасу: ${overlapPct}% · оңтайлы`
              : `Қабаттасу: ${overlapPct}% · 20–30% қажет`}
        </span>
      </div>

      {tab === 'nodal' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-3">
            <svg viewBox="0 0 460 230" className="w-full h-auto">
              <rect x="0" y="0" width="460" height="230" fill="#ffffff" />
              {/* Background wall */}
              <rect x="380" y="20" width="22" height="190" fill="#e2e8f0" stroke="#64748b" />
              <text x="391" y="14" fontSize="10" fill="#475569" textAnchor="middle">
                Артқы фон
              </text>
              {/* Reference marker on wall */}
              <rect x="378" y="102" width="26" height="26" fill="#2563eb" />
              {/* Shifted ghost marker when parallax > 0 */}
              {!isAligned && (
                <rect
                  x="378"
                  y={102 + parallaxShift}
                  width="26"
                  height="26"
                  fill="#ef4444"
                  opacity="0.72"
                />
              )}
              {/* Foreground pillar */}
              <circle cx="245" cy="115" r="14" fill="#0f1b4d" />
              <text x="245" y="145" fontSize="10" fill="#0f1b4d" textAnchor="middle">
                Алдыңғы нысан
              </text>
              {/* Tripod pivot cross */}
              <circle cx="95" cy="115" r="8" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" />
              <line x1="85" y1="115" x2="105" y2="115" stroke="#0f172a" strokeWidth="1.5" />
              <line x1="95" y1="105" x2="95" y2="125" stroke="#0f172a" strokeWidth="1.5" />
              <text x="95" y="152" fontSize="10" fill="#334155" textAnchor="middle">
                Айналу осі
              </text>
              {/* Camera body rotated around pivot */}
              <g transform={`translate(95, 115) rotate(${yawDeg})`}>
                <rect
                  x={-16 + offsetMm * 0.55}
                  y="-12"
                  width="32"
                  height="24"
                  rx="4"
                  fill="#334155"
                />
                <rect
                  x={16 + offsetMm * 0.55}
                  y="-7"
                  width="18"
                  height="14"
                  rx="2"
                  fill="#0f172a"
                />
                {/* Nodal point dot */}
                <circle
                  cx={offsetMm * 0.55}
                  cy="0"
                  r="4.5"
                  fill={isAligned ? '#10b981' : '#ef4444'}
                />
              </g>
              {/* Optical rays */}
              <line
                x1="95"
                y1="115"
                x2="378"
                y2="115"
                stroke="#10b981"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              {!isAligned && (
                <line
                  x1={95 + offsetMm * 0.55 * Math.cos((yawDeg * Math.PI) / 180)}
                  y1={115 + offsetMm * 0.55 * Math.sin((yawDeg * Math.PI) / 180)}
                  x2="378"
                  y2={115 + parallaxShift}
                  stroke="#ef4444"
                  strokeWidth="2.2"
                />
              )}
              <text x="20" y="216" fontSize="11" fontWeight="bold" fill={isAligned ? '#047857' : '#b91c1c'}>
                {isAligned
                  ? 'Нодалды нүкте осьте тұр — фон мен нысан ығыспайды'
                  : 'Нодалды нүкте ығысқан — панорама тігістері қосарланады'}
              </text>
            </svg>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-[#0f1b4d]">
                <span>Нодалды нүкте ауытқуы (мм)</span>
                <span className="font-mono tabular-nums">{offsetMm} мм</span>
              </div>
              <input
                type="range"
                min={0}
                max={48}
                value={offsetMm}
                onChange={(e) => setOffsetMm(Number(e.target.value))}
                className="w-full accent-[#0f1b4d]"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-[#0f1b4d]">
                <span>Камераның бұрылу бұрышы (°)</span>
                <span className="font-mono tabular-nums">{yawDeg}°</span>
              </div>
              <input
                type="range"
                min={-30}
                max={30}
                value={yawDeg}
                onChange={(e) => setYawDeg(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </label>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setOffsetMm(0)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
              >
                Тіректі нодалды нүктеге дәлдеу (0 мм)
              </button>
              <button
                type="button"
                onClick={() => {
                  setOffsetMm(32);
                  setYawDeg(22);
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Паралакс ақауын көрсету
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-3">
            <svg viewBox="0 0 460 220" className="w-full h-auto">
              <rect x="0" y="0" width="460" height="220" fill="#ffffff" />
              {/* Z row */}
              <rect
                x="40"
                y="18"
                width="380"
                height="32"
                rx="6"
                fill={selectedZone === 'Z' ? '#dbeafe' : '#f1f5f9'}
                stroke={selectedZone === 'Z' ? '#2563eb' : '#94a3b8'}
                strokeWidth={selectedZone === 'Z' ? 2.5 : 1.5}
                onClick={() => setSelectedZone('Z')}
                className="cursor-pointer"
              />
              <text x="230" y="38" fontSize="12" fontWeight="bold" fill="#0f1b4d" textAnchor="middle">
                Зенит (Z) — жоғарғы аспан / төбе кадры
              </text>

              {/* +30° upper ring: 8 overlapping frames */}
              {Array.from({ length: 8 }).map((_, i) => {
                const overlapPx = Math.round((overlapPct / 100) * 44);
                const x = 40 + i * 47;
                const w = 47 + Math.min(overlapPx, 16);
                return (
                  <rect
                    key={`u-${i}`}
                    x={x}
                    y="62"
                    width={Math.min(w, 420 - x)}
                    height="40"
                    rx="4"
                    fill={selectedZone === 'upper' ? '#bbf7d0' : '#dcfce7'}
                    stroke={overlapOk ? '#059669' : '#dc2626'}
                    strokeWidth="1.5"
                    opacity={0.9}
                    onClick={() => setSelectedZone('upper')}
                    className="cursor-pointer"
                  />
                );
              })}
              <text x="230" y="86" fontSize="11" fontWeight="bold" fill="#065f46" textAnchor="middle">
                Жоғарғы қатар (+30°) · 8 кадр · қабаттасу {overlapPct}%
              </text>

              {/* -30° lower ring: 8 overlapping frames */}
              {Array.from({ length: 8 }).map((_, i) => {
                const overlapPx = Math.round((overlapPct / 100) * 44);
                const x = 40 + i * 47;
                const w = 47 + Math.min(overlapPx, 16);
                return (
                  <rect
                    key={`l-${i}`}
                    x={x}
                    y="112"
                    width={Math.min(w, 420 - x)}
                    height="40"
                    rx="4"
                    fill={selectedZone === 'lower' ? '#fed7aa' : '#ffedd5'}
                    stroke={overlapOk ? '#d97706' : '#dc2626'}
                    strokeWidth="1.5"
                    opacity={0.9}
                    onClick={() => setSelectedZone('lower')}
                    className="cursor-pointer"
                  />
                );
              })}
              <text x="230" y="136" fontSize="11" fontWeight="bold" fill="#9a3412" textAnchor="middle">
                Төменгі қатар (-30°) · 8 кадр · қабаттасу {overlapPct}%
              </text>

              {/* N row */}
              <rect
                x="40"
                y="164"
                width="380"
                height="32"
                rx="6"
                fill={selectedZone === 'N' ? '#e2e8f0' : '#f1f5f9'}
                stroke={selectedZone === 'N' ? '#0f172a' : '#94a3b8'}
                strokeWidth={selectedZone === 'N' ? 2.5 : 1.5}
                onClick={() => setSelectedZone('N')}
                className="cursor-pointer"
              />
              <text x="230" y="184" fontSize="12" fontWeight="bold" fill="#0f1b4d" textAnchor="middle">
                Надир (N) — төменгі жер / еден кадры
              </text>
            </svg>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-[#0f1b4d]">
                <span>Кадрлардың қабаттасуы (%)</span>
                <span className={`font-mono tabular-nums ${overlapOk ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {overlapPct}%
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={45}
                value={overlapPct}
                onChange={(e) => setOverlapPct(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </label>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 leading-relaxed">
              {selectedZone === 'Z' && 'Зенит (Z): төбе немесе аспан аймағы. Бұл кадр түсірілмесе, панораманың үсті қара бос аймақ болып қалады.'}
              {selectedZone === 'upper' && 'Жоғарғы белдеу (+30°): 8 кадр 360° бойынша. Microsoft ICE ортақ нүктелерді табуы үшін 20–30% қабаттасу қажет.'}
              {selectedZone === 'lower' && 'Төменгі белдеу (-30°): 8 кадр 360° бойынша. Штатив деңгейлік платформамен түзу қойылуы шарт.'}
              {selectedZone === 'N' && 'Надир (N): штатив астындағы еден немесе жер кадры. Толық сфераны тұйықтау үшін қажет.'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   3. 2.1 PRACTICAL CHECKLIST: 3D PANORAMA & QR-MARKER
   ============================================================================ */

interface ChecklistSavePayload {
  workKey: string;
  title: string;
  summaryAnswer: string;
  items: WorkAnswerItem[];
  score: number;
  earnedXp: number;
}

const CHECKLIST_ITEMS_51 = [
  '1-қадам: Қысқа фокустық қашықтық, қолмен фокустау және ақ түс балансы бекітілді',
  '2-қадам: Екі қатар + надир (N) + зенит (Z) кадрлары 20–30% қабаттасумен түсірілді',
  '3-қадам: Microsoft ICE бағдарламасында Import арқылы суреттер жүктелді',
  '4-қадам: Stitch (Spherical) және Crop (қара бос аймақты қию) орындалды',
  '5-қадам: JPG (75% сапа) немесе TIFF форматында экспортталды',
  '6-қадам: Бұлттық сілтемеден QR-код жасалып, смартфон камерасымен тексерілді',
];

export function PanoramaQRChecklist51({
  onSave,
}: {
  onSave: (payload: ChecklistSavePayload) => void;
}) {
  const [checked, setChecked] = useState<boolean[]>(() => CHECKLIST_ITEMS_51.map(() => false));
  const [saved, setSaved] = useState(false);

  const count = checked.filter(Boolean).length;
  const pct = Math.round((count / CHECKLIST_ITEMS_51.length) * 100);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <QrCode className="w-5 h-5 text-emerald-700" />
          <h3 className="text-base font-extrabold text-[#0f1b4d]">
            Практикалық жұмыс чек-парағы: 3D панорама және QR-маркер
          </h3>
        </div>
        <span className="text-xs font-mono font-bold text-slate-600 tabular-nums">
          {count}/{CHECKLIST_ITEMS_51.length} · {pct}%
        </span>
      </div>

      <div className="space-y-2">
        {CHECKLIST_ITEMS_51.map((label, idx) => (
          <label
            key={label}
            className={`flex items-start gap-3 rounded-xl border px-3 py-2.5 text-sm cursor-pointer transition-colors ${
              checked[idx]
                ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <input
              type="checkbox"
              checked={checked[idx]}
              onChange={() => {
                setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)));
                setSaved(false);
              }}
              className="mt-0.5 accent-emerald-600"
            />
            <span>{label}</span>
          </label>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-xs text-slate-500">
          Кемінде 5/6 қадамды орындағанда оқытушы тексеруіне жіберуге және +30 XP алуға болады.
        </p>
        <button
          type="button"
          disabled={count < 5}
          onClick={() => {
            setSaved(true);
            onSave({
              workKey: 'pano_qr_51',
              title: '5.1 · 3D панорама және QR-маркер чек-парағы',
              summaryAnswer: `Орындалған қадамдар: ${count}/${CHECKLIST_ITEMS_51.length} (${pct}%)`,
              items: CHECKLIST_ITEMS_51.map((q, i) => ({
                q,
                a: checked[i] ? 'Орындалды' : 'Орындалмады',
                c: 'Орындалды',
                ok: checked[i],
                xp: checked[i] ? 5 : 0,
              })),
              score: pct,
              earnedXp: count >= 5 ? 30 : 0,
            });
          }}
          className={`px-4 py-2 rounded-xl text-sm font-bold cursor-pointer transition-colors ${
            count >= 5
              ? 'bg-[#0f1b4d] text-white hover:bg-[#1e3a8a]'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          {saved ? 'Сақталды ✓' : 'Нәтижені жіберу (+30 XP)'}
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
   4. 2.2 SIMULATOR: PANOTOUR SIM (NODAL CALIBRATOR + VIRTUAL TOUR BUILDER)
   ============================================================================ */

interface SimCompletePayload {
  score: number;
  passed: boolean;
  items: WorkAnswerItem[];
}

export function PanoTourSim({
  onComplete,
}: {
  onComplete: (payload: SimCompletePayload) => void;
}) {
  const [nodalOffset, setNodalOffset] = useState(25);
  const [overlap, setOverlap] = useState(12);
  const [projection, setProjection] = useState<'Spherical' | 'Cylindrical'>('Cylindrical');
  const [exportFmt, setExportFmt] = useState<'JPG' | 'TIFF'>('JPG');
  const [link1, setLink1] = useState(false); // Кіреберіс -> Фойе
  const [link2, setLink2] = useState(false); // Фойе -> Информатика кабинеті
  const [link3, setLink3] = useState(false); // Кабинет -> Фойе (қайту нүктесі)
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  const checkAll = () => {
    const okNodal = nodalOffset <= 4;
    const okOverlap = overlap >= 20 && overlap <= 30;
    const okProj = projection === 'Spherical';
    const okFmt = exportFmt === 'TIFF';
    const okLinks = link1 && link2 && link3;

    const total =
      (okNodal ? 25 : 0) +
      (okOverlap ? 20 : 0) +
      (okProj ? 15 : 0) +
      (okFmt ? 15 : 0) +
      (okLinks ? 25 : 0);

    setScore(total);
    setSubmitted(true);
    onComplete({
      score: total,
      passed: total >= 75,
      items: [
        {
          q: 'Нодалды нүктені калибрлеу (≤ 4 мм)',
          a: `${nodalOffset} мм`,
          c: '0–4 мм (паралакс жоқ)',
          ok: okNodal,
          xp: okNodal ? 8 : 0,
        },
        {
          q: 'Кадрлардың қабаттасу пайызы',
          a: `${overlap}%`,
          c: '20–30%',
          ok: okOverlap,
          xp: okOverlap ? 6 : 0,
        },
        {
          q: '3D панорама проекциясы (ICE Stitch)',
          a: projection,
          c: 'Spherical',
          ok: okProj,
          xp: okProj ? 5 : 0,
        },
        {
          q: 'Фоторедакторда өңдеуді жалғастыруға арналған экспорт форматы',
          a: exportFmt,
          c: 'TIFF',
          ok: okFmt,
          xp: okFmt ? 5 : 0,
        },
        {
          q: 'Виртуалды турдың 3 өту нүктесі (Hotspots)',
          a: `${[link1, link2, link3].filter(Boolean).length}/3 қосылды`,
          c: '3/3 (тұйықталмаған маршрут)',
          ok: okLinks,
          xp: okLinks ? 6 : 0,
        },
      ],
    });
  };

  const reset = () => {
    setNodalOffset(25);
    setOverlap(12);
    setProjection('Cylindrical');
    setExportFmt('JPG');
    setLink1(false);
    setLink2(false);
    setLink3(false);
    setSubmitted(false);
    setScore(null);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-blue-700" />
          <h3 className="text-base font-extrabold text-[#0f1b4d]">
            PanoTour Sim: Нодалды нүкте калибраторы және виртуалды тур конструкторы
          </h3>
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0f1b4d] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Қайта бастау
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div className="text-xs font-bold text-[#0f1b4d] flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-blue-700" /> 1. Оптикалық калибрлеу
          </div>
          <label className="block space-y-1">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Нодалды нүкте ауытқуы</span>
              <span className={`font-mono ${nodalOffset <= 4 ? 'text-emerald-700' : 'text-rose-700'}`}>
                {nodalOffset} мм
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={40}
              value={nodalOffset}
              onChange={(e) => setNodalOffset(Number(e.target.value))}
              className="w-full accent-[#0f1b4d]"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Кадр қабаттасу пайызы</span>
              <span className={`font-mono ${overlap >= 20 && overlap <= 30 ? 'text-emerald-700' : 'text-amber-700'}`}>
                {overlap}%
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={45}
              value={overlap}
              onChange={(e) => setOverlap(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </label>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div className="text-xs font-bold text-[#0f1b4d] flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-violet-700" /> 2. ICE Stitch және Export
          </div>
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-700">Толық 3D панорама проекциясы:</div>
            <div className="flex gap-2">
              {(['Spherical', 'Cylindrical'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setProjection(p)}
                  className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    projection === p
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-700">
              Фоторедакторда әрі қарай өңдеуге арналған экспорт форматы:
            </div>
            <div className="flex gap-2">
              {(['JPG', 'TIFF'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setExportFmt(f)}
                  className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    exportFmt === f
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {f} {f === 'JPG' ? '(75%)' : '(макс. сапа)'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="text-xs font-bold text-[#0f1b4d] flex items-center gap-1.5">
          <Eye className="w-4 h-4 text-emerald-700" /> 3. Виртуалды тур редакторы: өту нүктелерін (Hotspots) қосу
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {[
            { label: 'Кіреберіс → Фойе', val: link1, set: setLink1 },
            { label: 'Фойе → Информатика кабинеті', val: link2, set: setLink2 },
            { label: 'Кабинет → Фойе (қайту)', val: link3, set: setLink3 },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => item.set(!item.val)}
              className={`px-3 py-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                item.val
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {item.val ? '✓ ' : '+ '}
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={checkAll}
          className="px-5 py-2.5 rounded-xl bg-[#0f1b4d] text-white text-sm font-bold hover:bg-[#1e3a8a] cursor-pointer"
        >
          Тексеру және бағалау
        </button>

        {submitted && score !== null && (
          <div
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold ${
              score >= 75
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-amber-300 bg-amber-50 text-amber-900'
            }`}
          >
            {score >= 75 ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
            Нәтиже: {score}/100 {score >= 75 ? '(Өтті · +30 XP)' : '(Қайталау қажет ≥ 75)'}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   5. 5.1 EXPLODED-VIEW PIPELINE INSPECTOR: VR/AR & 3D PANORAMA SYSTEM
   ============================================================================ */

export function VRARPipelineInspector3D({
  activeId,
  onSelect,
}: {
  activeId: string;
  onSelect: (hs: HotspotSpec) => void;
}) {
  const [exploded, setExploded] = useState(true);
  const [parallaxFault, setParallaxFault] = useState(false);

  const layers = [
    { hs: LESSON51_HOTSPOTS[0], fill: '#eff6ff', stroke: parallaxFault ? '#dc2626' : '#2563eb', tag: 'FishEye · Нодалды нүкте' },
    { hs: LESSON51_HOTSPOTS[1], fill: '#f5f3ff', stroke: '#7c3aed', tag: 'ICE · HDR' },
    { hs: LESSON51_HOTSPOTS[2], fill: '#ecfdf5', stroke: '#059669', tag: 'Hotspots · Граф' },
    { hs: LESSON51_HOTSPOTS[3], fill: '#fffbeb', stroke: '#d97706', tag: 'HMD · CAVE · 140°/180°' },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-600">
          VR/AR және 3D панорама аппараттық-бағдарламалық жүйесі (4 түйін)
        </span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            className="px-3 py-1 rounded-lg text-xs font-semibold border border-slate-200 bg-white text-[#0f1b4d] hover:bg-slate-50 cursor-pointer"
          >
            {exploded ? 'Жиыстыру' : 'Бөлшектеу (Exploded)'}
          </button>
          <button
            type="button"
            onClick={() => setParallaxFault((v) => !v)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
              parallaxFault
                ? 'border-rose-500 bg-rose-50 text-rose-800'
                : 'border-emerald-300 bg-emerald-50 text-emerald-800'
            }`}
          >
            {parallaxFault ? 'Ақау: Паралакс (қызыл)' : 'Нодалды лазер (жасыл)'}
          </button>
        </div>
      </div>

      <svg viewBox="0 0 640 270" className="w-full h-auto rounded-xl border border-slate-200 bg-white">
        <rect x="0" y="0" width="640" height="270" fill="#ffffff" />
        {/* Data flow line connecting 4 nodes */}
        <line
          x1="90"
          y1="135"
          x2="550"
          y2="135"
          stroke={parallaxFault ? '#dc2626' : '#10b981'}
          strokeWidth="3"
          strokeDasharray="7 5"
        />

        {layers.map((layer, idx) => {
          const isActive = activeId === layer.hs.id;
          const x = exploded ? 26 + idx * 150 : 75 + idx * 122;
          const y = exploded ? 56 + (idx % 2 === 0 ? 0 : 28) : 70;
          return (
            <g
              key={layer.hs.id}
              onClick={() => onSelect(layer.hs)}
              className="cursor-pointer"
            >
              <rect
                x={x}
                y={y}
                width="136"
                height="136"
                rx="14"
                fill={layer.fill}
                stroke={isActive ? '#0f1b4d' : layer.stroke}
                strokeWidth={isActive ? 3.2 : 1.8}
              />
              <text x={x + 68} y={y + 34} fontSize="11" fontWeight="bold" fill={layer.stroke} textAnchor="middle">
                Түйін {idx + 1}
              </text>
              <text x={x + 68} y={y + 62} fontSize="11" fontWeight="bold" fill="#0f1b4d" textAnchor="middle">
                {layer.hs.title.replace(/^\d+\.\s*/, '').split(' ').slice(0, 2).join(' ')}
              </text>
              <text x={x + 68} y={y + 80} fontSize="10" fill="#334155" textAnchor="middle">
                {layer.hs.title.replace(/^\d+\.\s*/, '').split(' ').slice(2).join(' ')}
              </text>
              <rect x={x + 12} y={y + 100} width="112" height="22" rx="6" fill="#ffffff" stroke={layer.stroke} strokeWidth="1" />
              <text x={x + 68} y={y + 115} fontSize="9.5" fontWeight="bold" fill={layer.stroke} textAnchor="middle">
                {layer.tag}
              </text>
            </g>
          );
        })}

        <text x="320" y="250" fontSize="11" fontWeight="bold" fill={parallaxFault ? '#b91c1c' : '#047857'} textAnchor="middle">
          {parallaxFault
            ? 'Оптикалық түйінде нодалды нүкте ауытқыған — паралакс бұрышы пайда болды!'
            : 'Жасыл лазерлік ось дәл қиылысып тұр — барлық 4 түйін үйлесімді жұмыс істейді.'}
        </text>
      </svg>
    </div>
  );
}
