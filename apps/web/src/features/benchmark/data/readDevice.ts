import type { DeviceInfo } from '../types/benchmark';

interface ModelHints {
  readonly userAgentData?: {
    readonly getHighEntropyValues: (
      hints: readonly string[],
    ) => Promise<{ readonly model?: string; readonly platformVersion?: string }>;
  };
  readonly deviceMemory?: number;
}

const readGpu = (): string | null => {
  const context = document.createElement('canvas').getContext('webgl2');
  const extension = context?.getExtension('WEBGL_debug_renderer_info');
  if (!context || !extension) return null;
  return String(context.getParameter(extension.UNMASKED_RENDERER_WEBGL));
};

const readModel = async ({ userAgentData }: ModelHints): Promise<string | null> => {
  // The model is extra information, so a refusal must not lose the measurement.
  const values = await userAgentData
    ?.getHighEntropyValues(['model', 'platformVersion'])
    .catch(() => null);
  if (!values?.model) return null;
  return `${values.model} (${values.platformVersion ?? '?'})`;
};

export const readDevice = async (): Promise<DeviceInfo> => {
  const hints = navigator as Navigator & ModelHints;
  return {
    gpu: readGpu(),
    isMotionReduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    memoryGigabytes: hints.deviceMemory ?? null,
    model: await readModel(hints),
    pixelRatio: window.devicePixelRatio,
    userAgent: navigator.userAgent,
    viewport: `${window.innerWidth}x${window.innerHeight}`,
  };
};
