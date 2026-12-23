import { useState } from 'react';

type ImageStatus = 'failed' | 'loaded' | 'loading';

export const useImageStatus = (url: string | null) => {
  const [result, setResult] = useState<{ status: ImageStatus; url: string | null }>({
    status: 'loading',
    url,
  });

  return {
    onError: () => setResult({ status: 'failed', url }),
    onLoad: () => setResult({ status: 'loaded', url }),
    status: result.url === url ? result.status : 'loading',
  };
};
