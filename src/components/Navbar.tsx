import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import type { ScrollStateRef, SectionId } from '../types/scene';

interface NavbarProps {
  scrollRef: React.MutableRefObject<ScrollStateRef>;
  accentHex: string;
  onNavigate: (sectionId: SectionId) => void;
}

const NAV_ITEMS: Array<{ id: SectionId; label: string; index: string }> = [
  { id: 'hero', label: 'OVERVIEW', index: '01' },
  { id: 'orbit', label: '360° SHOWROOM', index: '02' },
  { id: 'telemetry', label: 'TELEMETRY', index: '03' },
  { id: 'gallery', label: 'DETAILS', index: '04' },
  { id: 'configurator', label: 'CONFIGURATOR', index: '05' },
];

export const Navbar: React.FC<NavbarProps> = ({ scrollRef, accentHex, onNavigate }) => {
  const barRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let lastBarProgress = -1;
    let lastPct = -1;

    const update = () => {
      const p = scrollRef.current.progress;
      const roundedBar = Math.round(p * 1000) / 1000;
      if (barRef.current && roundedBar !== lastBarProgress) {
        lastBarProgress = roundedBar;
        barRef.current.style.transform = `scaleX(${roundedBar})`;
      }
      const pct = Math.round(p * 100);
      if (pctRef.current && pct !== lastPct) {
        lastPct = pct;
        pctRef.current.textContent = `${String(pct).padStart(3, '0')}%`;
      }
    };

    gsap.ticker.add(update);
    return () => {
      gsap.ticker.remove(update);
    };
  }, [scrollRef]);

  return (
    <header className="fixed top-0 left-0 right-0 z-40 border-b border-white/[0.08] bg-[#0b0c0e]/75 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Emblem */}
        <button
          type="button"
          onClick={() => onNavigate('hero')}
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <span
            className="h-6 w-1.5 transition-colors duration-300"
            style={{ backgroundColor: accentHex }}
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-semibold tracking-[0.14em] text-[#F4F6F9]">
                FERRARI 458
              </span>
              <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[#98A2B3] border border-white/15 px-1.5 py-0.5">
                TIPO F142
              </span>
            </div>
            <p className="font-mono-tech text-[9px] tracking-[0.24em] text-[#667085] uppercase">
              ITALIA · PININFARINA · MARANELLO
            </p>
          </div>
        </button>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className="group flex items-center gap-1.5 font-mono-tech text-[11px] tracking-[0.18em] text-[#98A2B3] transition-colors hover:text-[#F4F6F9]"
            >
              <span className="text-[10px] text-[#E11D2E] opacity-80 group-hover:opacity-100">
                {item.index}
              </span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Live Telemetry Readout */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.2em] text-[#98A2B3]">
            <span
              className="h-2 w-2 rounded-full animate-pulse"
              style={{ backgroundColor: accentHex }}
            />
            <span>SCROLL</span>
            <span ref={pctRef} className="text-[#F4F6F9]">
              000%
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('configurator')}
            className="border border-[#E11D2E]/60 bg-[#E11D2E]/15 px-3.5 py-1.5 font-mono-tech text-[10px] font-semibold tracking-[0.2em] text-[#F4F6F9] uppercase transition-all hover:bg-[#E11D2E] hover:border-[#E11D2E]"
          >
            PAINT &amp; SPECS
          </button>
        </div>
      </div>

      {/* Scroll Progress Hairline */}
      <div className="h-[2px] w-full bg-white/[0.06] overflow-hidden">
        <div
          ref={barRef}
          className="h-full w-full origin-left transition-colors duration-300"
          style={{
            transform: 'scaleX(0)',
            backgroundColor: accentHex,
          }}
        />
      </div>
    </header>
  );
};
