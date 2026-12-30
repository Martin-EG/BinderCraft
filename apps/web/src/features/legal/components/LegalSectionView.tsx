import type { LegalSection } from '@i18n/types/legal';

import { LegalBlock } from './LegalScreen.styles';

interface LegalSectionViewProps {
  readonly section: LegalSection;
}

export const LegalSectionView = ({ section }: LegalSectionViewProps) => {
  const { items, paragraphs = [], title } = section;
  const list = items ? (
    <ul>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  ) : null;

  return (
    <LegalBlock>
      <h2>{title}</h2>
      {list}
      {paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </LegalBlock>
  );
};
