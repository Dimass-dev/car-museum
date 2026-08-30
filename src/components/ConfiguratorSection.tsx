import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Eye, Layers, Sparkles } from 'lucide-react';
import { PAINT_PRESETS, TRIM_PRESETS } from '../data/carSpecs';
import type {
  CameraPreset,
  PaintPreset,
  ScrollStateRef,
  TrimFinish,
} from '../types/scene';

gsap.registerPlugin(ScrollTrigger);

interface ConfiguratorSectionProps {
  scrollRef: React.MutableRefObject<ScrollStateRef>;
  selectedPaint: PaintPreset;
  onSelectPaint: (paint: PaintPreset) => void;
  trimFinish: TrimFinish;
  onSelectTrim: (finish: TrimFinish) => void;
  cameraPreset: CameraPreset;
  onSelectCamera: (preset: CameraPreset) => void;
}

const CAMERA_OPTIONS: Array<{ id: CameraPreset; label: string }> = [
  { id: 'auto', label: 'Auto' },
  { id: 'front', label: '3/4 Front' },
  { id: 'side', label: 'Profile' },
  { id: 'rear', label: 'Rear V8' },
  { id: 'top', label: 'Top' },
];

export const ConfiguratorSection: React.FC<ConfiguratorSectionProps> = ({
  scrollRef,
  selectedPaint,
  onSelectPaint,
  trimFinish,
  onSelectTrim,
  cameraPreset,
  onSelectCamera,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [booked, setBooked] = useState(false);

  const activeTrim = TRIM_PRESETS.find((t) => t.id === trimFinish) ?? TRIM_PRESETS[0];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top 75%',
      end: 'bottom bottom',
      onUpdate: (self) => {
        scrollRef.current.configuratorWeight = Math.min(1, self.progress * 2.2);
        scrollRef.current.backdropDim = Math.max(0, 0.75 * (1 - self.progress * 2.4));
      },
      onLeaveBack: () => {
        scrollRef.current.configuratorWeight = 0;
      },
    });

    return () => trigger.kill();
  }, [scrollRef]);

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    setBooked(true);
  };

  return (
    <section
      id="configurator"
      ref={sectionRef}
      className="relative z-10 min-h-screen flex flex-col justify-between py-24 sm:py-28 px-4 sm:px-6 lg:px-8 border-t border-white/[0.08]"
    >
      <div className="mx-auto w-full max-w-7xl flex-1 flex flex-col justify-between">
        {/* Top Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 font-mono-tech text-[11px] tracking-[0.22em] text-[#98A2B3] uppercase">
              <span
                className="h-1.5 w-5 transition-colors duration-300"
                style={{ backgroundColor: selectedPaint.accent }}
              />
              <span>05 / 05 · ATELIER MARANELLO STUDIO</span>
            </div>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl font-bold uppercase tracking-tight text-[#F4F6F9]">
              PAINT &amp; TRIM CONFIGURATOR
            </h2>
          </div>

          {/* Interactive 3D Camera Angles */}
          <div className="glass-panel p-1.5 flex flex-wrap items-center gap-1">
            <span className="px-2.5 font-mono-tech text-[10px] tracking-[0.18em] text-[#667085] uppercase flex items-center gap-1.5">
              <Eye className="h-3.5 w-3.5" />
              ANGLE
            </span>
            {CAMERA_OPTIONS.map((cam) => {
              const active = cameraPreset === cam.id;
              return (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => onSelectCamera(cam.id)}
                  className={`relative px-3 py-1.5 font-mono-tech text-[10px] tracking-[0.15em] uppercase transition-colors ${
                    active ? 'text-white' : 'text-[#98A2B3] hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="active-cam-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10"
                      style={{ backgroundColor: selectedPaint.accent }}
                    />
                  )}
                  {cam.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom-Aligned Studio Control Panel (keeps center 3D car unobstructed) */}
        <div className="mt-auto pt-48 sm:pt-56 lg:pt-64 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          {/* Paint & Rim/Trim Switcher Card */}
          <motion.div
            layout
            className="lg:col-span-7 glass-panel p-6 sm:p-7 relative overflow-hidden"
          >
            <div
              className="absolute top-0 left-0 right-0 h-[2px] transition-colors duration-500"
              style={{ backgroundColor: selectedPaint.accent }}
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.22em] text-[#98A2B3] uppercase">
                <Sparkles className="h-3.5 w-3.5 text-[#E11D2E]" />
                <span>EXTERIOR PAINTWORK</span>
              </div>
              <span className="font-mono-tech text-[10px] tracking-[0.18em] text-[#667085]">
                PAINT CODE: {selectedPaint.code}
              </span>
            </div>

            {/* Swatches */}
            <div className="mt-5 flex flex-wrap items-center gap-3.5">
              {PAINT_PRESETS.map((preset) => {
                const isSelected = preset.id === selectedPaint.id;
                return (
                  <motion.button
                    key={preset.id}
                    type="button"
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onSelectPaint(preset)}
                    className="group relative flex flex-col items-center gap-2 focus:outline-none"
                    aria-label={preset.name}
                  >
                    <div
                      className={`relative flex h-12 w-12 items-center justify-center rounded-full border-2 transition-all ${
                        isSelected
                          ? 'border-white shadow-[0_0_24px_rgba(255,255,255,0.28)]'
                          : 'border-white/20 hover:border-white/60'
                      }`}
                      style={{
                        background: `radial-gradient(circle at 32% 30%, rgba(255,255,255,0.45), ${preset.swatchHex} 45%, #07080a 100%)`,
                      }}
                    >
                      {isSelected && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0b0c0e]/80 text-white"
                        >
                          <Check className="h-3 w-3" />
                        </motion.span>
                      )}
                    </div>
                    <span
                      className={`font-mono-tech text-[9px] tracking-[0.14em] uppercase transition-colors ${
                        isSelected ? 'text-[#F4F6F9]' : 'text-[#667085] group-hover:text-[#98A2B3]'
                      }`}
                    >
                      {preset.name}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {/* Selected Paint Animated Spec Readout */}
            <div className="mt-6 border-t border-white/[0.08] pt-5 min-h-[86px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedPaint.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-[#F4F6F9]">
                      {selectedPaint.name}
                    </h3>
                    <span className="font-mono-tech text-[11px] text-[#98A2B3]">
                      {selectedPaint.finish}
                    </span>
                  </div>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#B2BAC8]">
                    {selectedPaint.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Rims & Trim Finish Toggle */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
              <div className="flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.2em] text-[#98A2B3] uppercase">
                <Layers className="h-3.5 w-3.5" />
                <span>WHEELS &amp; TRIM</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {TRIM_PRESETS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSelectTrim(opt.id)}
                    className={`border px-3 py-1.5 font-mono-tech text-[10px] tracking-[0.16em] uppercase transition-all ${
                      trimFinish === opt.id
                        ? 'border-white/50 bg-white/10 text-white'
                        : 'border-white/10 text-[#667085] hover:border-white/30 hover:text-[#E4E7EC]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Final Specification Summary & CTA Card */}
          <div className="lg:col-span-5 glass-panel p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="font-mono-tech text-[10px] tracking-[0.22em] text-[#667085] uppercase">
                CONFIGURATION SUMMARY
              </div>
              <div className="mt-2 font-display text-2xl sm:text-3xl font-bold uppercase text-[#F4F6F9]">
                FERRARI 458 ITALIA
              </div>

              <dl className="mt-5 space-y-2.5 border-y border-white/[0.08] py-4 font-mono-tech text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="text-[#667085]">EXTERIOR</dt>
                  <dd className="text-[#F4F6F9] text-right">{selectedPaint.name}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#667085]">WHEELS &amp; CABIN</dt>
                  <dd className="text-[#F4F6F9] text-right">{activeTrim.label}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#667085]">POWERTRAIN</dt>
                  <dd className="text-[#F4F6F9] text-right">4.5L V8 F136 · 570 PS</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#667085]">BRAKES</dt>
                  <dd className="text-[#F4F6F9] text-right">Brembo CCM 398 mm</dd>
                </div>
              </dl>
            </div>

            <div className="mt-6">
              {!bookingOpen ? (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => setBookingOpen(true)}
                  className="w-full py-4 font-mono-tech text-xs font-semibold tracking-[0.22em] text-white uppercase transition-colors"
                  style={{ backgroundColor: selectedPaint.accent }}
                >
                  REQUEST PRIVATE VIEWING
                </motion.button>
              ) : (
                <AnimatePresence mode="wait">
                  {!booked ? (
                    <motion.form
                      key="booking-form"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      onSubmit={handleBook}
                      className="space-y-3"
                    >
                      <input
                        type="text"
                        required
                        placeholder="Your name"
                        className="w-full border border-white/15 bg-[#07080a]/90 px-3.5 py-2.5 text-xs text-white placeholder-[#667085] focus:border-white/50 focus:outline-none"
                      />
                      <input
                        type="email"
                        required
                        placeholder="Email for invitation"
                        className="w-full border border-white/15 bg-[#07080a]/90 px-3.5 py-2.5 text-xs text-white placeholder-[#667085] focus:border-white/50 focus:outline-none"
                      />
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="flex-1 py-2.5 font-mono-tech text-[11px] font-semibold tracking-[0.18em] text-white uppercase"
                          style={{ backgroundColor: selectedPaint.accent }}
                        >
                          CONFIRM REQUEST
                        </button>
                        <button
                          type="button"
                          onClick={() => setBookingOpen(false)}
                          className="border border-white/15 px-3 py-2.5 font-mono-tech text-[11px] text-[#98A2B3] hover:text-white"
                        >
                          CANCEL
                        </button>
                      </div>
                    </motion.form>
                  ) : (
                    <motion.div
                      key="booking-done"
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="border border-emerald-500/40 bg-emerald-500/10 p-4 font-mono-tech text-xs text-emerald-300"
                    >
                      Private viewing request for the Ferrari 458 Italia ({selectedPaint.name} ·{' '}
                      {activeTrim.label}) recorded. Concept demo only — no data was transmitted.
                    </motion.div>
                  )}
                </AnimatePresence>
              )}
            </div>
          </div>
        </div>

        {/* Footer Disclaimer & Model Attribution */}
        <footer className="mt-10 border-t border-white/[0.08] pt-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4 font-mono-tech text-[10px] tracking-[0.18em] text-[#98A2B3] uppercase">
            <span>UNOFFICIAL CONCEPT / TECHNICAL DEMO · PORTFOLIO SHOWCASE</span>
            <span className="text-[#667085]">
              REACT THREE FIBER · GSAP SCROLLTRIGGER · LENIS · FRAMER MOTION
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] leading-relaxed text-[#667085]">
            <p className="max-w-3xl">
              Independent interactive 3D showroom &amp; product configurator demo created strictly
              for portfolio showcase purposes. Not affiliated with, sponsored by, or endorsed by
              Ferrari S.p.A. All vehicle names and trademarks belong to their respective owners.
            </p>
            <p className="font-mono-tech text-[10px] tracking-[0.1em] text-[#98A2B3]">
              3D Model:{' '}
              <a
                href="https://github.com/mrdoob/three.js/blob/dev/examples/models/gltf/ferrari.glb"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-white/30 underline-offset-4 transition-colors hover:text-white"
              >
                mrdoob/three.js (examples/models/gltf/ferrari.glb)
              </a>
            </p>
          </div>
        </footer>
      </div>
    </section>
  );
};
