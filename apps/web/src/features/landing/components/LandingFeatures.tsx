import { breakpoints } from '@bindercraft/shared/design';
import { useMessages } from '@i18n/useMessages';

import { plannedPage } from '../data/pocketCards';
import studioImage from '../images/studio.webp';
import viewerImage from '../images/viewer.webp';
import { BinderPage } from './BinderPage';
import { InsertSheet } from './InsertSheet';
import {
  FeatureCopy,
  FeatureList,
  FeatureRow,
  FeatureText,
  FeatureTitle,
  NarrowScreenshot,
  PageFrame,
  Screenshot,
} from './LandingFeatures.styles';

const HALF_SCREEN = `(min-width: ${breakpoints.tablet}) 50vw, 100vw`;

export const LandingFeatures = () => {
  const { landing } = useMessages();
  const features = [
    {
      art: (
        <PageFrame aria-label={landing.planImage} role="img">
          <BinderPage cards={plannedPage} side="left" />
        </PageFrame>
      ),
      text: landing.planText,
      title: landing.planTitle,
    },
    {
      art: (
        <NarrowScreenshot
          alt={landing.spreadImage}
          height={977}
          sizes={HALF_SCREEN}
          src={studioImage}
          width={800}
        />
      ),
      text: landing.spreadText,
      title: landing.spreadTitle,
    },
    {
      art: (
        <Screenshot
          alt={landing.viewImage}
          height={645}
          sizes={HALF_SCREEN}
          src={viewerImage}
          width={1200}
        />
      ),
      text: landing.viewText,
      title: landing.viewTitle,
    },
    { art: <InsertSheet />, text: landing.printText, title: landing.printTitle },
  ];

  return (
    <FeatureList>
      {features.map(({ art, text, title }) => (
        <FeatureRow key={title}>
          <FeatureCopy>
            <FeatureTitle>{title}</FeatureTitle>
            <FeatureText>{text}</FeatureText>
          </FeatureCopy>
          {art}
        </FeatureRow>
      ))}
    </FeatureList>
  );
};
