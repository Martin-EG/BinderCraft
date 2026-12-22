import Link from 'next/link';
import styled from 'styled-components';

import type { ButtonStyleProps } from '@bindercraft/shared/ui';
import { buttonStyles } from '@bindercraft/shared/ui';

export const StyledLink = styled(Link)<ButtonStyleProps>`
  ${buttonStyles}
`;
