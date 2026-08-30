import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'framer-motion';
import { ORBIT_CHAPTERS } from '../data/carSpecs';
import type { ScrollStateRef } from '../types/scene';

gsap.registerPlugin(ScrollTrigger);

interface OrbitSectionProps {
  scrollRef: React.MutableRefObject<ScrollStateRef>;
  accentHex: string;
}

const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * 34;

export const OrbitSection: React.FC<OrbitSectionProps> = ({ scrollRef, accentHex }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const degreeRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const chapterIndexRef = useRef<number>(0);
  const lastDegRef = useRef<number>(-1);
  const [activeChapter, setActiveChapter] = useState<number>(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: '+=240%',
      pin: true,
      scrub: true,
      anticipatePin: 1,
      onUpdate: (self) => {
        const p = self.progress;
        // Mutate shared scrollRef directly — zero React state updates per scroll tick
        scrollRef.current.orbitProgress = p;

        // Direct DOM updates for 360° telemetry HUD
        const deg = Math.round(p * 360);
        if (degreeRef.current && deg !== lastDegRef.current) {
          lastDegRef.current = deg;
          degreeRef.current.textContent = `${String(deg).padStart(3, '0')}°`;
        }
        if (ringRef.current) {
          ringRef.current.style.strokeDashoffset = String(CIRCLE_CIRCUMFERENCE * (1 - p));
        }
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${p})`;
        }

        const nextIdx = p < 0.34 ? 0 : p < 0.68 ? 1 : 2;
        if (nextIdx !== chapterIndexRef.current) {
          chapterIndexRef.current = nextIdx;
          setActiveChapter(nextIdx);
        }
      },
      onLeave: () => {
        scrollRef.current.orbitProgress = 1;
      },
      onLeaveBack: () => {
        scrollRef.current.orbitProgress = 0;
      },
    });

    return () => {
      trigger.kill();
    };
  }, [scrollRef]);

  const chapter = ORBIT_CHAPTERS[activeChapter];

  return (
    <section
      id="orbit"
      ref={sectionRef}
      className="relative z-10 flex h-screen w-full flex-col justify-between px-4 pt-24 pb-8 sm:px-6 lg:px-8 pointer-events-none"
    >
      {/* Top HUD Strip */}
      <div className="mx-auto flex w-full max-w-7xl items-start justify-between">
        <div>
          <div className="flex items-center gap-2.5 font-mono-tech text-[11px] tracking-[0.22em] text-[#98A2B3] uppercase">
            <span className="h-1.5 w-5" style={{ backgroundColor: accentHex }} />
            <span>02 / 05 · 360° SHOWROOM</span>
          </div>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold uppercase tracking-wide text-[#F4F6F9]">
            ENGINEERING ORBIT
          </h2>
        </div>

        {/* Radial 360° Telemetry Gauge */}
        <div className="glass-panel flex items-center gap-4 px-4 py-3">
          <div className="relative h-20 w-20 flex items-center justify-center">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
              <circle
                cx="40"
                cy="40"
                r="34"
                fill="none"
                stroke="rgba(228,231,236,0.12)"
                strokeWidth="2.5"
              />
              <circle
                ref={ringRef}
                cx="40"
                cy="40"
                r="34"
                fill="none"
                stroke={accentHex}
                strokeWidth="2.5"
                strokeDasharray={CIRCLE_CIRCUMFERENCE}
                strokeDashoffset={CIRCLE_CIRCUMFERENCE}
                strokeLinecap="square"
              />
            </svg>
            <span
              ref={degreeRef}
              className="absolute font-mono-tech text-sm font-semibold text-[#F4F6F9]"
            >
              000°
            </span>
          </div>
          <div className="hidden sm:block">
            <div className="font-mono-tech text-[10px] tracking-[0.22em] text-[#667085] uppercase">
              CAMERA ORBIT
            </div>
            <div className="mt-1 font-mono-tech text-xs font-medium text-[#E4E7EC]">
              {chapter.angleRange}
            </div>
            <div className="mt-1 font-mono-tech text-[10px] tracking-[0.16em] text-[#98A2B3]">
              SECTOR {chapter.index} / 03
            </div>
          </div>
        </div>
      </div>

      {/* Synchronized Chapter Callout Card */}
      <div className="mx-auto flex w-full max-w-7xl flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
        <div className="w-full max-w-md pointer-events-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={chapter.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="glass-panel p-6 sm:p-7 relative overflow-hidden"
            >
              <div
                className="absolute top-0 left-0 h-full w-1 transition-colors duration-300"
                style={{ backgroundColor: accentHex }}
              />

              <div className="flex items-center justify-between font-mono-tech text-[10px] tracking-[0.22em] text-[#98A2B3] uppercase">
                <span>
                  CHAPTER {chapter.index} · {chapter.tag}
                </span>
                <span className="text-[#E4E7EC]">{chapter.angleRange}</span>
              </div>

              <h3 className="mt-3 font-display text-2xl sm:text-3xl font-bold uppercase leading-tight text-[#F4F6F9]">
                {chapter.title}
              </h3>

              <p className="mt-1.5 font-mono-tech text-[11px] tracking-[0.12em] text-[#E11D2E]">
                {chapter.subtitle}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-[#C2C9D6]">
                {chapter.description}
              </p>

              <div className="mt-5 grid grid-cols-3 gap-3 border-t border-white/[0.08] pt-4">
                {chapter.specs.map((spec) => (
                  <div key={spec.label}>
                    <div className="font-mono-tech text-[9px] tracking-[0.14em] text-[#667085] uppercase">
                      {spec.label}
                    </div>
                    <div className="mt-1 font-mono-tech text-xs sm:text-sm font-semibold text-[#F4F6F9]">
                      {spec.value}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Chapter Indicator Stepper */}
        <div className="glass-panel px-5 py-4 w-full lg:w-80">
          <div className="flex items-center justify-between font-mono-tech text-[10px] tracking-[0.2em] text-[#667085] uppercase mb-3">
            <span>INSPECTION PROGRESS</span>
            <span className="text-[#E4E7EC]">360° LIVE</span>
          </div>
          <div className="h-1 w-full bg-white/10 overflow-hidden mb-4">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left"
              style={{ transform: 'scaleX(0)', backgroundColor: accentHex }}
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {ORBIT_CHAPTERS.map((ch, idx) => {
              const isActive = idx === activeChapter;
              return (
                <div
                  key={ch.id}
                  className={`border px-2.5 py-2 transition-colors ${
                    isActive
                      ? 'border-white/30 bg-white/[0.07] text-[#F4F6F9]'
                      : 'border-white/[0.06] text-[#667085]'
                  }`}
                >
                  <div className="font-mono-tech text-[10px] text-[#E11D2E]">{ch.index}</div>
                  <div className="mt-0.5 font-mono-tech text-[9px] tracking-[0.12em] uppercase truncate">
                    {ch.tag.split(' ')[0]}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
