import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Lightformer,
  useGLTF,
} from '@react-three/drei';
import * as THREE from 'three';
import { TRIM_PRESETS } from '../data/carSpecs';
import type {
  CameraPreset,
  PaintPreset,
  ScrollStateRef,
  TrimFinish,
} from '../types/scene';

const MODEL_PATH = '/models/car.glb';
const DRACO_PATH = '/draco/';

interface Scene3DProps {
  scrollRef: React.MutableRefObject<ScrollStateRef>;
  paint: PaintPreset;
  trimFinish: TrimFinish;
  cameraPreset: CameraPreset;
  onModelLoaded?: () => void;
}

const WHEEL_GROUP_NAMES = new Set(['wheel_fl', 'wheel_fr', 'wheel_rl', 'wheel_rr']);
const RIM_MESH_NAMES = new Set(['rim_fl', 'rim_fr', 'rim_rl', 'rim_rr', 'wheel']);
const TRIM_MESH_NAMES = new Set(['trim', 'steering_trim']);
const CARBON_MESH_NAMES = new Set(['carbon_fibre_trim', 'carbon_fibre', 'steering_carbon']);
const YELLOW_ACCENT_NAMES = new Set(['yellow_trim', 'centre', 'steering_centre']);
const TAILLIGHT_NAMES = new Set(['lights_red', 'brakes', 'steering_red_lights']);
const DARK_INTERIOR_NAMES = new Set([
  'leather',
  'steering_leather',
  'interior_dark',
  'interior_light',
  'carpet',
  'plastic_gray',
  'steering_column',
  'nuts',
]);

interface FerrariCarProps {
  paint: PaintPreset;
  trimFinish: TrimFinish;
  scrollRef: React.MutableRefObject<ScrollStateRef>;
  onLoaded?: () => void;
}

