'use client';

import { LandingFeatures } from './LandingFeatures';
import { LandingFooter } from './LandingFooter';
import { LandingHero } from './LandingHero';

export const LandingScreen = () => (
  <>
    <main>
      <LandingHero />
      <LandingFeatures />
    </main>
    <LandingFooter />
  </>
);
