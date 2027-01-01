export const isBenchmarkEnabled = (
  environment: Readonly<Record<string, string | undefined>>,
): boolean =>
  environment.VERCEL_ENV === 'preview' || environment.BENCHMARK_ENABLED === '1';
