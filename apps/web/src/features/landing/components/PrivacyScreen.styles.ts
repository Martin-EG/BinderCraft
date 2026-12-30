import styled from 'styled-components';

import { Page } from '@bindercraft/shared/ui';

export const PrivacyPage = styled(Page)`
  justify-items: start;
  width: min(100%, ${({ theme }) => theme.sizes.form});
`;

export const PrivacySection = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.spacing.xs};
  width: 100%;
`;

export const PrivacyHeading = styled.h2`
  font-size: ${({ theme }) => theme.typography.size.subtitle};
`;
