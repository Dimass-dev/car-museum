import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshReflectorMaterial,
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
      child.castShadow = true;
      child.receiveShadow = true;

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
      {/* Reflective matte-carbon showroom floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <planeGeometry args={[48, 48]} />
        <MeshReflectorMaterial
          blur={[320, 120]}
          resolution={512}
          mixBlur={0.92}
          mixStrength={32}
          roughness={0.82}
          depthScale={0.75}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#0a0c0f"
          metalness={0.62}
          mirror={0.42}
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
        resolution={512}
        color="#000000"
      />
    </group>
  );
}

interface CameraRigProps {
  scrollRef: React.MutableRefObject<ScrollStateRef>;
  cameraPreset: CameraPreset;
  accentHex: string;
}

function CameraRig({ scrollRef, cameraPreset, accentHex }: CameraRigProps) {
  const { camera, size } = useThree();
  const currentPos = useRef(new THREE.Vector3(-2.95, 1.12, -3.65));
  const currentTarget = useRef(new THREE.Vector3(-0.88, 0.46, -0.05));
  const desiredPos = useRef(new THREE.Vector3());
  const desiredTarget = useRef(new THREE.Vector3());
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

    // Determine camera pose strictly from mutable scrollRef
    if (s.configuratorWeight > 0.35) {
      // Configurator interactive showroom framing
      const offsetX = isMobile ? 0 : 0.92;
      if (cameraPreset === 'front') {
        desiredPos.current.set(2.55, 1.12, -4.15);
        desiredTarget.current.set(offsetX * 0.5, 0.48, -0.2);
      } else if (cameraPreset === 'side') {
        desiredPos.current.set(5.4, 1.08, 0.05);
        desiredTarget.current.set(0, 0.5, isMobile ? 0 : 0.52);
      } else if (cameraPreset === 'rear') {
        desiredPos.current.set(-2.95, 1.48, 3.85);
        desiredTarget.current.set(-offsetX * 0.45, 0.54, 0.25);
      } else if (cameraPreset === 'top') {
        desiredPos.current.set(1.55, 4.95, -2.05);
        desiredTarget.current.set(0, 0.22, 0.15);
      } else {
        // 'auto' gentle turntable sweep in configurator
        const angle = -0.62 + Math.sin(t * 0.22) * 0.35;
        const radius = isMobile ? 5.65 : 4.88;
        desiredPos.current.set(
          Math.sin(angle) * radius,
          1.3 + driftY,
          -Math.cos(angle) * radius
        );
        desiredTarget.current.set(isMobile ? 0 : -0.72, 0.5, 0.05);
      }
    } else if (s.orbitProgress > 0.001 && s.orbitProgress < 0.999) {
      // Pinned 360° Showroom Orbit
      const op = s.orbitProgress;
      const startAngle = -0.72; // Front-3/4 start
      const angle = startAngle + op * Math.PI * 2;
      // Vary radius and elevation across chapters: Aero (low), Chassis (mid), Engine V8 (higher rear reveal)
      const engineEmphasis = Math.max(0, Math.sin((op - 0.55) * Math.PI * 1.4));
      const radius = (isMobile ? 5.85 : 4.78) - engineEmphasis * 0.42;
      const height = 1.08 + Math.sin(op * Math.PI) * 0.55 + engineEmphasis * 0.4;

      desiredPos.current.set(
        Math.sin(angle) * radius + driftX * 0.5,
        height + driftY * 0.5,
        -Math.cos(angle) * radius
      );
      // Slight lateral lookAt offset on desktop so callout card never obscures the 458 Italia
      const lateralShift = isMobile ? 0 : -0.45 * Math.cos(angle);
      desiredTarget.current.set(lateralShift, 0.48 + engineEmphasis * 0.1, 0.05);
    } else if (s.progress >= 0.48 && s.configuratorWeight <= 0.35) {
      // Telemetry & Detail Gallery dramatic silhouette angle
      const subP = THREE.MathUtils.clamp((s.progress - 0.48) / 0.36, 0, 1);
      const angle = -0.72 + Math.PI * 2 + subP * 0.95;
      const radius = isMobile ? 6.2 : 5.45;
      desiredPos.current.set(
        Math.sin(angle) * radius + driftX * 0.3,
        1.5 + subP * 0.75,
        -Math.cos(angle) * radius
      );
      desiredTarget.current.set(0, 0.48, 0);
    } else {
      // Hero dramatic front-three-quarter angle
      const heroBlend = THREE.MathUtils.clamp(s.progress / 0.14, 0, 1);
      const baseRadius = isMobile ? 5.7 : 4.68;
      const heroAngle = -0.68 - heroBlend * 0.04;
      desiredPos.current.set(
        Math.sin(heroAngle) * baseRadius + driftX,
        1.05 + heroBlend * 0.12 + driftY,
        -Math.cos(heroAngle) * baseRadius
      );
      // Shift target left on desktop so Ferrari sits prominently on the right half of hero
      desiredTarget.current.set(isMobile ? 0 : -0.92, 0.46, -0.08);
    }

    const damp = 1 - Math.exp(-4.8 * dt);
    currentPos.current.lerp(desiredPos.current, damp);
    currentTarget.current.lerp(desiredTarget.current, damp);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentTarget.current);

    if (accentLightRef.current) {
      accentLightRef.current.color.lerp(targetAccent, 1 - Math.exp(-4 * dt));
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

  // Sync backdrop dim scrim via RAF without React re-renders
  useEffect(() => {
    let rafId = 0;
    const syncScrim = () => {
      if (scrimRef.current) {
        const dim = scrollRef.current.backdropDim;
        scrimRef.current.style.opacity = String(dim * 0.72);
      }
      rafId = requestAnimationFrame(syncScrim);
    };
    rafId = requestAnimationFrame(syncScrim);
    return () => cancelAnimationFrame(rafId);
  }, [scrollRef]);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none select-none">
      <Canvas
        shadows
        dpr={[1, 2]}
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
        <directionalLight
          position={[5, 8, -4]}
          intensity={2.45}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={1}
          shadow-camera-far={24}
          shadow-camera-left={-4.5}
          shadow-camera-right={4.5}
          shadow-camera-top={4.5}
          shadow-camera-bottom={-4.5}
          shadow-bias={-0.0004}
        />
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
          cameraPreset={cameraPreset}
          accentHex={paint.accent}
        />
      </Canvas>

      {/* Dynamic dark carbon scrim for text-heavy sections */}
      <div
        ref={scrimRef}
        className="absolute inset-0 bg-[#0b0c0e] transition-opacity duration-300"
        style={{ opacity: 0 }}
      />
      {/* Subtle bottom vignette */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c0e]/75 via-transparent to-[#0b0c0e]/40" />
    </div>
  );
};

useGLTF.preload(MODEL_PATH, DRACO_PATH);
