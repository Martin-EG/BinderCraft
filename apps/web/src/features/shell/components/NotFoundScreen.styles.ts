import styled from 'styled-components';

import { Page } from '@bindercraft/shared/ui';

export const NotFoundPage = styled(Page)`
  align-content: center;
  justify-items: center;
  min-height: ${({ theme }) => theme.sizes.notice};
  text-align: center;
`;

export const NotFoundDescription = styled.p`
  max-width: ${({ theme }) => theme.sizes.dialog};
  color: ${({ theme }) => theme.colors.text.secondary};
  text-wrap: balance;
`;
