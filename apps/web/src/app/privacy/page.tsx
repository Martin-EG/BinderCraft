import { LegalScreen } from '@features/legal/components/LegalScreen';
import { getLegalContact } from '@features/legal/data/getLegalContact';

export default function PrivacyPage() {
  return <LegalScreen contact={getLegalContact()} kind="privacy" />;
}
