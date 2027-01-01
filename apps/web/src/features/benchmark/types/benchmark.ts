import type { Binder, Card } from '@bindercraft/domain';

export interface BenchmarkOptions {
  readonly cycles: number;
  readonly leafCount: number;
}

export interface FrameSummary {
  readonly fps: number;
  readonly frames: number;
  readonly medianMs: number;
  readonly p95Ms: number;
  readonly worstMs: number;
}

export interface GpuUsage {
  readonly buffers: number;
  readonly textureMegabytes: number;
  readonly textures: number;
}

export interface GpuTracker {
  readonly read: () => GpuUsage;
  readonly restore: () => void;
}

export interface MemorySample extends GpuUsage {
  readonly heapMegabytes: number | null;
}

export interface FrameRecorder {
  readonly stop: () => readonly number[];
}

export type BenchmarkPhase = 'flat' | 'spatial' | 'reduced';

export interface BenchmarkStep {
  readonly cycle: number;
  readonly phase: BenchmarkPhase;
}

export interface BenchmarkStage {
  readonly flatPages: number;
  readonly flatTurnMs: number;
  readonly spreads: number;
  readonly hasFailed: () => boolean;
  readonly isDisturbed: () => boolean;
  readonly nextFrame: () => Promise<void>;
  readonly readMemory: () => MemorySample;
  readonly recordFrames: () => FrameRecorder;
  readonly showFlatPage: (index: number) => void;
  readonly showSpatial: (pixelRatio: number) => void;
  readonly showSpread: (index: number) => void;
  readonly wait: (milliseconds: number) => Promise<void>;
}

export interface PhaseResult {
  readonly frames: FrameSummary;
  readonly memory: readonly MemorySample[];
  // One summary for each pass shows a device that slows down as it heats.
  readonly passes: readonly FrameSummary[];
  readonly pixelRatio: number | null;
  readonly turns: number;
}

export interface BenchmarkResults {
  readonly flat: PhaseResult;
  readonly idleFps: number;
  readonly isInterrupted: boolean;
  readonly reduced: PhaseResult | null;
  readonly spatial: PhaseResult | null;
}

export interface DeviceInfo {
  readonly gpu: string | null;
  readonly isMotionReduced: boolean;
  readonly memoryGigabytes: number | null;
  readonly model: string | null;
  readonly pixelRatio: number;
  readonly userAgent: string;
  readonly viewport: string;
}

export interface BenchmarkReport extends BenchmarkResults {
  readonly cards: number;
  readonly device: DeviceInfo;
  readonly leaves: number;
}

export interface BenchmarkFixture {
  readonly binder: Binder;
  readonly cards: readonly Card[];
  readonly pictures: Readonly<Record<string, string>>;
}

export type BenchmarkSetup =
  | { readonly status: 'idle' }
  | { readonly status: 'preparing'; readonly done: number; readonly total: number }
  | { readonly status: 'failed' }
  | { readonly status: 'ready'; readonly fixture: BenchmarkFixture };
