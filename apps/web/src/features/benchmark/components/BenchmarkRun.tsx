import { SpreadPages } from '@features/binder/components/workspace/SpreadPages';
import { PixelRatioLimitContext } from '@features/viewer/hooks/usePixelRatioLimit';
import { useMessages } from '@i18n/useMessages';

import { useBenchmarkRun } from '../hooks/useBenchmarkRun';
import type { BenchmarkFixture } from '../types/benchmark';
import { BenchmarkResults } from './BenchmarkResults';

interface BenchmarkRunProps {
  readonly cycles: number;
  readonly fixture: BenchmarkFixture;
}

export const BenchmarkRun = ({ cycles, fixture }: BenchmarkRunProps) => {
  const messages = useMessages();
  const { isOpen, pixelRatio, report, step } = useBenchmarkRun(fixture, cycles);

  if (report) return <BenchmarkResults report={report} />;

  const status = step
    ? messages.benchmark.running(messages.benchmark.phases[step.phase], step.cycle)
    : messages.common.loading;
  const pages = isOpen ? <SpreadPages /> : null;

  return (
    <PixelRatioLimitContext value={pixelRatio}>
      <p role="status">{status}</p>
      {pages}
    </PixelRatioLimitContext>
  );
};
