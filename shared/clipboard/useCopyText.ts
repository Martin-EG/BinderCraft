import { useState } from 'react';

import { copySelectedText } from './copySelectedText';

type CopyStatus = 'idle' | 'copied' | 'failed';

export const useCopyText = (text: string) => {
  const [result, setResult] = useState<{ status: CopyStatus; text: string } | null>(null);

  const copy = async () => {
    try {
      // On some phones the clipboard request never settles, so it is only the fallback.
      if (!copySelectedText(text)) await navigator.clipboard.writeText(text);
      setResult({ status: 'copied', text });
    } catch {
      setResult({ status: 'failed', text });
    }
  };

  const status: CopyStatus = result?.text === text ? result.status : 'idle';
  return { copy, status };
};
