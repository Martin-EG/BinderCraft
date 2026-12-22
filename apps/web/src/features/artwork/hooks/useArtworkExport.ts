import { useMutation } from '@tanstack/react-query';

import type { ArtworkExportInput } from '../data/createArtworkExport';
import { downloadFile } from '../data/downloadFile';

export const useArtworkExport = () =>
  useMutation({
    mutationFn: async (input: ArtworkExportInput) => {
      const { createArtworkExport } = await import('../data/createArtworkExport');
      downloadFile(await createArtworkExport(input));
    },
    networkMode: 'always',
  });
