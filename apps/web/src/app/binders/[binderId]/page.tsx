import { BinderWorkspace } from '@features/binder/components/workspace/BinderWorkspace';
import { ShareButton } from '@features/share/components/ShareButton';

interface BinderPageProps {
  readonly params: Promise<{ readonly binderId: string }>;
}

export default async function BinderPage({ params }: BinderPageProps) {
  const { binderId } = await params;
  return (
    <BinderWorkspace
      binderId={binderId}
      headerActions={<ShareButton binderId={binderId} />}
      key={binderId}
    />
  );
}
