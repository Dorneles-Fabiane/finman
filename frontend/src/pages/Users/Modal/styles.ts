import styled, { css } from "styled-components"

export const FormGrid = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.125rem;
`

export const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
`

export const Label = styled.label`
  font-size: 0.85rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
`

const fieldBaseStyles = css`
  box-sizing: border-box;
  width: 100%;
  min-height: 2.625rem;
  padding: 0.55rem 0.8rem;
  border-radius: 0.625rem;
  font-size: 0.9rem;
  line-height: 1.4;
  color: ${({ theme }) => theme.colors.text};
  background-color: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors.surface} 70%, ${theme.colors.background})`};
  border: 1px solid ${({ theme }) => theme.colors.border};
  transition:
    border-color 0.18s ease,
    background-color 0.18s ease,
    box-shadow 0.18s ease;

  &::placeholder {
    color: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors.text} 50%, transparent)`};
  }

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.accent};
    background-color: ${({ theme }) => theme.colors.surface};
    box-shadow: 0 0 0 3px
      ${({ theme }) => `color-mix(in srgb, ${theme.colors.accent} 18%, transparent)`};
  }

  &:-webkit-autofill,
  &:-webkit-autofill:hover,
  &:-webkit-autofill:focus,
  &:autofill,
  &:autofill:hover,
  &:autofill:focus {
    -webkit-text-fill-color: ${({ theme }) => theme.colors.text};
    caret-color: ${({ theme }) => theme.colors.text};
    -webkit-box-shadow: 0 0 0 1000px
      ${({ theme }) =>
        `color-mix(in srgb, ${theme.colors.surface} 70%, ${theme.colors.background})`}
      inset;
    box-shadow: 0 0 0 1000px
      ${({ theme }) =>
        `color-mix(in srgb, ${theme.colors.surface} 70%, ${theme.colors.background})`}
      inset;
    border-color: ${({ theme }) => theme.colors.border};
    transition:
      background-color 9999s ease-out 0s,
      color 9999s ease-out 0s;
  }

  &:-webkit-autofill:focus,
  &:autofill:focus {
    border-color: ${({ theme }) => theme.colors.accent};
    -webkit-box-shadow:
      0 0 0 1000px ${({ theme }) => theme.colors.surface} inset,
      0 0 0 3px
        ${({ theme }) => `color-mix(in srgb, ${theme.colors.accent} 18%, transparent)`};
    box-shadow:
      0 0 0 1000px ${({ theme }) => theme.colors.surface} inset,
      0 0 0 3px
        ${({ theme }) => `color-mix(in srgb, ${theme.colors.accent} 18%, transparent)`};
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`

export const TextInput = styled.input`
  ${fieldBaseStyles}
`

export const Select = styled.select`
  ${fieldBaseStyles}
  cursor: pointer;
  background-color: ${({ theme }) => theme.colors.surface};
`

export const FieldError = styled.p`
  margin: 0.125rem 0 0;
  font-size: 0.825rem;
  font-weight: 500;
  color: #e03131;
`

const actionButtonStyles = css`
  box-sizing: border-box;
  flex: 1;
  min-height: 2.5rem;
  padding: 0 1rem;
  border-radius: 0.625rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition:
    background-color 0.18s ease,
    border-color 0.18s ease,
    color 0.18s ease,
    filter 0.18s ease,
    opacity 0.18s ease;

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`

export const CancelButton = styled.button`
  ${actionButtonStyles}
  background-color: transparent;
  color: ${({ theme }) => theme.colors.text};
  border-color: ${({ theme }) => theme.colors.border};

  &:hover:not(:disabled) {
    background-color: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors.text} 6%, transparent)`};
  }
`

export const ConfirmButton = styled.button`
  ${actionButtonStyles}
  background-color: ${({ theme }) => theme.colors.accent};
  color: #ffffff;
  border-color: ${({ theme }) => theme.colors.accent};

  &:hover:not(:disabled) {
    filter: brightness(0.92);
  }
`