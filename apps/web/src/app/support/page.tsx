import { LegalScreen } from '@features/legal/components/LegalScreen';
import { getLegalContact } from '@features/legal/data/getLegalContact';

export default function SupportPage() {
  return <LegalScreen contact={getLegalContact()} kind="support" />;
}
