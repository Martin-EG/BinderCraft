import { ArtworkWorkspace } from '@features/binder/components/studio/ArtworkWorkspace';

interface ArtworkPageProps {
  readonly params: Promise<{ readonly binderId: string; readonly faceId: string }>;
}

export default async function ArtworkPage({ params }: ArtworkPageProps) {
  const { binderId, faceId } = await params;
  return <ArtworkWorkspace binderId={binderId} faceId={faceId} key={faceId} />;
}
