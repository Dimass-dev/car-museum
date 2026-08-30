import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TELEMETRY_METRICS } from '../data/carSpecs';
import type { ScrollStateRef } from '../types/scene';

gsap.registerPlugin(ScrollTrigger);

interface TelemetrySectionProps {
  scrollRef: React.MutableRefObject<ScrollStateRef>;
  accentHex: string;
}

function formatTelemetryNumber(val: number, decimals: number): string {
  if (decimals > 0) {
    return val.toFixed(decimals);
  }
  return Math.round(val)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export const TelemetrySection: React.FC<TelemetrySectionProps> = ({
  scrollRef,
  accentHex,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const valueRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const barRefs = useRef<Array<HTMLDivElement | null>>([]);
  const rpmNeedleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      // Dim 3D backdrop subtly while telemetry is in view
      ScrollTrigger.create({
        trigger: el,
        start: 'top 80%',
        end: 'bottom 20%',
        onUpdate: (self) => {
          const edge = Math.min(self.progress * 4, (1 - self.progress) * 4, 1);
          scrollRef.current.backdropDim = Math.max(scrollRef.current.backdropDim * 0.2, edge);
        },
        onLeave: () => {
          scrollRef.current.backdropDim = 0.7;
        },
        onLeaveBack: () => {
          scrollRef.current.backdropDim = 0;
        },
      });

      // Animate numeric counters & telemetry bars once on scroll enter
      ScrollTrigger.create({
        trigger: el,
        start: 'top 72%',
        once: true,
        onEnter: () => {
          TELEMETRY_METRICS.forEach((metric, index) => {
            const proxy = { val: 0 };
            const node = valueRefs.current[index];
            const bar = barRefs.current[index];

            gsap.to(proxy, {
              val: metric.value,
              duration: 1.55,
              delay: index * 0.08,
              ease: 'power3.out',
              onUpdate: () => {
                if (node) {
                  node.textContent = formatTelemetryNumber(proxy.val, metric.decimals);
                }
              },
            });

            if (bar) {
              gsap.fromTo(
                bar,
                { scaleX: 0 },
                {
                  scaleX: metric.barPercent / 100,
                  duration: 1.4,
                  delay: index * 0.08,
                  ease: 'power3.out',
                }
              );
            }
          });

          if (rpmNeedleRef.current) {
            gsap.fromTo(
              rpmNeedleRef.current,
              { scaleX: 0 },
              {
                scaleX: 0.9,
                duration: 1.9,
                ease: 'expo.out',
              }
            );
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [scrollRef]);

  return (
    <section
      id="telemetry"
      ref={sectionRef}
      className="relative z-10 py-28 sm:py-36 px-4 sm:px-6 lg:px-8 border-t border-white/[0.08]"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-14">
          <div>
            <div className="flex items-center gap-2.5 font-mono-tech text-[11px] tracking-[0.22em] text-[#98A2B3] uppercase">
              <span className="h-1.5 w-5" style={{ backgroundColor: accentHex }} />
              <span>03 / 05 · PERFORMANCE TELEMETRY</span>
            </div>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight text-[#F4F6F9]">
              NUMBERS BORN AT FIORANO
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[#98A2B3]">
            Chassis dynamics and electronic controls were honed alongside Michael Schumacher at
            Ferrari&apos;s Fiorano test track — from E-Diff3 torque vectoring to the immediate
            response of the 9,000 RPM F136 V8.
          </p>
        </div>

        {/* Telemetry Counter Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {TELEMETRY_METRICS.map((metric, idx) => (
            <div
              key={metric.id}
              className="carbon-card group relative p-6 sm:p-8 transition-colors hover:border-white/25"
            >
              <div className="flex items-center justify-between font-mono-tech text-[10px] tracking-[0.22em] text-[#667085] uppercase">
                <span>{metric.label}</span>
                <span className="text-[#98A2B3]">CH-{String(idx + 1).padStart(2, '0')}</span>
              </div>

              <div className="mt-5 flex items-baseline gap-2.5">
                <span
                  ref={(el) => {
                    valueRefs.current[idx] = el;
                  }}
                  className="font-display text-6xl sm:text-7xl font-bold leading-none tracking-tight text-[#F4F6F9] font-mono-tech"
                >
                  {metric.decimals > 0 ? '0.0' : '0'}
                </span>
                <span
                  className="font-display text-lg sm:text-xl font-semibold uppercase tracking-wider"
                  style={{ color: accentHex }}
                >
                  {metric.unit}
                </span>
              </div>

              {/* Telemetry Load Bar */}
              <div className="mt-6 h-[3px] w-full bg-white/[0.08] overflow-hidden">
                <div
                  ref={(el) => {
                    barRefs.current[idx] = el;
                  }}
                  className="h-full w-full origin-left"
                  style={{
                    transform: 'scaleX(0)',
                    background: `linear-gradient(90deg, #E4E7EC 0%, ${accentHex} 100%)`,
                  }}
                />
              </div>

              <p className="mt-4 text-xs sm:text-sm leading-relaxed text-[#98A2B3]">
                {metric.detail}
              </p>
            </div>
          ))}
        </div>

        {/* Full-Width Redline RPM Telemetry Bar */}
        <div className="mt-8 carbon-card p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: accentHex }}
              />
              <span className="font-mono-tech text-xs tracking-[0.22em] text-[#E4E7EC] uppercase">
                4.5L V8 F136 REV BAND · 9,000 RPM REDLINE
              </span>
            </div>
            <span className="font-mono-tech text-xs text-[#98A2B3]">
              FIRING ORDER: 1-5-3-7-4-8-2-6
            </span>
          </div>

          <div className="relative h-5 w-full bg-white/[0.05] border border-white/[0.08] overflow-hidden">
            {/* Redline Zone Marker (9000–10000) */}
            <div className="absolute right-0 top-0 bottom-0 w-[10%] bg-[#E11D2E]/25 border-l border-[#E11D2E]/60" />
            <div
              ref={rpmNeedleRef}
              className="h-full w-full origin-left"
              style={{
                transform: 'scaleX(0)',
                background:
                  'linear-gradient(90deg, #3f4652 0%, #98A2B3 52%, #E4E7EC 75%, #E11D2E 90%, #FF2A3C 100%)',
              }}
            />
          </div>

          <div className="mt-2.5 flex justify-between font-mono-tech text-[10px] tracking-[0.14em] text-[#667085]">
            {['0', '1K', '2K', '3K', '4K', '5K', '6K', '7K', '8K', '9K', '10K'].map((tick, i) => (
              <span key={tick} className={i >= 9 ? 'text-[#E11D2E] font-semibold' : ''}>
                {tick}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
