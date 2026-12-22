import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import type { CardPhoto } from '@bindercraft/domain';
import { artworkStorage } from '@features/artwork/data/artworkStorage';
import { useArtworkImage } from '@features/artwork/hooks/useArtworkImage';

import type { PhotoChange } from '../types/cardForm';
import { binderKeys } from './binderKeys';

const defaultFraming = { zoom: 100, horizontal: 50, vertical: 50 };

export const useCardPhoto = (saved: CardPhoto | undefined) => {
  const original = useQuery({
    queryKey: binderKeys.cardOriginal(saved?.assetId ?? ''),
    queryFn: () => artworkStorage.downloadOriginal(saved?.assetId ?? ''),
    enabled: saved !== undefined,
    gcTime: 0,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: false,
    staleTime: Infinity,
  });
  const { error, image, load } = useArtworkImage(original.data);
  const [framing, setFraming] = useState(saved?.framing ?? defaultFraming);
  const [isRemoved, setIsRemoved] = useState(false);
  const visibleImage = isRemoved ? null : image;
  const isPending = saved !== undefined && !isRemoved && !image;

  const getChange = (): PhotoChange => {
    if (isRemoved) return { type: 'remove' };
    const isUnchanged = image?.file === original.data && framing === saved?.framing;
    return image && !isUnchanged ? { type: 'replace', framing, image } : { type: 'keep' };
  };

  return {
    error,
    framing,
    getChange,
    hasLoadError: isPending && original.isError,
    image: visibleImage,
    isLoading: isPending && !original.isError && !error,
    remove: () => setIsRemoved(true),
    select: (file: File) => {
      setFraming(defaultFraming);
      setIsRemoved(false);
      void load(file);
    },
    setFraming,
  };
};
