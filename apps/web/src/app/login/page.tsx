import { SignInScreen } from '@features/auth/components/SignInScreen';

interface SignInPageProps {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function SignInPage({ searchParams }: SignInPageProps) {
  const { account, error, next } = await searchParams;
  const nextPath = typeof next === 'string' ? next : undefined;
  return (
    <SignInScreen
      hasLinkError={error === 'link'}
      isAccountDeleted={account === 'deleted'}
      nextPath={nextPath}
    />
  );
}