function FerrariCarModel({ paint, trimFinish, scrollRef, onLoaded }: FerrariCarProps) {
  const { scene } = useGLTF(MODEL_PATH, DRACO_PATH);
  const carGroupRef = useRef<THREE.Group>(null);
  const paintMaterialsRef = useRef<THREE.MeshPhysicalMaterial[]>([]);
  const rimMaterialsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const trimMaterialsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const carbonMaterialsRef = useRef<THREE.MeshPhysicalMaterial[]>([]);
  const wheelGroupsRef = useRef<THREE.Object3D[]>([]);

  const activeTrim = useMemo(
    () => TRIM_PRESETS.find((t) => t.id === trimFinish) ?? TRIM_PRESETS[0],
    [trimFinish]
  );

  const targetPaintColor = useMemo(() => new THREE.Color(paint.hex), [paint.hex]);
  const targetRimColor = useMemo(() => new THREE.Color(activeTrim.rimHex), [activeTrim.rimHex]);
  const targetTrimColor = useMemo(() => new THREE.Color(activeTrim.trimHex), [activeTrim.trimHex]);
  const targetCarbonColor = useMemo(
    () => new THREE.Color(activeTrim.carbonHex),
    [activeTrim.carbonHex]
  );

  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    const paintMats: THREE.MeshPhysicalMaterial[] = [];
    const rimMats: THREE.MeshStandardMaterial[] = [];
    const trimMats: THREE.MeshStandardMaterial[] = [];
    const carbonMats: THREE.MeshPhysicalMaterial[] = [];
    const wheels: THREE.Object3D[] = [];

    clone.traverse((child) => {
      const name = child.name || '';
      const rawName =
        (typeof child.userData?.name === 'string' && child.userData.name) || name;
      const baseName = rawName.replace(/_\d+$/, '').replace(/\s+/g, '_');

      if (WHEEL_GROUP_NAMES.has(baseName)) {
        wheels.push(child);
      }

      if (!(child instanceof THREE.Mesh)) return;

      const origMat = child.material as THREE.MeshStandardMaterial | undefined;
      const matName = origMat?.name || '';

      // Primary Ferrari 458 Italia exterior bodywork
      if (baseName === 'body' || matName === 'Body_Color') {
        const bodyMat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(paint.hex),
          metalness: paint.metalness,
          roughness: paint.roughness,
          clearcoat: paint.clearcoat,
          clearcoatRoughness: 0.04,
          reflectivity: 0.95,
          envMapIntensity: 1.65,
        });
        child.material = bodyMat;
        paintMats.push(bodyMat);
        return;
      }

      // 20" Forged 5-spoke star rims & barrels across all 4 wheels
      if (RIM_MESH_NAMES.has(baseName)) {
        const rimMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(activeTrim.rimHex),
          metalness: activeTrim.rimMetalness,
          roughness: activeTrim.rimRoughness,
          envMapIntensity: 1.55,
        });
        child.material = rimMat;
        rimMats.push(rimMat);
        return;
      }

      // Cabin leather accent trim (trim & steering_trim)
      if (TRIM_MESH_NAMES.has(baseName) || matName === 'Leather_red') {
        const trimMat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(activeTrim.trimHex),
          metalness: 0.08,
          roughness: activeTrim.trimRoughness,
          envMapIntensity: 0.95,
        });
        child.material = trimMat;
        trimMats.push(trimMat);
        return;
      }

      // Carbon fiber exterior/interior trim
      if (CARBON_MESH_NAMES.has(baseName) || matName === 'Carbon_Fiber') {
        const carbonMat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(activeTrim.carbonHex),
          metalness: 0.34,
          roughness: 0.24,
          clearcoat: activeTrim.carbonClearcoat,
          clearcoatRoughness: 0.12,
          envMapIntensity: 1.4,
        });
        child.material = carbonMat;
        carbonMats.push(carbonMat);
        return;
      }

      // Windshield, side glass, and rear V8 engine showcase window
      if (baseName === 'glass' || matName === 'Glass_Gray') {
        child.material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#0c1118'),
          metalness: 0.15,
          roughness: 0.04,
          clearcoat: 1.0,
          clearcoatRoughness: 0.03,
          reflectivity: 1.0,
          transparent: true,
          opacity: 0.52,
          envMapIntensity: 2.15,
        });
        return;
      }

      // Front bi-xenon headlight projector lenses
      if (baseName === 'lights' || matName === 'Projector_Glass') {
        child.material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#e8f1ff'),
          metalness: 0.2,
          roughness: 0.04,
          clearcoat: 1.0,
          clearcoatRoughness: 0.03,
          transparent: true,
          opacity: 0.58,
          envMapIntensity: 2.2,
        });
        return;
      }

      // Signature Ferrari 458 vertical LED daytime running strips
      if (baseName === 'leds' || matName === 'Turn_Signal_LED') {
        child.material = new THREE.MeshStandardMaterial({
          color: '#fff9ed',
          emissive: new THREE.Color('#ffefd6'),
          emissiveIntensity: 2.1,
          roughness: 0.08,
          metalness: 0.0,
          toneMapped: false,
        });
        return;
      }

      // Iconic circular rear taillights & high-mounted brake lamp
      if (TAILLIGHT_NAMES.has(baseName) || matName === 'Taillight_Glass') {
        child.material = new THREE.MeshStandardMaterial({
          color: '#ff1624',
          emissive: new THREE.Color('#ff0e1e'),
          emissiveIntensity: 2.35,
          roughness: 0.08,
          metalness: 0.0,
          toneMapped: false,
        });
        return;
      }

      // Scuderia Ferrari yellow badges, wheel caps & caliper accents
      if (YELLOW_ACCENT_NAMES.has(baseName) || matName === 'Ferrari_Yellow') {
        child.material = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color('#f5c400'),
          metalness: 0.24,
          roughness: 0.18,
          clearcoat: 0.9,
          clearcoatRoughness: 0.08,
          envMapIntensity: 1.5,
        });
        return;
      }

      // Mirror chrome badges, Cavallino Rampante & triple exhaust tips
      if (baseName === 'chrome' || matName === 'metal_chrome') {
        child.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#e6ebf2'),
          metalness: 0.98,
          roughness: 0.08,
          envMapIntensity: 1.9,
        });
        return;
      }

      // Drilled Brembo carbon-ceramic brake rotors across all 4 wheels
      if (baseName === 'brake') {
        child.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#5a606a'),
          metalness: 0.72,
          roughness: 0.36,
          envMapIntensity: 1.3,
        });
        return;
      }

      // Brushed metal details (exhaust hardware, engine bay & steering paddles)
      if (baseName === 'metal' || baseName === 'steering_metal') {
        child.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#b4bcc8'),
          metalness: 0.92,
          roughness: 0.22,
          envMapIntensity: 1.6,
        });
        return;
      }

      // Pirelli P Zero tires across all 4 wheels
      if (baseName === 'tire') {
        child.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#121418'),
          metalness: 0.06,
          roughness: 0.8,
          envMapIntensity: 0.7,
        });
        return;
      }

      // Front/rear aerodynamic grilles & wipers
      if (baseName === 'grills' || baseName === 'wipers') {
        child.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color('#13161b'),
          metalness: 0.32,
          roughness: 0.44,
          envMapIntensity: 1.05,
        });
        return;
      }

      // Dark cabin leather, carpet, plastics & wheel lug nuts
      if (DARK_INTERIOR_NAMES.has(baseName)) {
        child.material = new THREE.MeshStandardMaterial({
          color: new THREE.Color(baseName === 'carpet' ? '#16181d' : '#1c1f26'),
          metalness: 0.08,
          roughness: baseName === 'carpet' ? 0.92 : 0.68,
          envMapIntensity: 0.85,
        });
        return;
      }

      if (origMat && 'envMapIntensity' in origMat) {
        const clonedMat = origMat.clone();
        clonedMat.envMapIntensity = 1.25;
        child.material = clonedMat;
      }
    });

    // Ensure exact grounding (y = 0) and X/Z centering on the showroom turntable
    clone.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(clone);
    if (!bounds.isEmpty()) {
      const center = new THREE.Vector3();
      bounds.getCenter(center);
      clone.position.set(-center.x, -bounds.min.y, -center.z);
    }

    paintMaterialsRef.current = paintMats;
    rimMaterialsRef.current = rimMats;
    trimMaterialsRef.current = trimMats;
    carbonMaterialsRef.current = carbonMats;
    wheelGroupsRef.current = wheels;
    return clone;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);

  useEffect(() => {
    onLoaded?.();
  }, [onLoaded]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const lerpSpeed = 1 - Math.exp(-5.5 * dt);

    // Smoothly interpolate Ferrari clearcoat body paint
    for (const mat of paintMaterialsRef.current) {
      mat.color.lerp(targetPaintColor, lerpSpeed);
      mat.metalness = THREE.MathUtils.lerp(mat.metalness, paint.metalness, lerpSpeed);
      mat.roughness = THREE.MathUtils.lerp(mat.roughness, paint.roughness, lerpSpeed);
    }

    // Smoothly interpolate forged rims finish
    for (const mat of rimMaterialsRef.current) {
      mat.color.lerp(targetRimColor, lerpSpeed);
      mat.metalness = THREE.MathUtils.lerp(mat.metalness, activeTrim.rimMetalness, lerpSpeed);
      mat.roughness = THREE.MathUtils.lerp(mat.roughness, activeTrim.rimRoughness, lerpSpeed);
    }

    // Smoothly interpolate cabin accent trim
    for (const mat of trimMaterialsRef.current) {
      mat.color.lerp(targetTrimColor, lerpSpeed);
      mat.roughness = THREE.MathUtils.lerp(mat.roughness, activeTrim.trimRoughness, lerpSpeed);
    }

    // Smoothly interpolate carbon fiber accents
    for (const mat of carbonMaterialsRef.current) {
      mat.color.lerp(targetCarbonColor, lerpSpeed);
      mat.clearcoat = THREE.MathUtils.lerp(mat.clearcoat, activeTrim.carbonClearcoat, lerpSpeed);
    }

    // Subtle wheel roll synchronized to Lenis scroll velocity
    const velocity = scrollRef.current.velocity;
    if (Math.abs(velocity) > 0.02) {
      const spin = -velocity * dt * 0.045;
      for (const wheel of wheelGroupsRef.current) {
        wheel.rotation.x += spin;
      }
    }
  });

  return (
    <group ref={carGroupRef} position={[0, 0, 0]}>
      <primitive object={clonedScene} />
    </group>
  );
}

