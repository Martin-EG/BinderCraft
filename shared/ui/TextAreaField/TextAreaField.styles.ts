import styled from 'styled-components';

import { Input } from '../TextField/TextField.styles';

export const TextArea = styled(Input).attrs({ as: 'textarea' })`
  display: block;
  resize: vertical;
`;
