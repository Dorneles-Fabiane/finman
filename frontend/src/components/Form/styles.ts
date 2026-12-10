import styled, { css } from 'styled-components';

export const FormCard = styled.form`
  background-color: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  padding: 2.5rem;
  border-radius: 0.75rem;
  width: 100%;
  max-width: 28.75rem;
  box-sizing: border-box;
  box-shadow: 0 0.25rem 0.375rem -0.0625rem rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  transition: background-color 0.3s ease, border-color 0.3s ease;

  @media (max-width: 45rem) {
    padding: 1.5rem;
  }
`;

export const Title = styled.h1`
  font-size: 1.5rem;
  font-weight: 700;
  text-align: center;
  margin: 0 0 0.5rem 0;
  color: ${({ theme }) => theme.colors.text};
`;

export const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  label {
    font-size: 0.85rem;
    font-weight: 500;
    color: ${({ theme }) => theme.colors.text};
    opacity: 0.9;
  }
`;

const controlStyles = css`
  width: 100%;
  box-sizing: border-box;
  background-color: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
  border: 1px solid ${({ theme }) => theme.colors.border};
  padding: 0.75rem 1rem;
  border-radius: 0.375rem;
  font-size: 1rem;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;

  &:focus {
    border-color: ${({ theme }) => theme.colors.accent};
    box-shadow: 0 0 0 0.1875rem
      ${({ theme }) => `color-mix(in srgb, ${theme.colors.accent} 18%, transparent)`};
  }
`;

export const StyledInput = styled.input`
  ${controlStyles}
`;

export const StyledSelect = styled.select`
  ${controlStyles}
  appearance: none;
  -webkit-appearance: none;
  padding-right: 2.75rem;
  cursor: pointer;
  background-image: ${({ theme }) => {
    const encodedColor = encodeURIComponent(theme.colors.text);
    return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='${encodedColor}' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`;
  }};
  background-repeat: no-repeat;
  background-position: right 1rem center;
  background-size: 1rem 1rem;
`;

export const ErrorMessage = styled.p`
  color: #ff4d4f;
  font-size: 0.85rem;
  text-align: center;
  margin: 0;
`;

export const SubmitButton = styled.button`
  background-color: ${({ theme }) => theme.colors.accent};
  color: #ffffff;
  border: none;
  padding: 0.75rem;
  font-size: 1rem;
  border-radius: 0.375rem;
  cursor: pointer;
  font-weight: 600;
  transition: opacity 0.2s;
  margin-top: 0.5rem;
  width: 100%;

  &:hover:not(:disabled) {
    opacity: 0.9;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;