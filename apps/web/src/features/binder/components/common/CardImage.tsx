import type { ReactNode } from 'react';

import type { Card } from '@bindercraft/domain';
import { getCardImageUrls } from '@features/catalog/data/getCardImageUrls';

import { useImageStatus } from '../../hooks/useImageStatus';
import { Image } from './CardImage.styles';

interface CardImageProps {
  readonly card: Pick<Card, 'catalog'> | null;
  readonly fallback?: ReactNode;
  readonly size: 'large' | 'small';
}

export const CardImage = ({ card, fallback = null, size }: CardImageProps) => {
  const url = getCardImageUrls(card)?.[size] ?? null;
  const { onError, onLoad, status } = useImageStatus(url);
  const image =
    url && status !== 'failed' ? (
      <Image
        alt=""
        crossOrigin="anonymous"
        draggable={false}
        loading="lazy"
        onError={onError}
        onLoad={onLoad}
        referrerPolicy="no-referrer"
        src={url}
      />
    ) : null;

  return (
    <>
      {status === 'loaded' ? null : fallback}
      {image}
    </>
  );
};
