import type { ReactElement } from 'react';

import { renderFeature, renderFeatureHook } from '@features/common/testing/renderFeature';

import { CardCollectionProvider } from '../components/CardCollectionProvider';

export const renderWithCards = (element: ReactElement) =>
  renderFeature(element, CardCollectionProvider);

export const renderWithCardsHook = <Result,>(callback: () => Result) =>
  renderFeatureHook(callback, CardCollectionProvider);
