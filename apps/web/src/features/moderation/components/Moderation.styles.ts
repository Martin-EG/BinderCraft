import styled from 'styled-components';

export const Section = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.spacing.md};
`;

export const Entries = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.spacing.lg};
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-wrap: anywhere;
`;

export const Entry = styled.li`
  display: grid;
  gap: ${({ theme }) => theme.spacing.xs};
`;

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

export const ViewLink = styled.a`
  color: ${({ theme }) => theme.colors.text.primary};
`;

export const SaveStatus = styled.p`
  &:empty {
    position: absolute;
  }
`;
