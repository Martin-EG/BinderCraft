import { BinderWorkspace } from '@features/binder/components/workspace/BinderWorkspace';

interface BinderPageProps {
  readonly params: Promise<{ readonly binderId: string }>;
}

export default async function BinderPage({ params }: BinderPageProps) {
  const { binderId } = await params;
  return <BinderWorkspace binderId={binderId} key={binderId} />;
}
