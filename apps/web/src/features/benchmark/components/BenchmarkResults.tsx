import { useState } from 'react';

import { Button } from '@bindercraft/shared/ui';
import { useMessages } from '@i18n/useMessages';

import { describeResults } from '../data/describeResults';
import type { BenchmarkReport } from '../types/benchmark';
import { ReportText, Results } from './BenchmarkResults.styles';

interface BenchmarkResultsProps {
  readonly report: BenchmarkReport;
}

export const BenchmarkResults = ({ report }: BenchmarkResultsProps) => {
  const messages = useMessages();
  const [isCopied, setIsCopied] = useState(false);
  const text = JSON.stringify(report);
  const lineElements = describeResults(messages, report).map((line) => (
    <li key={line}>{line}</li>
  ));
  // Without clipboard access the text stays on screen to be selected by hand.
  const copy = () => {
    void navigator.clipboard?.writeText(text).then(
      () => setIsCopied(true),
      () => setIsCopied(false),
    );
  };
  const copyLabel = isCopied ? messages.benchmark.copied : messages.benchmark.copy;

  return (
    <Results>
      <h2>{messages.benchmark.results}</h2>
      <ul>{lineElements}</ul>
      <Button onClick={copy}>{copyLabel}</Button>
      <ReportText aria-label={messages.benchmark.report} readOnly value={text} />
    </Results>
  );
};
