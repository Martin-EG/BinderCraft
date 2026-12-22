import { useEffect, useState } from 'react';

import { openLayers } from '../data/openLayers';
import type { DesignFiles, SavedDesign } from '../types/design';

interface OpenedDesign {
  readonly files: DesignFiles;
  readonly saved: SavedDesign | null;
}

export const useOpenedDesign = (files: DesignFiles | null | undefined) => {
  const [opened, setOpened] = useState<OpenedDesign | null>(null);

  useEffect(() => {
    if (!files) return undefined;
    let isActive = true;
    let release = (): void => undefined;
    openLayers(files).then(
      (images) => {
        if (!isActive) {
          images.release();
          return;
        }
        ({ release } = images);
        setOpened({ files, saved: { design: files.design, layers: images.layers } });
      },
      () => {
        if (isActive) setOpened({ files, saved: null });
      },
    );
    return () => {
      isActive = false;
      release();
    };
  }, [files]);

  const current = opened?.files === files ? opened : null;
  const isNew = files === null;

  return {
    isError: current !== null && current.saved === null,
    isLoading: !isNew && current === null,
    saved: current?.saved ?? null,
  };
};
