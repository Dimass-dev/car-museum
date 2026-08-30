# Interactive 3D Product Configurator & Virtual Showroom (Ferrari 458 Italia Concept)

> **Interactive 3D product configurator & virtual showroom template — easily adaptable for automotive, furniture, or consumer electronics; zero external HDRI/CDN dependencies, single-pass 60 FPS WebGL rendering, smooth scroll-driven camera choreography.**

## Live Demo & Preview

- **Live Demo:** `[Live Demo URL — Coming Soon]`
- **Preview Video / GIF (15–30s):**

```text
[Insert 15–30s walkthrough GIF/MP4 showing 360° scroll orbit, live PBR clearcoat paint switching, wheel/trim finishes, and camera angle presets]
```

## Business Value & Adaptability

Built as a production-grade interactive showcase architecture for brands that need high-conversion 3D product storytelling on the web without heavy loading screens or fragile third-party asset dependencies:

- **Drop-in Product Swap:** Replace `public/models/car.glb` and material tags to showcase vehicles, luxury furniture, watches, audio hardware, or industrial consumer electronics.
- **Zero External CDN / HDRI Dependencies:** Self-hosted Draco WASM/JS decoders (`public/draco/`) and procedural studio softbox lighting (`Environment` + `Lightformer`) keep first paint fast, deterministic, and immune to third-party CDN outages.
- **Smooth 60 FPS Performance:** Single-pass WebGL rendering, baked single-frame `ContactShadows`, DPR clamping (`[1, 1.5]`), and mutable `scrollRef` synchronization (zero React `useState` updates during scroll ticks) maintain fluid frame pacing across desktop and mobile.
- **Guided Storytelling to Conversion:** Transitions seamlessly from editorial hero and pinned 360° product inspection into animated spec telemetry, CAD engineering breakdowns, and an interactive configurator + inquiry capture CTA.

## Key Technical Highlights

- **Compact 1.68 MB Draco GLB + Self-Hosted Decoder:** `public/models/car.glb` (`glTF 2.0` with `KHR_draco_mesh_compression`, 51 meshes, 17 PBR materials) decoded locally via `public/draco/`.
- **Real-Time PBR Clearcoat Paint & Trim Switching:** Physical automotive clearcoat (`MeshPhysicalMaterial`) with smooth per-frame color, metalness, and roughness interpolation across 5 iconic Ferrari paint codes (*Rosso Corsa*, *Giallo Modena*, *Nero Daytona*, *Grigio Silverstone*, *Blu Tour de France*) and 3 forged wheel/cabin/carbon packages (*Corsa Graphite*, *Forged Titanium*, *Scuderia Gold*).
- **Continuous Scroll-Driven Camera Choreography:** `GSAP ScrollTrigger` synced with `Lenis` smooth scrolling drives continuous `smoothstep` camera regime blending (Hero → Pinned 360° Orbit → Telemetry/CAD Silhouette → Configurator Presets) with critically damped framing (`THREE.MathUtils.damp`).
- **Baked Contact Shadows & Studio Turntable:** Single-frame baked `ContactShadows`, satin-carbon IBL studio floor, and dynamic accent turntable lighting synchronized to the selected paint finish.

## Experience Sections

1. **Hero** — Dramatic 3/4 studio framing, telemetry grid overlay, and key headline figures (`3.4 S`, `570 PS`, `325 KM/H`, `9,000 RPM`).
2. **360° Showroom (Pinned ScrollTrigger)** — Full 360° turntable orbit with a live radial degree HUD (`000°–360°`) and three synchronized chapters: *Aero · Pininfarina*, *Chassis & Brembo CCM*, and *Engine · 4.5L V8 F136*.
3. **Performance Telemetry** — Scroll-triggered counter animations, load bars, and a 9,000 RPM redline rev-band visualization.
4. **Engineering Detail Gallery** — Asymmetric editorial grid with subtle GSAP parallax and bespoke inline SVG CAD diagrams (Pininfarina aero profile, Manettino cluster, 398 mm Brembo CCM rotor, 42/58 mid-engine layout).
5. **Atelier Configurator & Inquiry Flow** — Live exterior clearcoat & wheel/cabin finish selector, 5 interactive camera angles (*Auto*, *3/4 Front*, *Profile*, *Rear V8*, *Top*), live specification summary, and private viewing request form.

## Tech Stack

- **React 18 + TypeScript + Vite 6**
- **Three.js + `@react-three/fiber` + `@react-three/drei`**
- **GSAP (`ScrollTrigger`) + Lenis**
- **Framer Motion + Lucide React**
- **Tailwind CSS**

## Disclaimer & 3D Model Attribution

> **Unofficial Concept / Technical Demo:** This project is an independent portfolio showcase and technical WebGL demonstration created strictly for demonstration purposes. It is **not affiliated with, sponsored by, or endorsed by Ferrari S.p.A.** All vehicle names, paint designations, and trademarks are the property of their respective owners.

- **3D Model Attribution:** The Ferrari 458 Italia 3D asset (`public/models/car.glb`, ~1.68 MB Draco-compressed GLB) is sourced from [`mrdoob/three.js`](https://github.com/mrdoob/three.js/blob/dev/examples/models/gltf/ferrari.glb) (`examples/models/gltf/ferrari.glb`).

## Local Development & Production Build

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Run TypeScript type-checking and build for production:

```bash
npx tsc --noEmit
npm run build
```

Preview the production bundle locally:

```bash
npm run preview
```
