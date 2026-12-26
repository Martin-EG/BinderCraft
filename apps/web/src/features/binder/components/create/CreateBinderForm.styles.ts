import styled from 'styled-components';

export const CreateForm = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.spacing.xl};
  justify-items: start;
  max-width: ${({ theme }) => theme.sizes.form};

  > div {
    width: 100%;
  }
`;

export const FormCover = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.lg};

  > span {
    flex: none;
    align-self: flex-start;
    width: ${({ theme }) => theme.sizes.cardPreview};
  }

  > fieldset {
    flex: 1 1 ${({ theme }) => theme.sizes.tile};
  }
`;
