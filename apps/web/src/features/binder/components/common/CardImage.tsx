import type { ReactNode } from 'react';

import type { Card } from '@bindercraft/domain';
import { useImageStatus } from '@bindercraft/shared/images';
import { Skeleton } from '@bindercraft/shared/ui';

import { useCardImageUrls } from '../../hooks/useCardImageUrls';
import { Image } from './CardImage.styles';

interface CardImageProps {
  readonly card: Pick<Card, 'catalog' | 'photo'> | null;
  readonly fallback?: ReactNode;
  readonly size: 'large' | 'small';
}

export const CardImage = ({ card, fallback = null, size }: CardImageProps) => {
  const { isLoading, urls } = useCardImageUrls(card);
  const url = isLoading ? null : (urls?.[size] ?? null);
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

  const isWaiting = isLoading || (url !== null && status === 'loading');
  const missing = status === 'loaded' ? null : fallback;

  return (
    <>
      {isWaiting ? <Skeleton /> : missing}
      {image}
    </>
  );
};
