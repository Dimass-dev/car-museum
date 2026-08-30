import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDownRight, Gauge, Sliders } from 'lucide-react';
import type { SectionId } from '../types/scene';

interface HeroSectionProps {
  accentHex: string;
  onNavigate: (sectionId: SectionId) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ accentHex, onNavigate }) => {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 34,
        opacity: 0,
        duration: 0.95,
        stagger: 0.09,
        ease: 'power3.out',
        delay: 0.15,
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={containerRef}
      className="relative z-10 flex min-h-screen flex-col justify-between pt-24 pb-10 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      {/* Subtle architectural motorsport grid & speed lines */}
      <div className="pointer-events-none absolute inset-0 telemetry-grid opacity-55" />
      <div className="pointer-events-none absolute inset-0 speed-lines opacity-65" />

      {/* Top Motorsport Metadata Strip */}
      <div className="relative mx-auto w-full max-w-7xl flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div className="hero-reveal flex items-center gap-3 font-mono-tech text-[11px] tracking-[0.22em] text-[#98A2B3] uppercase">
          <span
            className="inline-block h-2 w-2"
            style={{ backgroundColor: accentHex }}
          />
          <span>MARANELLO · PININFARINA · CONCEPT SHOWROOM</span>
        </div>
        <div className="hero-reveal flex items-center gap-6 font-mono-tech text-[11px] tracking-[0.2em] text-[#667085]">
          <span>CHASSIS: TIPO F142</span>
          <span className="hidden sm:inline">7-SPEED F1 DCT</span>
          <span className="text-[#E4E7EC]">4.5L V8 F136</span>
        </div>
      </div>

      {/* Main Asymmetric Editorial Headline */}
      <div className="relative mx-auto my-auto w-full max-w-7xl py-12 lg:py-16">
        <div className="max-w-xl">
          <div className="hero-reveal inline-flex items-center gap-2.5 border border-white/15 bg-[#0b0c0e]/70 px-3 py-1.5 backdrop-blur-sm mb-5">
            <span
              className="h-1.5 w-6"
              style={{ backgroundColor: accentHex }}
            />
            <span className="font-mono-tech text-[11px] font-medium tracking-[0.22em] text-[#E4E7EC] uppercase">
              NATURALLY ASPIRATED V8 · 9,000 RPM
            </span>
          </div>

          <h1 className="hero-reveal font-display text-6xl sm:text-7xl lg:text-[5.75rem] font-bold uppercase leading-[0.9] tracking-[-0.01em] text-[#F4F6F9]">
            FERRARI 458
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-[#E4E7EC] via-[#98A2B3] to-[#667085]">
              ITALIA
            </span>
          </h1>

          <p className="hero-reveal mt-6 max-w-md text-sm sm:text-base leading-relaxed text-[#B8C0CC]">
            The final naturally aspirated mid-engine V8 berlinetta from Maranello, sculpted by
            Pininfarina. Flat-plane crank, 570 PS at 9,000 RPM, 1,380 kg dry weight, and Formula 1
            engineering through every apex.
          </p>

          {/* Action Buttons */}
          <div className="hero-reveal mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('orbit')}
              className="group inline-flex items-center gap-3 bg-[#E11D2E] px-6 py-3.5 font-mono-tech text-xs font-semibold tracking-[0.2em] text-white uppercase transition-all hover:bg-[#ff2a3c]"
            >
              <Gauge className="h-4 w-4" />
              <span>360° SHOWROOM</span>
              <ArrowDownRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('configurator')}
              className="inline-flex items-center gap-2.5 border border-white/20 bg-[#0b0c0e]/75 px-6 py-3.5 font-mono-tech text-xs font-medium tracking-[0.2em] text-[#E4E7EC] uppercase backdrop-blur-md transition-all hover:border-white/50 hover:bg-white/[0.06]"
            >
              <Sliders className="h-4 w-4 text-[#E11D2E]" />
              <span>CONFIGURATOR</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Live Spec Bar */}
      <div className="relative mx-auto w-full max-w-7xl">
        <div className="hero-reveal grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/[0.08] border border-white/[0.08] backdrop-blur-md">
          {[
            { label: '0–100 KM/H', value: '3.4 S' },
            { label: 'OUTPUT', value: '570 PS' },
            { label: 'TOP SPEED', value: '325 KM/H' },
            { label: 'REDLINE', value: '9,000 RPM' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-[#0b0c0e]/82 px-5 py-4 flex flex-col justify-between"
            >
              <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#667085] uppercase">
                {stat.label}
              </span>
              <span className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-wide text-[#F4F6F9]">
                {stat.value}
              </span>
            </div>
          ))}
        </div>

        {/* Scroll Cue */}
        <div className="hero-reveal mt-5 flex items-center justify-between font-mono-tech text-[10px] tracking-[0.24em] text-[#667085] uppercase">
          <span>SCROLL TO EXPLORE 360° SHOWROOM</span>
          <span className="flex items-center gap-2 text-[#98A2B3]">
            <span className="h-px w-8 bg-[#E11D2E]" />
            <span>01 / 05</span>
          </span>
        </div>
      </div>
    </section>
  );
};
