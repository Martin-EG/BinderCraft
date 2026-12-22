import { Skeleton } from '@bindercraft/shared/ui';
import { useImageStatus } from '@features/binder/hooks/useImageStatus';

import { ThumbnailFrame, ThumbnailImage } from './DesignSwitcher.styles';

interface DesignThumbnailProps {
  readonly url: string;
}

export const DesignThumbnail = ({ url }: DesignThumbnailProps) => {
  const { onError, onLoad, status } = useImageStatus(url);

  return (
    <ThumbnailFrame>
      {status === 'loading' ? <Skeleton /> : null}
      <ThumbnailImage alt="" onError={onError} onLoad={onLoad} src={url} />
    </ThumbnailFrame>
  );
};
