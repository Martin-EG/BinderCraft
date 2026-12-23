import { useState } from 'react';

type CopyStatus = 'idle' | 'copied' | 'failed';

export const useCopyText = (text: string) => {
  const [result, setResult] = useState<{ status: CopyStatus; text: string } | null>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setResult({ status: 'copied', text });
    } catch {
      setResult({ status: 'failed', text });
    }
  };

  const status: CopyStatus = result?.text === text ? result.status : 'idle';
  return { copy, status };
};
