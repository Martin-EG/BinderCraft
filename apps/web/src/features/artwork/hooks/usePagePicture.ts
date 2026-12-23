import { useMutation } from '@tanstack/react-query';

import { downloadFile } from '../data/downloadFile';
import type { PagePicture } from '../types/artPrompt';

export const usePagePicture = () =>
  useMutation({
    mutationFn: async (picture: PagePicture) => {
      const { createPagePicture } = await import('../data/createPagePicture');
      downloadFile(await createPagePicture(picture));
    },
    networkMode: 'always',
  });
