import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'framer-motion';
import { Scene3D } from './components/Scene3D';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { OrbitSection } from './components/OrbitSection';
import { TelemetrySection } from './components/TelemetrySection';
import { DetailGallery } from './components/DetailGallery';
import { ConfiguratorSection } from './components/ConfiguratorSection';
import { PAINT_PRESETS } from './data/carSpecs';
import type {
  CameraPreset,
  PaintPreset,
  ScrollStateRef,
  SectionId,
  TrimFinish,
} from './types/scene';

gsap.registerPlugin(ScrollTrigger);

export const App: React.FC = () => {
  const [selectedPaint, setSelectedPaint] = useState<PaintPreset>(PAINT_PRESETS[0]);
  const [trimFinish, setTrimFinish] = useState<TrimFinish>('carbon-graphite');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('auto');
  const [modelReady, setModelReady] = useState<boolean>(false);

  const lenisRef = useRef<Lenis | null>(null);

  // Single mutable scroll state ref shared across Lenis, GSAP ScrollTrigger, and R3F useFrame
  const scrollRef = useRef<ScrollStateRef>({
    progress: 0,
    orbitProgress: 0,
    configuratorWeight: 0,
    backdropDim: 0,
    velocity: 0,
    pointerX: 0,
    pointerY: 0,
  });

  // Safety fallback so initial loader never blocks rendering indefinitely
  useEffect(() => {
    const timer = window.setTimeout(() => setModelReady(true), 2400);
    return () => window.clearTimeout(timer);
  }, []);

  // Initialize Lenis smooth scroll synced with GSAP ticker & ScrollTrigger
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', (e: { progress: number; velocity: number }) => {
      scrollRef.current.progress = Number.isFinite(e.progress) ? e.progress : 0;
      scrollRef.current.velocity = Number.isFinite(e.velocity) ? e.velocity : 0;
      ScrollTrigger.update();
    });

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const onPointerMove = (ev: PointerEvent) => {
      scrollRef.current.pointerX = (ev.clientX / window.innerWidth) * 2 - 1;
      scrollRef.current.pointerY = -((ev.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Refresh ScrollTrigger measurements after initial layout settles
    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 250);

    return () => {
      window.clearTimeout(refreshTimer);
      window.removeEventListener('pointermove', onPointerMove);
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleNavigate = useCallback((sectionId: SectionId) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0, duration: 1.25 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleModelLoaded = useCallback(() => {
    setModelReady(true);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#0b0c0e] text-[#e4e7ec]">
      {/* Fixed 3D WebGL Showroom Canvas */}
      <Scene3D
        scrollRef={scrollRef}
        paint={selectedPaint}
        trimFinish={trimFinish}
        cameraPreset={cameraPreset}
        onModelLoaded={handleModelLoaded}
      />

      {/* Initial Studio Preloader Veil */}
      <AnimatePresence>
        {!modelReady && (
          <motion.div
            key="preloader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0b0c0e]"
          >
            <div className="flex items-center gap-3">
              <span className="h-7 w-1.5 bg-[#E11D2E]" />
              <span className="font-display text-3xl font-bold tracking-[0.2em] text-[#F4F6F9]">
                FERRARI 458 ITALIA
              </span>
            </div>
            <div className="mt-4 h-[2px] w-48 bg-white/10 overflow-hidden">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ repeat: Infinity, duration: 1.1, ease: 'easeInOut' }}
                className="h-full w-1/2 bg-[#E11D2E]"
              />
            </div>
            <p className="mt-3 font-mono-tech text-[10px] tracking-[0.26em] text-[#667085] uppercase">
              ЗАГРУЗКА 3D-ШОУРУМА MARANELLO
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fixed Telemetry Navigation Bar */}
      <Navbar
        scrollRef={scrollRef}
        accentHex={selectedPaint.accent}
        onNavigate={handleNavigate}
      />

      {/* Foreground Scrollytelling Sections */}
      <main className="relative z-10">
        <HeroSection accentHex={selectedPaint.accent} onNavigate={handleNavigate} />
        <OrbitSection scrollRef={scrollRef} accentHex={selectedPaint.accent} />
        <TelemetrySection scrollRef={scrollRef} accentHex={selectedPaint.accent} />
        <DetailGallery scrollRef={scrollRef} accentHex={selectedPaint.accent} />
        <ConfiguratorSection
          scrollRef={scrollRef}
          selectedPaint={selectedPaint}
          onSelectPaint={setSelectedPaint}
          trimFinish={trimFinish}
          onSelectTrim={setTrimFinish}
          cameraPreset={cameraPreset}
          onSelectCamera={setCameraPreset}
        />
      </main>
    </div>
  );
};

export default App;
