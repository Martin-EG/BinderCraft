import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

import type { CardPhoto } from '@bindercraft/domain';
import { cardKeys } from '@features/cards/hooks/cardKeys';
import { artworkStorage } from '@features/images/data/artworkStorage';
import { useArtworkImage } from '@features/images/hooks/useArtworkImage';

import type { PhotoChange } from '../types/cardForm';

const defaultFraming = { zoom: 100, horizontal: 50, vertical: 50 };

export const useCardPhoto = (saved: CardPhoto | undefined) => {
  const original = useQuery({
    queryKey: cardKeys.original(saved?.assetId ?? ''),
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
