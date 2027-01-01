'use client';

import { Button, Page, PageHeading, PageTitle } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { useBenchmarkSetup } from '../hooks/useBenchmarkSetup';
import type { BenchmarkOptions } from '../types/benchmark';
import { BenchmarkRun } from './BenchmarkRun';
import { BenchmarkSourceProvider } from './BenchmarkSourceProvider';

export const BenchmarkScreen = ({ cycles, leafCount }: BenchmarkOptions) => {
  const messages = useMessages();
  const { prepare, setup } = useBenchmarkSetup(leafCount);
  const start = (
    <Button onClick={() => void prepare()}>{messages.benchmark.start}</Button>
  );
  const contents = {
    idle: () => start,
    failed: () => (
      <>
        <p role="alert">{messages.benchmark.prepareError}</p>
        {start}
      </>
    ),
    preparing: () =>
      setup.status === 'preparing' ? (
        <p role="status">{messages.benchmark.preparing(setup.done, setup.total)}</p>
      ) : null,
    ready: () =>
      setup.status === 'ready' ? (
        <BenchmarkSourceProvider fixture={setup.fixture}>
          <BenchmarkRun cycles={cycles} fixture={setup.fixture} />
        </BenchmarkSourceProvider>
      ) : null,
  };

  return (
    <Page>
      <PageHeading>
        <PageTitle>{messages.benchmark.title}</PageTitle>
      </PageHeading>
      <p>{messages.benchmark.intro(leafCount)}</p>
      {contents[setup.status]()}
    </Page>
  );
};
