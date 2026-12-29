import { BinderLibrary } from '@features/binder/components/library/BinderLibrary';
import { CardCollectionProvider } from '@features/cards/components/CardCollectionProvider';

export default function LibraryPage() {
  return (
    <CardCollectionProvider>
      <BinderLibrary />
    </CardCollectionProvider>
  );
}
