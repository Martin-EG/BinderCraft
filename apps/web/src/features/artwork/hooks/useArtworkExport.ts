import { useMutation } from '@tanstack/react-query';

import { useMessages } from '@i18n/useMessages';

import type { ArtworkExportInput } from '../data/createArtworkExport';
import { downloadFile } from '../data/downloadFile';

export const useArtworkExport = () => {
  const messages = useMessages();
  return useMutation({
    mutationFn: async (input: ArtworkExportInput) => {
      const { createArtworkExport } = await import('../data/createArtworkExport');
      downloadFile(await createArtworkExport(messages, input));
    },
    networkMode: 'always',
  });
};
