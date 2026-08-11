export type SectionId = 'hero' | 'orbit' | 'telemetry' | 'gallery' | 'configurator';

export type CameraPreset = 'auto' | 'front' | 'side' | 'rear' | 'top';

export type TrimFinish = 'carbon-graphite' | 'forged-silver' | 'scuderia-gold';

export interface ScrollStateRef {
  /** Overall page scroll progress 0..1 */
  progress: number;
  /** Pinned 360° showroom orbit progress 0..1 */
  orbitProgress: number;
  /** Configurator visibility weight 0..1 */
  configuratorWeight: number;
  /** Gallery/telemetry dim weight 0..1 */
  backdropDim: number;
  /** Current Lenis scroll velocity */
  velocity: number;
  /** Normalized pointer coordinates -1..1 */
  pointerX: number;
  pointerY: number;
}

export interface PaintPreset {
  id: string;
  name: string;
  ruName: string;
  code: string;
  hex: string;
  swatchHex: string;
  accent: string;
  metalness: number;
  roughness: number;
  clearcoat: number;
  finish: string;
  description: string;
}

export interface TrimPreset {
  id: TrimFinish;
  label: string;
  summary: string;
  rimHex: string;
  rimMetalness: number;
  rimRoughness: number;
  trimHex: string;
  trimRoughness: number;
  carbonHex: string;
  carbonClearcoat: number;
}

export interface OrbitChapter {
  id: string;
  index: string;
  tag: string;
  title: string;
  subtitle: string;
  description: string;
  specs: Array<{ label: string; value: string }>;
  angleRange: string;
}

export interface TelemetryMetric {
  id: string;
  label: string;
  value: number;
  decimals: number;
  unit: string;
  prefix?: string;
  suffix?: string;
  detail: string;
  barPercent: number;
}

export interface DetailCardItem {
  id: string;
  code: string;
  category: string;
  title: string;
  description: string;
  metrics: string[];
  span: 'wide' | 'tall' | 'standard';
  diagram: 'silhouette' | 'cockpit' | 'wheels' | 'engine';
}
