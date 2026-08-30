import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DETAIL_CARDS } from '../data/carSpecs';
import type { DetailCardItem, ScrollStateRef } from '../types/scene';

gsap.registerPlugin(ScrollTrigger);

interface DetailGalleryProps {
  scrollRef: React.MutableRefObject<ScrollStateRef>;
  accentHex: string;
}

const TechnicalDiagram: React.FC<{
  type: DetailCardItem['diagram'];
  accentHex: string;
}> = ({ type, accentHex }) => {
  if (type === 'silhouette') {
    return (
      <svg
        viewBox="0 0 560 210"
        className="h-44 sm:h-52 w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Subtle blueprint grid */}
        <path
          d="M0 40H560M0 90H560M0 140H560M0 180H560M110 0V210M280 0V210M450 0V210"
          stroke="rgba(228,231,236,0.06)"
          strokeWidth="1"
        />
        {/* Airflow streamlines */}
        <path
          d="M20 142C98 134 148 76 250 62C350 48 438 74 532 68"
          stroke={accentHex}
          strokeWidth="1.5"
          strokeDasharray="6 5"
          opacity="0.85"
        />
        <path
          d="M32 124C122 114 172 52 270 42C364 32 448 54 536 50"
          stroke="rgba(228,231,236,0.32)"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        {/* Ferrari 458 Italia Pininfarina side silhouette */}
        <path
          d="M58 156L76 132L134 108L212 70L302 68L398 96L478 108L500 138L482 156H432C426 124 374 124 368 156H188C182 124 130 124 124 156H58Z"
          stroke="#E4E7EC"
          strokeWidth="2"
          fill="rgba(228,231,236,0.04)"
        />
        {/* Greenhouse glass & rear flying buttress */}
        <path
          d="M170 104L222 76H298L348 100H170Z"
          stroke="rgba(228,231,236,0.55)"
          strokeWidth="1.2"
          fill="rgba(228,231,236,0.08)"
        />
        {/* Aero intake & front elastic winglet highlight */}
        <path
          d="M338 106L372 102L362 124L334 122Z"
          fill={accentHex}
          fillOpacity="0.25"
          stroke={accentHex}
          strokeWidth="1.4"
        />
        <path
          d="M68 148L108 142L102 154H64Z"
          fill={accentHex}
          fillOpacity="0.28"
          stroke={accentHex}
          strokeWidth="1.2"
        />
        {/* Wheels */}
        <circle cx="156" cy="156" r="26" stroke="#E4E7EC" strokeWidth="2" />
        <circle cx="156" cy="156" r="14" stroke="rgba(228,231,236,0.45)" strokeWidth="1.2" />
        <circle cx="400" cy="156" r="27" stroke="#E4E7EC" strokeWidth="2" />
        <circle cx="400" cy="156" r="15" stroke="rgba(228,231,236,0.45)" strokeWidth="1.2" />
        {/* Dimension callouts */}
        <line x1="58" y1="194" x2="496" y2="194" stroke="rgba(228,231,236,0.35)" strokeWidth="1" />
        <text x="236" y="188" fill="#98A2B3" fontSize="10" fontFamily="JetBrains Mono">
          L = 4,527 MM
        </text>
        <text x="366" y="88" fill={accentHex} fontSize="10" fontFamily="JetBrains Mono">
          PININFARINA AERO
        </text>
      </svg>
    );
  }

  if (type === 'cockpit') {
    return (
      <svg
        viewBox="0 0 340 240"
        className="h-52 w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Ferrari Cluster Frame */}
        <rect
          x="16"
          y="20"
          width="308"
          height="196"
          rx="4"
          stroke="rgba(228,231,236,0.22)"
          fill="rgba(11,12,14,0.85)"
        />
        {/* Central Yellow/Red Tachometer Dial */}
        <circle
          cx="170"
          cy="122"
          r="66"
          stroke="rgba(245,196,0,0.2)"
          strokeWidth="10"
          strokeDasharray="310 120"
          transform="rotate(140 170 122)"
        />
        <circle
          cx="170"
          cy="122"
          r="66"
          stroke={accentHex}
          strokeWidth="10"
          strokeDasharray="265 180"
          transform="rotate(140 170 122)"
        />
        <text
          x="170"
          y="112"
          textAnchor="middle"
          fill="#F4F6F9"
          fontSize="30"
          fontWeight="700"
          fontFamily="Oswald"
        >
          F1 · 4
        </text>
        <text
          x="170"
          y="136"
          textAnchor="middle"
          fill={accentHex}
          fontSize="11"
          fontFamily="JetBrains Mono"
        >
          9,000 RPM
        </text>
        <text
          x="170"
          y="162"
          textAnchor="middle"
          fill="#98A2B3"
          fontSize="12"
          fontFamily="JetBrains Mono"
        >
          262 KM/H
        </text>
        {/* Left Manettino Dial */}
        <circle cx="62" cy="118" r="24" stroke="rgba(228,231,236,0.25)" />
        <line x1="62" y1="118" x2="77" y2="104" stroke={accentHex} strokeWidth="2.2" />
        <circle cx="62" cy="118" r="4" fill={accentHex} />
        <text x="62" y="158" textAnchor="middle" fill="#98A2B3" fontSize="9" fontFamily="JetBrains Mono">
          RACE
        </text>
        {/* Right VDA Telemetry HUD */}
        <text x="278" y="96" textAnchor="middle" fill="#667085" fontSize="9" fontFamily="JetBrains Mono">
          VDA STATUS
        </text>
        <text x="278" y="112" textAnchor="middle" fill="#E4E7EC" fontSize="11" fontFamily="JetBrains Mono">
          GO · OPT
        </text>
        <text x="278" y="138" textAnchor="middle" fill="#667085" fontSize="9" fontFamily="JetBrains Mono">
          FIORANO
        </text>
        <text x="278" y="154" textAnchor="middle" fill={accentHex} fontSize="11" fontFamily="JetBrains Mono">
          1:25.00
        </text>
        {/* Header bar */}
        <text x="32" y="42" fill="#98A2B3" fontSize="9" fontFamily="JetBrains Mono">
          MANETTINO · F1 SHIFT-LIGHT TELEMETRY
        </text>
      </svg>
    );
  }

  if (type === 'wheels') {
    return (
      <svg
        viewBox="0 0 320 210"
        className="h-44 sm:h-48 w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer Tire */}
        <circle cx="152" cy="106" r="78" stroke="rgba(228,231,236,0.28)" strokeWidth="14" />
        {/* 20" Forged 5-Spoke Ferrari Star Rim */}
        <circle cx="152" cy="106" r="64" stroke="#E4E7EC" strokeWidth="2" />
        {/* 398mm Brembo Carbon Ceramic Rotor */}
        <circle
          cx="152"
          cy="106"
          r="50"
          stroke="rgba(228,231,236,0.45)"
          strokeWidth="1.5"
          strokeDasharray="3 5"
        />
        {/* 5 Signature Ferrari Star Spokes */}
        {[0, 72, 144, 216, 288].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 152 106)`}>
            <path
              d="M152 106L145 64L152 43L159 64Z"
              stroke="rgba(228,231,236,0.6)"
              strokeWidth="1.6"
            />
          </g>
        ))}
        {/* 6-Piston Brembo Monoblock Caliper */}
        <path
          d="M196 68C214 82 220 108 210 132L192 122C198 108 195 90 183 80L196 68Z"
          fill={accentHex}
          fillOpacity="0.9"
        />
        {/* Scuderia Yellow Center Cap */}
        <circle cx="152" cy="106" r="13" fill="#F5C400" fillOpacity="0.22" stroke="#F5C400" strokeWidth="2" />
        {/* Callout label */}
        <line x1="215" y1="88" x2="248" y2="62" stroke={accentHex} strokeWidth="1.2" />
        <text x="250" y="56" fill={accentHex} fontSize="10" fontFamily="JetBrains Mono">
          398 MM
        </text>
        <text x="250" y="70" fill="#98A2B3" fontSize="9" fontFamily="JetBrains Mono">
          BREMBO CCM
        </text>
      </svg>
    );
  }

  // 'engine' V8 F136 mid-engine RWD blueprint
  return (
    <svg
      viewBox="0 0 560 210"
      className="h-44 sm:h-52 w-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Chassis top outline */}
      <rect
        x="48"
        y="36"
        width="464"
        height="138"
        rx="48"
        stroke="rgba(228,231,236,0.28)"
        strokeWidth="1.5"
      />
      {/* Front & Rear Axles */}
      <line x1="126" y1="22" x2="126" y2="188" stroke="rgba(228,231,236,0.45)" strokeWidth="1.5" />
      <line x1="424" y1="22" x2="424" y2="188" stroke="rgba(228,231,236,0.45)" strokeWidth="1.5" />
      {/* Wheels */}
      <rect x="104" y="18" width="44" height="14" rx="3" fill="#1B1E24" stroke="#E4E7EC" />
      <rect x="104" y="178" width="44" height="14" rx="3" fill="#1B1E24" stroke="#E4E7EC" />
      <rect x="398" y="16" width="52" height="18" rx="3" fill="#1B1E24" stroke="#E4E7EC" />
      <rect x="398" y="176" width="52" height="18" rx="3" fill="#1B1E24" stroke="#E4E7EC" />
      {/* Mid-Mounted 4.5L F136 V8 Block (8 cylinders, 2 banks of 4) */}
      <rect
        x="294"
        y="62"
        width="96"
        height="86"
        rx="6"
        fill={accentHex}
        fillOpacity="0.16"
        stroke={accentHex}
        strokeWidth="1.8"
      />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <circle cx={312 + i * 20} cy={80} r="6.8" stroke="#F4F6F9" strokeWidth="1.4" />
          <circle cx={312 + i * 20} cy={130} r="6.8" stroke="#F4F6F9" strokeWidth="1.4" />
        </g>
      ))}
      {/* Rear 7-speed F1 DCT Transaxle + Triple Central Exhaust */}
      <rect x="396" y="84" width="38" height="42" rx="4" stroke={accentHex} strokeWidth="1.4" fill="rgba(228,231,236,0.06)" />
      <line x1="496" y1="95" x2="520" y2="95" stroke="#E4E7EC" strokeWidth="2.4" />
      <line x1="496" y1="105" x2="522" y2="105" stroke={accentHex} strokeWidth="2.6" />
      <line x1="496" y1="115" x2="520" y2="115" stroke="#E4E7EC" strokeWidth="2.4" />
      {/* Labels */}
      <text x="126" y="109" textAnchor="middle" fill="#E4E7EC" fontSize="11" fontFamily="JetBrains Mono">
        42% FRONT
      </text>
      <text x="466" y="72" textAnchor="middle" fill={accentHex} fontSize="11" fontFamily="JetBrains Mono">
        58% REAR
      </text>
      <text x="342" y="109" textAnchor="middle" fill="#F4F6F9" fontSize="10" fontFamily="JetBrains Mono">
        4.5 V8 F136
      </text>
    </svg>
  );
};

export const DetailGallery: React.FC<DetailGalleryProps> = ({ scrollRef, accentHex }) => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 80%',
        end: 'bottom 20%',
        onUpdate: () => {
          scrollRef.current.backdropDim = 0.78;
        },
        onLeave: () => {
          scrollRef.current.backdropDim = 0;
        },
      });

      gsap.from('.gallery-card', {
        y: 48,
        opacity: 0,
        duration: 0.85,
        stagger: 0.14,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 74%',
          once: true,
        },
      });

      // Subtle vertical parallax on offset cards
      gsap.to('.gallery-parallax-slow', {
        y: -26,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [scrollRef]);

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="relative z-10 py-28 sm:py-36 px-4 sm:px-6 lg:px-8 border-t border-white/[0.08]"
    >
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-14">
          <div>
            <div className="flex items-center gap-2.5 font-mono-tech text-[11px] tracking-[0.22em] text-[#98A2B3] uppercase">
              <span className="h-1.5 w-5" style={{ backgroundColor: accentHex }} />
              <span>04 / 05 · ENGINEERING DETAIL GALLERY</span>
            </div>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight text-[#F4F6F9]">
              ANATOMY OF THE 458 ITALIA
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[#98A2B3]">
            Every line of the Tipo F142 serves an aerodynamic purpose — from deformable front
            aeroelastic winglets to the glazed decklid framing the naturally aspirated F136 V8.
          </p>
        </div>

        {/* Asymmetric Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {DETAIL_CARDS.map((card, idx) => {
            const colClass =
              card.span === 'wide'
                ? 'lg:col-span-7'
                : card.span === 'tall'
                  ? 'lg:col-span-5 gallery-parallax-slow'
                  : 'lg:col-span-5';

            return (
              <article
                key={card.id}
                className={`gallery-card carbon-card group relative flex flex-col justify-between p-6 sm:p-8 overflow-hidden transition-colors hover:border-white/25 ${colClass}`}
              >
                {/* Top Meta */}
                <div className="flex items-center justify-between font-mono-tech text-[10px] tracking-[0.22em] text-[#667085] uppercase">
                  <span className="text-[#E11D2E]">{card.code}</span>
                  <span>{card.category}</span>
                </div>

                {/* Custom Technical CAD / Telemetry Visual */}
                <div className="my-6 border border-white/[0.06] bg-[#07080A]/80 p-3 sm:p-4 relative overflow-hidden">
                  <TechnicalDiagram type={card.diagram} accentHex={accentHex} />
                  <div className="absolute bottom-2 right-3 font-mono-tech text-[9px] tracking-[0.2em] text-[#667085]">
                    CAD-REV // F142.{idx + 1}
                  </div>
                </div>

                {/* Editorial Copy */}
                <div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase leading-tight text-[#F4F6F9]">
                    {card.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#A7B0BF]">
                    {card.description}
                  </p>

                  {/* Spec Chips */}
                  <div className="mt-5 flex flex-wrap gap-2 pt-4 border-t border-white/[0.08]">
                    {card.metrics.map((m) => (
                      <span
                        key={m}
                        className="border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono-tech text-[10px] tracking-[0.12em] text-[#E4E7EC]"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
