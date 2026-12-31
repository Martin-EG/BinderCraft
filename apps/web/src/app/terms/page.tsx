import { LegalScreen } from '@features/legal/components/LegalScreen';
import { getLegalContact } from '@features/legal/data/getLegalContact';

export default function TermsPage() {
  return <LegalScreen contact={getLegalContact()} kind="terms" />;
}
