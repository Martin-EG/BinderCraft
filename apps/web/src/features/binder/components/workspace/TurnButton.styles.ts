import styled from 'styled-components';

import { Button } from '@bindercraft/shared/ui';

export const RoundButton = styled(Button)`
  width: ${({ theme }) => theme.sizes.control};
  padding: 0;
  border-radius: ${({ theme }) => theme.radius.round};
`;

export const FloatingButton = styled(RoundButton)`
  position: sticky;
  top: calc(50dvh - ${({ theme }) => theme.sizes.control} / 2);
  align-self: start;
`;