interface StudioFloorProps {
  accentHex: string;
}

function StudioFloor({ accentHex }: StudioFloorProps) {
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const targetAccent = useMemo(() => new THREE.Color(accentHex), [accentHex]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (ringMatRef.current) {
      ringMatRef.current.color.lerp(targetAccent, 1 - Math.exp(-5 * dt));
    }
  });

  return (
    <group>
      {/* Satin-carbon showroom floor with studio IBL reflections */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}>
        <planeGeometry args={[48, 48]} />
        <meshStandardMaterial
          color="#0b0d11"
          metalness={0.55}
          roughness={0.36}
          envMapIntensity={1.15}
        />
      </mesh>

      {/* Architectural turntable precision ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
        <ringGeometry args={[2.95, 2.985, 128]} />
        <meshBasicMaterial
          ref={ringMatRef}
          color={accentHex}
          transparent
          opacity={0.55}
          toneMapped={false}
        />
      </mesh>

      {/* Outer measurement ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <ringGeometry args={[3.58, 3.6, 128]} />
        <meshBasicMaterial color="#e4e7ec" transparent opacity={0.12} />
      </mesh>

      <ContactShadows
        position={[0, 0.005, 0]}
        opacity={0.8}
        scale={11.5}
        blur={1.85}
        far={2.6}
        frames={1}
        resolution={256}
        color="#000000"
      />
    </group>
  );
}

interface CameraRigProps {
  scrollRef: React.MutableRefObject<ScrollStateRef>;
  scrimRef: React.RefObject<HTMLDivElement>;
  cameraPreset: CameraPreset;
  accentHex: string;
}

function CameraRig({ scrollRef, scrimRef, cameraPreset, accentHex }: CameraRigProps) {
  const { camera, size } = useThree();
  const currentPos = useRef(new THREE.Vector3(-2.95, 1.12, -3.65));
  const currentTarget = useRef(new THREE.Vector3(-0.88, 0.46, -0.05));
  const desiredPos = useRef(new THREE.Vector3());
  const desiredTarget = useRef(new THREE.Vector3());
  const heroPos = useRef(new THREE.Vector3());
  const heroTarget = useRef(new THREE.Vector3());
  const orbitPos = useRef(new THREE.Vector3());
  const orbitTarget = useRef(new THREE.Vector3());
  const galleryPos = useRef(new THREE.Vector3());
  const galleryTarget = useRef(new THREE.Vector3());
  const configPos = useRef(new THREE.Vector3());
  const configTarget = useRef(new THREE.Vector3());
  const scrimOpacityRef = useRef(0);
  const lastWrittenScrimRef = useRef(-1);
  const accentLightRef = useRef<THREE.SpotLight>(null);
  const targetAccent = useMemo(() => new THREE.Color(accentHex), [accentHex]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = scrollRef.current;
    const isMobile = size.width < 900;
    const t = state.clock.elapsedTime;

    // Subtle pointer & breathing drift
    const driftX = s.pointerX * 0.18;
    const driftY = s.pointerY * 0.08 + Math.sin(t * 0.55) * 0.03;

    const op = THREE.MathUtils.clamp(s.orbitProgress, 0, 1);
    const wOrbit = THREE.MathUtils.smoothstep(op, 0.0, 0.08);
    const wGallery = THREE.MathUtils.smoothstep(op, 0.92, 1.0);
    const wConfig = THREE.MathUtils.smoothstep(s.configuratorWeight, 0.0, 0.85);

    // 1. Hero dramatic front-three-quarter pose
    const heroBlend = THREE.MathUtils.clamp(s.progress / 0.14, 0, 1);
    const baseRadius = isMobile ? 5.7 : 4.68;
    const heroAngle = -0.68 - heroBlend * 0.04;
    heroPos.current.set(
      Math.sin(heroAngle) * baseRadius + driftX,
      1.05 + heroBlend * 0.12 + driftY,
      -Math.cos(heroAngle) * baseRadius
    );
    // Shift target left on desktop so Ferrari sits prominently on the right half of hero
    heroTarget.current.set(isMobile ? 0 : -0.92, 0.46, -0.08);

    desiredPos.current.copy(heroPos.current);
    desiredTarget.current.copy(heroTarget.current);

    // 2. Smoothly blend Hero -> Pinned 360° Showroom Orbit
    if (wOrbit > 0) {
      const startAngle = -0.72; // Matches hero exit azimuth
      const angle = startAngle + op * Math.PI * 2;
      // Vary radius and elevation across chapters: Aero (low), Chassis (mid), Engine V8 (higher rear reveal)
      const engineEmphasis = Math.max(0, Math.sin((op - 0.55) * Math.PI * 1.4));
      const radius = (isMobile ? 5.85 : 4.78) - engineEmphasis * 0.42;
      const height = 1.08 + Math.sin(op * Math.PI) * 0.55 + engineEmphasis * 0.4;

      orbitPos.current.set(
        Math.sin(angle) * radius + driftX * 0.5,
        height + driftY * 0.5,
        -Math.cos(angle) * radius
      );
      // Slight lateral lookAt offset on desktop so callout card never obscures the 458 Italia
      const lateralShift = isMobile ? 0 : -0.45 * Math.cos(angle);
      orbitTarget.current.set(lateralShift, 0.48 + engineEmphasis * 0.1, 0.05);

      desiredPos.current.lerp(orbitPos.current, wOrbit);
      desiredTarget.current.lerp(orbitTarget.current, wOrbit);
    }

    // 3. Smoothly blend Orbit -> Telemetry & Detail Gallery dramatic silhouette angle
    if (wGallery > 0) {
      const subP = THREE.MathUtils.smoothstep(s.progress, 0.46, 0.86);
      const galleryAngle = -0.72 + Math.PI * 2 + subP * 0.95;
      const galleryRadius = isMobile ? 6.2 : 5.45;
      galleryPos.current.set(
        Math.sin(galleryAngle) * galleryRadius + driftX * 0.3,
        1.5 + subP * 0.75 + driftY * 0.3,
        -Math.cos(galleryAngle) * galleryRadius
      );
      galleryTarget.current.set(0, 0.48, 0);

      desiredPos.current.lerp(galleryPos.current, wGallery);
      desiredTarget.current.lerp(galleryTarget.current, wGallery);
    }

    // 4. Smoothly blend -> Configurator interactive showroom framing
    if (wConfig > 0) {
      const offsetX = isMobile ? 0 : 0.92;
      if (cameraPreset === 'front') {
        configPos.current.set(2.55, 1.12, -4.15);
        configTarget.current.set(offsetX * 0.5, 0.48, -0.2);
      } else if (cameraPreset === 'side') {
        configPos.current.set(5.4, 1.08, 0.05);
        configTarget.current.set(0, 0.5, isMobile ? 0 : 0.52);
      } else if (cameraPreset === 'rear') {
        configPos.current.set(-2.95, 1.48, 3.85);
        configTarget.current.set(-offsetX * 0.45, 0.54, 0.25);
      } else if (cameraPreset === 'top') {
        configPos.current.set(1.55, 4.95, -2.05);
        configTarget.current.set(0, 0.22, 0.15);
      } else {
        // 'auto' gentle turntable sweep in configurator
        const angle = -0.62 + Math.sin(t * 0.22) * 0.35;
        const radius = isMobile ? 5.65 : 4.88;
        configPos.current.set(
          Math.sin(angle) * radius,
          1.3 + driftY,
          -Math.cos(angle) * radius
        );
        configTarget.current.set(isMobile ? 0 : -0.72, 0.5, 0.05);
      }

      desiredPos.current.lerp(configPos.current, wConfig);
      desiredTarget.current.lerp(configTarget.current, wConfig);
    }

    const lambda = 5.2;
    currentPos.current.x = THREE.MathUtils.damp(currentPos.current.x, desiredPos.current.x, lambda, dt);
    currentPos.current.y = THREE.MathUtils.damp(currentPos.current.y, desiredPos.current.y, lambda, dt);
    currentPos.current.z = THREE.MathUtils.damp(currentPos.current.z, desiredPos.current.z, lambda, dt);

    currentTarget.current.x = THREE.MathUtils.damp(currentTarget.current.x, desiredTarget.current.x, lambda, dt);
    currentTarget.current.y = THREE.MathUtils.damp(currentTarget.current.y, desiredTarget.current.y, lambda, dt);
    currentTarget.current.z = THREE.MathUtils.damp(currentTarget.current.z, desiredTarget.current.z, lambda, dt);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentTarget.current);

    if (accentLightRef.current) {
      accentLightRef.current.color.lerp(targetAccent, 1 - Math.exp(-4 * dt));
    }

    // Smoothly sync backdrop dim scrim inside R3F's single RAF loop; mutate DOM only on change
    if (scrimRef.current) {
      const targetScrim = THREE.MathUtils.clamp(s.backdropDim * 0.72, 0, 0.85);
      let nextScrim = THREE.MathUtils.damp(scrimOpacityRef.current, targetScrim, 7.5, dt);
      if (Math.abs(nextScrim - targetScrim) < 0.001) {
        nextScrim = targetScrim;
      }
      scrimOpacityRef.current = nextScrim;
      const roundedScrim = Math.round(nextScrim * 1000) / 1000;
      if (roundedScrim !== lastWrittenScrimRef.current) {
        lastWrittenScrimRef.current = roundedScrim;
        scrimRef.current.style.opacity = String(roundedScrim);
      }
    }
  });

  return (
    <>
      <spotLight
        ref={accentLightRef}
        position={[-5.5, 3.2, 4.5]}
        angle={0.45}
        penumbra={0.85}
        intensity={18}
        distance={18}
        color={accentHex}
      />
    </>
  );
}

export const Scene3D: React.FC<Scene3DProps> = ({
  scrollRef,
  paint,
  trimFinish,
  cameraPreset,
  onModelLoaded,
}) => {
  const scrimRef = useRef<HTMLDivElement>(null);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none select-none">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [-2.95, 1.12, -3.65], fov: 36, near: 0.1, far: 100 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
          powerPreference: 'high-performance',
        }}
      >
        <color attach="background" args={['#0b0c0e']} />
        <fog attach="fog" args={['#0b0c0e', 11, 26]} />

        {/* Studio Key & Rim Lighting */}
        <ambientLight intensity={0.3} />
        <directionalLight position={[5, 8, -4]} intensity={2.45} />
        <spotLight
          position={[0, 7.5, 0]}
          angle={0.62}
          penumbra={0.9}
          intensity={28}
          color="#f4f7fb"
        />
        <pointLight position={[4.5, 1.6, 3.8]} intensity={6.5} color="#dce7ff" />

        {/* Procedural Studio Softbox Environment (zero external HDRI fetch) */}
        <Environment resolution={256} frames={1}>
          {/* Main overhead motorsport light strip */}
          <Lightformer
            form="rect"
            intensity={3.8}
            position={[0, 5.5, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[10, 2.2, 1]}
            color="#ffffff"
          />
          {/* Left side softbox strip */}
          <Lightformer
            form="rect"
            intensity={2.5}
            position={[-6, 2.2, 0]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[12, 1.2, 1]}
            color="#e2e8f0"
          />
          {/* Right side softbox strip */}
          <Lightformer
            form="rect"
            intensity={2.5}
            position={[6, 2.2, 0]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[12, 1.2, 1]}
            color="#e2e8f0"
          />
          {/* Front subtle horizon strip */}
          <Lightformer
            form="rect"
            intensity={1.7}
            position={[0, 1.6, -7]}
            rotation={[0, 0, 0]}
            scale={[8, 0.9, 1]}
            color="#f8fafc"
          />
          {/* Rear Scuderia accent rim */}
          <Lightformer
            form="rect"
            intensity={1.9}
            position={[0, 1.2, 7.5]}
            rotation={[0, Math.PI, 0]}
            scale={[9, 0.65, 1]}
            color="#e11d2e"
          />
        </Environment>

        <Suspense fallback={null}>
          <FerrariCarModel
            paint={paint}
            trimFinish={trimFinish}
            scrollRef={scrollRef}
            onLoaded={onModelLoaded}
          />
          <StudioFloor accentHex={paint.accent} />
        </Suspense>

        <CameraRig
          scrollRef={scrollRef}
          scrimRef={scrimRef}
          cameraPreset={cameraPreset}
          accentHex={paint.accent}
        />
      </Canvas>

      {/* Dynamic dark carbon scrim for text-heavy sections */}
      <div
        ref={scrimRef}
        className="absolute inset-0 bg-[#0b0c0e]"
        style={{ opacity: 0 }}
      />
      {/* Subtle bottom vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c0e]/75 via-transparent to-[#0b0c0e]/40" />
    </div>
  );
};

useGLTF.preload(MODEL_PATH, DRACO_PATH);
