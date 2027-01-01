import { notFound } from 'next/navigation';

import { BenchmarkScreen } from '@features/benchmark/components/BenchmarkScreen';
import { isBenchmarkEnabled } from '@features/benchmark/data/isBenchmarkEnabled';
import { readOptions } from '@features/benchmark/data/readOptions';

interface PerformancePageProps {
  readonly searchParams: Promise<Readonly<Record<string, string | string[]>>>;
}

export default async function PerformancePage({ searchParams }: PerformancePageProps) {
  if (!isBenchmarkEnabled(process.env)) notFound();
  return <BenchmarkScreen {...readOptions(await searchParams)} />;
}
