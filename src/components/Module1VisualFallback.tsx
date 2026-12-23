import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CheckCircle2, Eye, RotateCcw, ShieldAlert, ShieldCheck, Sparkles, Zap } from 'lucide-react';

interface Module1VisualFallbackProps {
  lessonIndex: number; // 0 => 1.1, 1 => 1.2
  alreadyAwarded: boolean;
  canAward: boolean;
  onAwardXp: () => void;
}

type LightingMode = 'side' | 'glare' | 'dark';
type CameraPreset = 'iso' | 'eye' | 'power';

const _targetVec = new THREE.Vector3();
const _camPosVec = new THREE.Vector3();

function buildScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 320);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 320);

    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(24, 24, 464, 34);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('DigitalPed Lab · ЭРГОНОМИКА 3D', 38, 47);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 74, 220, 214);
    ctx.strokeRect(262, 74, 226, 214);

    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('ҚАЛЫП ЕРЕЖЕСІ:', 40, 108);
    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#bae6fd';
    ctx.fillText('• Монитор: 50–70 см', 40, 140);
    ctx.fillText('• Көз деңгейі: 0°..–15°', 40, 168);
    ctx.fillText('• Тізе & шынтақ: 90°', 40, 196);
    ctx.fillText('• 20-20-20 көз үзілісі', 40, 224);
    ctx.fillText('• Бүйірлік жарық', 40, 252);

    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.arc(375, 168, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#064e3b';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('20-20-20', 375, 175);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '13px sans-serif';
    ctx.fillText('Әр 45 мин · 5–10 мин демалыс', 375, 248);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function Ergonomics3DStand({
  alreadyAwarded,
  canAward,
  onAwardXp,
}: {
  alreadyAwarded: boolean;
  canAward: boolean;
  onAwardXp: () => void;
}) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [distanceCm, setDistanceCm] = useState(40);
  const [monitorHeightCm, setMonitorHeightCm] = useState(-8);
  const [kneeAngleDeg, setKneeAngleDeg] = useState(76);
  const [lightingMode, setLightingMode] = useState<LightingMode>('glare');
  const [upsSafe, setUpsSafe] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('iso');

  const paramsRef = useRef({
    distanceCm,
    monitorHeightCm,
    kneeAngleDeg,
    lightingMode,
    upsSafe,
    cameraPreset,
  });

  const requestRenderRef = useRef<(() => void) | null>(null);
  const transitionActiveRef = useRef(false);

  const scoreInfo = useMemo(() => {
    const distOk = distanceCm >= 50 && distanceCm <= 70;
    const heightOk = monitorHeightCm >= -2 && monitorHeightCm <= 5;
    const angleOk = kneeAngleDeg >= 85 && kneeAngleDeg <= 98;
    const lightOk = lightingMode === 'side';
    const powerOk = upsSafe;

    let score = 0;
    if (distOk) score += 22;
    else if (distanceCm >= 45 && distanceCm <= 78) score += 10;

    if (heightOk) score += 22;
    else if (monitorHeightCm >= -5 && monitorHeightCm <= 8) score += 10;

    if (angleOk) score += 20;
    else if (kneeAngleDeg >= 80 && kneeAngleDeg <= 105) score += 10;

    if (lightOk) score += 18;
    if (powerOk) score += 18;

    return {
      score,
      distOk,
      heightOk,
      angleOk,
      lightOk,
      powerOk,
      ready: score >= 90,
    };
  }, [distanceCm, monitorHeightCm, kneeAngleDeg, lightingMode, upsSafe]);

  useEffect(() => {
    paramsRef.current = {
      distanceCm,
      monitorHeightCm,
      kneeAngleDeg,
      lightingMode,
      upsSafe,
      cameraPreset,
    };
    transitionActiveRef.current = true;
    requestRenderRef.current?.();
  }, [distanceCm, monitorHeightCm, kneeAngleDeg, lightingMode, upsSafe, cameraPreset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0c1738');
    scene.fog = new THREE.Fog('#0c1738', 7, 18);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 40);
    camera.position.set(2.3, 1.75, 2.7);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 1.4;
    controls.maxDistance = 5.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.target.set(0, 0.92, 0.1);

    let manualOverride = false;
    const onControlStart = () => {
      manualOverride = true;
      transitionActiveRef.current = false;
    };
    controls.addEventListener('start', onControlStart);

    // 3-Point Lighting
    const hemiLight = new THREE.HemisphereLight('#bae6fd', '#1e293b', 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fff7ed', 1.65);
    keyLight.position.set(-2.5, 3.8, 2.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -2.5;
    keyLight.shadow.camera.right = 2.5;
    keyLight.shadow.camera.top = 2.5;
    keyLight.shadow.camera.bottom = -2.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#60a5fa', 0.6);
    rimLight.position.set(2.5, 2.0, -2.5);
    scene.add(rimLight);

    // Track disposables cleanly
    const disposables: { dispose: () => void }[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      disposables.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      disposables.push(m);
      return m;
    };

    // Floor & subtle grid
    const floorMat = trackMat(
      new THREE.MeshStandardMaterial({ color: '#16244d', roughness: 0.85, metalness: 0.08 })
    );
    const floor = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(14, 14)), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const gridHelper = new THREE.GridHelper(10, 20, '#38bdf8', '#1e3a8a');
    gridHelper.position.y = 0.005;
    scene.add(gridHelper);

    // Desk Group (composite multi-part)
    const deskGroup = new THREE.Group();
    const woodMat = trackMat(
      new THREE.MeshStandardMaterial({ color: '#d4a373', roughness: 0.65, metalness: 0.05 })
    );
    const steelMat = trackMat(
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.3, metalness: 0.85 })
    );
    const deskTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 0.05, 0.82)), woodMat);
    deskTop.position.set(0, 0.74, -0.1);
    deskTop.castShadow = true;
    deskTop.receiveShadow = true;
    deskGroup.add(deskTop);

    [
      [-0.68, -0.42],
      [0.68, -0.42],
      [-0.68, 0.22],
      [0.68, 0.22],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 14)), steelMat);
      leg.position.set(lx, 0.36, lz);
      leg.castShadow = true;
      deskGroup.add(leg);
    });

    // Keyboard & Mouse on desk
    const kbMat = trackMat(new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.45, metalness: 0.2 }));
    const keyboard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.02, 0.16)), kbMat);
    keyboard.position.set(-0.04, 0.775, 0.13);
    keyboard.castShadow = true;
    deskGroup.add(keyboard);

    const mouseMesh = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.025, 0.04, 6, 12)), kbMat);
    mouseMesh.rotation.x = Math.PI / 2;
    mouseMesh.position.set(0.3, 0.775, 0.13);
    deskGroup.add(mouseMesh);

    // Surge Protector & UPS under/on side of desk
    const upsGroup = new THREE.Group();
    const upsBodyMat = trackMat(new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.4, metalness: 0.4 }));
    const upsBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.055, 0.1)), upsBodyMat);
    upsBody.position.set(0.54, 0.028, -0.25);
    upsBody.castShadow = true;
    upsGroup.add(upsBody);

    const upsLedMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#ef4444',
        emissive: '#ef4444',
        emissiveIntensity: 1.8,
        roughness: 0.2,
      })
    );
    const upsLed = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.014, 12, 12)), upsLedMat);
    upsLed.position.set(0.64, 0.058, -0.25);
    upsGroup.add(upsLed);
    deskGroup.add(upsGroup);

    scene.add(deskGroup);

    // Monitor Composite Group (moves by distance and height)
    const monitorAssembly = new THREE.Group();
    monitorAssembly.position.set(0, 0.765, -0.28);

    const standBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.28, 0.018, 0.2)), steelMat);
    standBase.position.y = 0.009;
    standBase.castShadow = true;
    monitorAssembly.add(standBase);

    const standNeck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.026, 0.34, 16)), steelMat);
    standNeck.position.set(0, 0.17, -0.04);
    standNeck.castShadow = true;
    monitorAssembly.add(standNeck);

    const screenHead = new THREE.Group();
    screenHead.position.set(0, 0.36, 0);

    const bezelMat = trackMat(new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.32, metalness: 0.6 }));
    const bezel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.7, 0.41, 0.026)), bezelMat);
    bezel.castShadow = true;
    screenHead.add(bezel);

    const screenTex = buildScreenTexture();
    disposables.push(screenTex);
    const screenMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: screenTex,
        emissiveMap: screenTex,
        emissive: new THREE.Color('#ffffff'),
        emissiveIntensity: 0.45,
        roughness: 0.18,
      })
    );
    const screenFace = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.66, 0.37)), screenMat);
    screenFace.position.z = 0.014;
    screenHead.add(screenFace);

    // Glare overlay mesh (visible when lightingMode === 'glare')
    const glareMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: '#fef08a',
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    const glarePlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(0.64, 0.35)), glareMat);
    glarePlane.position.z = 0.016;
    screenHead.add(glarePlane);

    monitorAssembly.add(screenHead);
    scene.add(monitorAssembly);

    // Ergonomic Chair + Posture Mannequin Guide
    const chairGroup = new THREE.Group();
    chairGroup.position.set(0, 0, 0.56);

    const wheelBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.26, 0.28, 0.04, 16)), steelMat);
    wheelBase.position.y = 0.04;
    chairGroup.add(wheelBase);

    const gasLift = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.032, 0.38, 14)), steelMat);
    gasLift.position.y = 0.25;
    chairGroup.add(gasLift);

    const cushionMat = trackMat(
      new THREE.MeshStandardMaterial({ color: '#1d4ed8', roughness: 0.72, metalness: 0.08 })
    );
    const seatPan = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.06, 0.44)), cushionMat);
    seatPan.position.y = 0.45;
    seatPan.castShadow = true;
    chairGroup.add(seatPan);

    const backrestPivot = new THREE.Group();
    backrestPivot.position.set(0, 0.48, 0.2);
    const backrest = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.5, 0.055)), cushionMat);
    backrest.position.y = 0.25;
    backrest.castShadow = true;
    backrestPivot.add(backrest);
    chairGroup.add(backrestPivot);

    // Stylized Posture Indicator Silhouette (head & spine alignment)
    const postureMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#22c55e',
        emissive: '#16a34a',
        emissiveIntensity: 0.3,
        roughness: 0.35,
      })
    );
    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 0.49, 0.05);
    const torso = new THREE.Mesh(trackGeo(new THREE.CapsuleGeometry(0.09, 0.34, 8, 14)), postureMat);
    torso.position.y = 0.25;
    torso.castShadow = true;
    torsoPivot.add(torso);

    const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.1, 18, 18)), postureMat);
    head.position.set(0, 0.56, -0.02);
    head.castShadow = true;
    torsoPivot.add(head);
    chairGroup.add(torsoPivot);

    scene.add(chairGroup);

    // Sightline laser guide from eye level to screen center
    const sightLineGeo = trackGeo(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 1.08, 0.54),
      new THREE.Vector3(0, 1.12, -0.28),
    ]));
    const sightLineMat = trackMat(new THREE.LineBasicMaterial({ color: '#38bdf8' }));
    const sightLine = new THREE.Line(sightLineGeo, sightLineMat);
    scene.add(sightLine);

    // Desk Lamp (side light visual)
    const lampGroup = new THREE.Group();
    lampGroup.position.set(-0.56, 0.765, -0.18);
    const lampBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.08, 0.02, 16)), steelMat);
    lampGroup.add(lampBase);
    const lampArm = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.014, 0.36, 12)), steelMat);
    lampArm.position.y = 0.18;
    lampGroup.add(lampArm);
    const lampShadeMat = trackMat(new THREE.MeshStandardMaterial({ color: '#e2e8f0', emissive: '#fef08a', emissiveIntensity: 0.5 }));
    const lampShade = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.08, 0.1, 16)), lampShadeMat);
    lampShade.position.set(0.06, 0.36, 0);
    lampShade.rotation.z = -0.5;
    lampGroup.add(lampShade);
    scene.add(lampGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Coalesced on-demand renderer with smooth exponential damping
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        const st = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        const p = paramsRef.current;

        // Targets from ergonomic controls
        const eyeZ = 0.54;
        const targetMonZ = eyeZ - p.distanceCm / 100; // 50..70cm -> z ~ -0.16..+0.04
        const targetHeadY = 0.36 + p.monitorHeightCm / 100;
        const targetBackTilt = THREE.MathUtils.degToRad((p.kneeAngleDeg - 90) * 0.7);
        const postureGood =
          p.distanceCm >= 50 &&
          p.distanceCm <= 70 &&
          p.monitorHeightCm >= -2 &&
          p.monitorHeightCm <= 5 &&
          p.kneeAngleDeg >= 85 &&
          p.kneeAngleDeg <= 98;

        monitorAssembly.position.z = THREE.MathUtils.damp(monitorAssembly.position.z, targetMonZ, 9, dt);
        screenHead.position.y = THREE.MathUtils.damp(screenHead.position.y, targetHeadY, 9, dt);
        backrestPivot.rotation.x = THREE.MathUtils.damp(backrestPivot.rotation.x, targetBackTilt, 9, dt);
        torsoPivot.rotation.x = THREE.MathUtils.damp(
          torsoPivot.rotation.x,
          p.distanceCm < 46 ? -0.18 : targetBackTilt * 0.55,
          9,
          dt
        );

        // Update posture color
        postureMat.color.set(postureGood ? '#22c55e' : '#f59e0b');
        postureMat.emissive.set(postureGood ? '#16a34a' : '#d97706');

        // Update lighting & glare
        if (p.lightingMode === 'side') {
          keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, 1.75, 8, dt);
          hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, 0.85, 8, dt);
          glareMat.opacity = THREE.MathUtils.damp(glareMat.opacity, 0, 10, dt);
          lampShadeMat.emissiveIntensity = 0.85;
        } else if (p.lightingMode === 'glare') {
          keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, 2.1, 8, dt);
          hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, 0.9, 8, dt);
          glareMat.opacity = THREE.MathUtils.damp(glareMat.opacity, 0.42, 10, dt);
          lampShadeMat.emissiveIntensity = 0.25;
        } else {
          keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, 0.32, 8, dt);
          hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, 0.22, 8, dt);
          glareMat.opacity = THREE.MathUtils.damp(glareMat.opacity, 0.08, 10, dt);
          lampShadeMat.emissiveIntensity = 0.1;
        }

        // UPS LED
        upsLedMat.color.set(p.upsSafe ? '#10b981' : '#ef4444');
        upsLedMat.emissive.set(p.upsSafe ? '#10b981' : '#ef4444');

        // Sightline update
        const posArr = sightLineGeo.attributes.position as THREE.BufferAttribute;
        posArr.setXYZ(0, 0, 1.04, 0.52);
        posArr.setXYZ(1, 0, 0.765 + screenHead.position.y, monitorAssembly.position.z + 0.02);
        posArr.needsUpdate = true;

        // Smooth camera preset transition if not manually dragging
        let camMoving = false;
        if (transitionActiveRef.current && !manualOverride) {
          if (p.cameraPreset === 'iso') {
            _camPosVec.set(2.25, 1.72, 2.65);
            _targetVec.set(0, 0.92, 0.08);
          } else if (p.cameraPreset === 'eye') {
            _camPosVec.set(1.45, 1.15, 0.22);
            _targetVec.set(0, 1.05, 0.08);
          } else {
            _camPosVec.set(1.35, 0.65, 0.65);
            _targetVec.set(0.54, 0.12, -0.22);
          }
          camera.position.lerp(_camPosVec, 1 - Math.exp(-7 * dt));
          controls.target.lerp(_targetVec, 1 - Math.exp(-7 * dt));
          if (camera.position.distanceTo(_camPosVec) > 0.02) camMoving = true;
          else transitionActiveRef.current = false;
        }

        controls.update();
        renderer.render(scene, camera);

        const settled =
          Math.abs(monitorAssembly.position.z - targetMonZ) < 0.002 &&
          Math.abs(screenHead.position.y - targetHeadY) < 0.002 &&
          !camMoving;

        const done = () => {
          renderBusy = false;
          if (renderDirty || !settled) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    requestRenderRef.current = requestRender;
    const onOrbitChange = () => requestRender();
    controls.addEventListener('change', onOrbitChange);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    // Initial render
    requestRender();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onOrbitChange);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      envTex.dispose();
      renderer.dispose();
      requestRenderRef.current = null;
    };
  }, []);

  const handleApplyPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    transitionActiveRef.current = true;
    requestRenderRef.current?.();
  };

  const handleResetOptimal = () => {
    setDistanceCm(60);
    setMonitorHeightCm(0);
    setKneeAngleDeg(90);
    setLightingMode('side');
    setUpsSafe(true);
    handleApplyPreset('iso');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.95fr] gap-5 items-start">
      {/* Left 3D Viewport */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold text-[#526291]">
            1.1-сабақ · 3D Жұмыс орны (тінтуірмен айналдырыңыз)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'iso', label: 'Жалпы 3D' },
                { id: 'eye', label: 'Көз деңгейі' },
                { id: 'power', label: 'Электр торабы' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => handleApplyPreset(btn.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  cameraPreset === btn.id
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-[#0f1b4d] border-blue-200 hover:bg-blue-50'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={mountRef}
          className="w-full h-[380px] sm:h-[430px] rounded-2xl overflow-hidden border border-blue-200 bg-[#0c1738] shadow-inner"
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className={`rounded-xl p-2.5 border ${scoreInfo.distOk ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
            <div className="font-bold">Қашықтық</div>
            <div className="tabular-nums font-extrabold">{distanceCm} см (50–70)</div>
          </div>
          <div className={`rounded-xl p-2.5 border ${scoreInfo.heightOk ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
            <div className="font-bold">Экран биіктігі</div>
            <div className="tabular-nums font-extrabold">{monitorHeightCm >= 0 ? `+${monitorHeightCm}` : monitorHeightCm} см</div>
          </div>
          <div className={`rounded-xl p-2.5 border ${scoreInfo.angleOk ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
            <div className="font-bold">Тізе/арқа</div>
            <div className="tabular-nums font-extrabold">{kneeAngleDeg}° (~90°)</div>
          </div>
          <div className={`rounded-xl p-2.5 border ${scoreInfo.powerOk ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}`}>
            <div className="font-bold">Электр қорғау</div>
            <div className="font-extrabold">{upsSafe ? 'Желі сүзгісі ✓' : 'Қосылмаған'}</div>
          </div>
        </div>
      </div>

      {/* Right Ergonomics & Safety Control Panel */}
      <div className="rounded-2xl border border-blue-200/80 bg-[#f7fbff] p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-[#0f1b4d]">
            Эргономика және қауіпсіздік реттегіші
          </h3>
          <span
            className={`text-xs font-extrabold px-2.5 py-1 rounded-lg tabular-nums ${
              scoreInfo.ready
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {scoreInfo.score}%
          </span>
        </div>

        <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              scoreInfo.ready ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
            style={{ width: `${scoreInfo.score}%` }}
          />
        </div>

        <div className="space-y-3 text-xs">
          <label className="block space-y-1">
            <div className="flex justify-between font-bold text-[#0f1b4d]">
              <span>Мониторға дейінгі қашықтық:</span>
              <span className="tabular-nums text-blue-700">{distanceCm} см</span>
            </div>
            <input
              type="range"
              min={35}
              max={90}
              value={distanceCm}
              onChange={(e) => setDistanceCm(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between font-bold text-[#0f1b4d]">
              <span>Монитордың көз деңгейінен ауытқуы:</span>
              <span className="tabular-nums text-blue-700">{monitorHeightCm} см</span>
            </div>
            <input
              type="range"
              min={-12}
              max={12}
              value={monitorHeightCm}
              onChange={(e) => setMonitorHeightCm(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </label>

          <label className="block space-y-1">
            <div className="flex justify-between font-bold text-[#0f1b4d]">
              <span>Орындық / арқа және тізе бұрышы:</span>
              <span className="tabular-nums text-blue-700">{kneeAngleDeg}°</span>
            </div>
            <input
              type="range"
              min={72}
              max={115}
              value={kneeAngleDeg}
              onChange={(e) => setKneeAngleDeg(Number(e.target.value))}
              className="w-full accent-blue-600"
            />
          </label>

          <div className="space-y-1.5">
            <div className="font-bold text-[#0f1b4d]">Бөлме жарықтандыруы:</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'side', label: 'Сол бүйірден' },
                  { id: 'glare', label: 'Шағылыс бар' },
                  { id: 'dark', label: 'Қараңғы бөлме' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setLightingMode(m.id)}
                  className={`px-2 py-2 rounded-xl font-bold border text-[11px] cursor-pointer ${
                    lightingMode === m.id
                      ? 'bg-[#c99142]/20 border-[#c99142] text-[#5c3906]'
                      : 'bg-white border-blue-200 text-[#0f1b4d]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setUpsSafe((v) => !v)}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border font-bold cursor-pointer ${
              upsSafe
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-white border-rose-200 text-rose-800'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Zap className="w-4 h-4 shrink-0" />
              <span>Қорғалған желі сүзгісі / Жерге қосу</span>
            </span>
            <span>{upsSafe ? 'Қосулы ✓' : 'Өшірулі'}</span>
          </button>
        </div>

        <div className="rounded-xl bg-white border border-blue-100 p-3 text-xs text-slate-700 leading-relaxed">
          <div className="font-bold text-[#0f1b4d] mb-1 inline-flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-blue-600" />
            <span>«20-20-20» ережесі және электр қауіпсіздігі</span>
          </div>
          <p>
            Оңтайлы күй: монитор көзден 50–70 см, жоғарғы жиегі көз деңгейінде, бүйірлік жарық және
            жерге тұйықталған желі сүзгісі. Әр 20 минут сайын 20 секунд 6 м қашықтыққа қараңыз.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={handleResetOptimal}
            className="tk-btn text-xs !py-2 !px-3"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Эталон қалпын көрсету</span>
          </button>

          <button
            type="button"
            disabled={!scoreInfo.ready || !canAward || alreadyAwarded}
            onClick={onAwardXp}
            className="tk-btn tk-btn-primary text-xs !py-2 !px-3.5 flex-1 disabled:opacity-55"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>
              {alreadyAwarded
                ? '3D стенд аяқталды (+25 XP)'
                : scoreInfo.ready
                ? 'Нәтижені бекіту (+25 XP)'
                : '90%+ деңгейіне баптаңыз'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

type AttackKind = 'phishing' | 'bruteforce' | 'wifi';

function CyberDefenseStand({
  alreadyAwarded,
  canAward,
  onAwardXp,
}: {
  alreadyAwarded: boolean;
  canAward: boolean;
  onAwardXp: () => void;
}) {
  const [strongPwd, setStrongPwd] = useState(false);
  const [twoFa, setTwoFa] = useState(false);
  const [urlCheck, setUrlCheck] = useState(false);
  const [httpsEnc, setHttpsEnc] = useState(true);
  const [attackKind, setAttackKind] = useState<AttackKind>('phishing');
  const [blockedAttacks, setBlockedAttacks] = useState<Record<AttackKind, boolean>>({
    phishing: false,
    bruteforce: false,
    wifi: false,
  });
  const [packetPhase, setPacketPhase] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setPacketPhase((p) => (p + 1) % 100);
    }, 45);
    return () => window.clearInterval(id);
  }, []);

  const defenseScore =
    (strongPwd ? 25 : 0) + (twoFa ? 25 : 0) + (urlCheck ? 25 : 0) + (httpsEnc ? 25 : 0);

  const isAttackBlocked =
    (attackKind === 'phishing' && urlCheck && twoFa) ||
    (attackKind === 'bruteforce' && strongPwd && twoFa) ||
    (attackKind === 'wifi' && httpsEnc && twoFa);

  const handleLaunchAttack = (kind: AttackKind) => {
    setAttackKind(kind);
    const ok =
      (kind === 'phishing' && urlCheck && twoFa) ||
      (kind === 'bruteforce' && strongPwd && twoFa) ||
      (kind === 'wifi' && httpsEnc && twoFa);
    if (ok) {
      setBlockedAttacks((prev) => ({ ...prev, [kind]: true }));
    }
  };

  const allLayersOn = defenseScore === 100;
  const packetX = isAttackBlocked
    ? 60 + Math.min(packetPhase * 2.1, 185)
    : 60 + (packetPhase * 3.8) % 390;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.95fr] gap-5 items-start">
      {/* Left Animated Defense Diagram */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#526291]">
            1.2-сабақ · Киберқауіпсіздік және қорғаныс анимациясы
          </span>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'phishing', label: 'Фишинг шабуылы' },
                { id: 'bruteforce', label: 'Құпия сөзді бұзу' },
                { id: 'wifi', label: 'Ашық Wi-Fi тыңдау' },
              ] as const
            ).map((atk) => (
              <button
                key={atk.id}
                type="button"
                onClick={() => handleLaunchAttack(atk.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                  attackKind === atk.id
                    ? 'bg-rose-600 text-white border-rose-600'
                    : 'bg-white text-[#0f1b4d] border-blue-200 hover:bg-rose-50'
                }`}
              >
                {atk.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-blue-200 bg-[#0b1536] p-4 overflow-x-auto">
          <svg
            viewBox="0 0 560 260"
            className="w-full h-auto min-w-[440px]"
            role="img"
            aria-label="Киберқорғаныс қабаттары анимациясы"
          >
            {/* Grid lines */}
            <line x1="65" y1="130" x2="485" y2="130" stroke="#334155" strokeWidth="4" strokeDasharray="6 6" />

            {/* Attacker Source */}
            <rect x="18" y="88" width="90" height="84" rx="14" fill="#1e293b" stroke="#f43f5e" strokeWidth="2.5" />
            <text x="63" y="122" textAnchor="middle" fill="#fda4af" fontSize="12" fontWeight="700">
              Қауіп көзі
            </text>
            <text x="63" y="142" textAnchor="middle" fill="#f8fafc" fontSize="11">
              {attackKind === 'phishing'
                ? 'Жалған URL'
                : attackKind === 'bruteforce'
                ? 'Брутфорс'
                : 'Sniffer Wi-Fi'}
            </text>

            {/* Layer 1: URL & Phishing Filter */}
            <rect
              x="150"
              y="55"
              width="78"
              height="150"
              rx="14"
              fill={urlCheck ? '#064e3b' : '#1e293b'}
              stroke={urlCheck ? '#34d399' : '#64748b'}
              strokeWidth="2.5"
            />
            <text x="189" y="116" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="700">
              URL
            </text>
            <text x="189" y="135" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="700">
              Сүзгісі
            </text>
            <text x="189" y="156" textAnchor="middle" fill={urlCheck ? '#6ee7b7' : '#94a3b8'} fontSize="10">
              {urlCheck ? 'ҚОСУЛЫ' : 'ӨШІРУЛІ'}
            </text>

            {/* Layer 2: 2FA + Strong Password */}
            <rect
              x="256"
              y="55"
              width="86"
              height="150"
              rx="14"
              fill={twoFa && strongPwd ? '#064e3b' : '#1e293b'}
              stroke={twoFa && strongPwd ? '#34d399' : '#f59e0b'}
              strokeWidth="2.5"
            />
            <text x="299" y="114" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="700">
              2FA + Күшті
            </text>
            <text x="299" y="133" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="700">
              Құпия сөз
            </text>
            <text
              x="299"
              y="156"
              textAnchor="middle"
              fill={twoFa && strongPwd ? '#6ee7b7' : '#fcd34d'}
              fontSize="10"
            >
              {twoFa && strongPwd ? 'ҚОРҒАУЛЫ' : 'ОСАЛ'}
            </text>

            {/* Layer 3: HTTPS / AES */}
            <rect
              x="368"
              y="55"
              width="74"
              height="150"
              rx="14"
              fill={httpsEnc ? '#0c4a6e' : '#1e293b'}
              stroke={httpsEnc ? '#38bdf8' : '#64748b'}
              strokeWidth="2.5"
            />
            <text x="405" y="120" textAnchor="middle" fill="#e0f2fe" fontSize="11" fontWeight="700">
              HTTPS
            </text>
            <text x="405" y="140" textAnchor="middle" fill="#7dd3fc" fontSize="10">
              Шифрлау
            </text>

            {/* User Vault */}
            <rect
              x="462"
              y="88"
              width="82"
              height="84"
              rx="14"
              fill={isAttackBlocked ? '#065f46' : '#7f1d1d'}
              stroke={isAttackBlocked ? '#34d399' : '#fb7185'}
              strokeWidth="2.5"
            />
            <text x="503" y="124" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">
              Аккаунт
            </text>
            <text x="503" y="145" textAnchor="middle" fill="#e2e8f0" fontSize="10">
              {isAttackBlocked ? 'Қауіпсіз ✓' : 'Қауіп бар!'}
            </text>

            {/* Animated Packet */}
            <circle
              cx={packetX}
              cy="130"
              r="9"
              fill={isAttackBlocked ? '#34d399' : '#fb7185'}
            />
          </svg>
        </div>

        <div
          className={`rounded-xl px-4 py-3 border text-xs font-semibold flex items-center gap-2 ${
            isAttackBlocked
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {isAttackBlocked ? (
            <>
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Шабуыл сәтті тойтарылды! Белсенді қорғаныс қабаттары деректерді сақтап қалды.</span>
            </>
          ) : (
            <>
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Қауіп өтіп кетті! Оң жақтағы тиісті қорғаныс тетіктерін іске қосыңыз.</span>
            </>
          )}
        </div>
      </div>

      {/* Right Control Panel */}
      <div className="rounded-2xl border border-blue-200/80 bg-[#f7fbff] p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-[#0f1b4d]">Қорғаныс қабаттарын баптау</h3>
          <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-blue-100 text-blue-800 tabular-nums">
            {defenseScore}%
          </span>
        </div>

        <div className="space-y-2 text-xs">
          {[
            {
              label: '1. Күшті құпия сөз (12+ әріп, сан, таңба)',
              val: strongPwd,
              toggle: () => setStrongPwd((v) => !v),
            },
            {
              label: '2. Екі факторлы аутентификация (2FA)',
              val: twoFa,
              toggle: () => setTwoFa((v) => !v),
            },
            {
              label: '3. Домен мен фишинг-сілтемені тексеру',
              val: urlCheck,
              toggle: () => setUrlCheck((v) => !v),
            },
            {
              label: '4. HTTPS / TLS деректерді шифрлау',
              val: httpsEnc,
              toggle: () => setHttpsEnc((v) => !v),
            },
          ].map((row) => (
            <button
              key={row.label}
              type="button"
              onClick={row.toggle}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border font-bold text-left cursor-pointer ${
                row.val
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-white border-blue-200 text-[#0f1b4d]'
              }`}
            >
              <span>{row.label}</span>
              <span className="shrink-0">{row.val ? 'Қосулы ✓' : 'Қосу'}</span>
            </button>
          ))}
        </div>

        <div className="rounded-xl bg-white border border-blue-100 p-3 text-xs text-slate-700 space-y-1">
          <div className="font-bold text-[#0f1b4d]">Тексерілген шабуылдар:</div>
          <div className="flex flex-wrap gap-2">
            <span className={blockedAttacks.phishing ? 'text-emerald-700 font-bold' : 'text-slate-500'}>
              • Фишинг {blockedAttacks.phishing ? '✓' : '○'}
            </span>
            <span className={blockedAttacks.bruteforce ? 'text-emerald-700 font-bold' : 'text-slate-500'}>
              • Брутфорс {blockedAttacks.bruteforce ? '✓' : '○'}
            </span>
            <span className={blockedAttacks.wifi ? 'text-emerald-700 font-bold' : 'text-slate-500'}>
              • Wi-Fi {blockedAttacks.wifi ? '✓' : '○'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setStrongPwd(false);
              setTwoFa(false);
              setUrlCheck(false);
              setHttpsEnc(true);
            }}
            className="tk-btn text-xs !py-2 !px-3"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Қайта бастау</span>
          </button>

          <button
            type="button"
            disabled={!allLayersOn || !canAward || alreadyAwarded}
            onClick={onAwardXp}
            className="tk-btn tk-btn-primary text-xs !py-2 !px-3.5 flex-1 disabled:opacity-55"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>
              {alreadyAwarded
                ? 'Анимация аяқталды (+25 XP)'
                : allLayersOn
                ? 'Нәтижені бекіту (+25 XP)'
                : 'Барлық 4 қорғанысты қосыңыз'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function Module1VisualFallback({
  lessonIndex,
  alreadyAwarded,
  canAward,
  onAwardXp,
}: Module1VisualFallbackProps) {
  if (lessonIndex === 1) {
    return (
      <CyberDefenseStand
        alreadyAwarded={alreadyAwarded}
        canAward={canAward}
        onAwardXp={onAwardXp}
      />
    );
  }
  return (
    <Ergonomics3DStand
      alreadyAwarded={alreadyAwarded}
      canAward={canAward}
      onAwardXp={onAwardXp}
    />
  );
}
