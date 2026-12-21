import styled, { css } from "styled-components"

export const FormGrid = styled.form`
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
`

export const FieldRow = styled.div<{ $columns?: string }>`
  display: grid;
  grid-template-columns: ${({ $columns }) =>
    $columns ?? "repeat(2, minmax(0, 1fr))"};
  gap: 0.75rem;
  align-items: end;

  @media (max-width: 34rem) {
    grid-template-columns: 1fr;
  }
`

export const PhoneInputRow = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  min-width: 0;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 0.65rem;
  background: ${({ theme }) => theme.colors.surface};
  overflow: hidden;

  &:focus-within {
    border-color: ${({ theme }) => theme.colors.accent};
  }

  > select {
    appearance: none;
    -webkit-appearance: none;
    width: 4.8rem;
    flex: 0 0 4.8rem;
    padding: 0 1.1rem 0 0.45rem;
    border: none;
    border-radius: 0;
    box-shadow: none;
    outline: none;
    background-color: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text};
    cursor: pointer;
    font-size: 0.8rem;
  }

  &:has(> select option[value="UY"]:checked) > select {
    width: 5.3rem;
    flex-basis: 5.3rem;
  }

  > input {
    flex: 1;
    min-width: 0;
    border: none;
    border-radius: 0;
    box-shadow: none;
    outline: none;
    background: transparent;

    border-left: 1px solid ${({ theme }) => theme.colors.border};
    padding-left: 0.65rem;
  }

  &::after {
    content: "";
    position: absolute;
    right: auto;
    left: 3.700rem;
    top: 50%;
    width: 0.4rem;
    height: 0.4rem;
    border-right: 1.5px solid ${({ theme }) => theme.colors.text};
    border-bottom: 1.5px solid ${({ theme }) => theme.colors.text};
    transform: translateY(-70%) rotate(45deg);
    pointer-events: none;
  }

  &:has(> select option[value="UY"]:checked)::after {
    left: 4.1rem;
  }
`

export const SectionBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  padding: 0.85rem 0;
  margin: 0.1rem 0;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`

export const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`

export const SectionTitle = styled.span`
  font-size: 0.6875rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors.text} 52%, transparent)`};
`

export const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
`

export const Label = styled.label`
  font-size: 0.8125rem;
  font-weight: 500;
  color: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors.text} 86%, transparent)`};
`

const fieldBaseStyles = css`
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  min-height: 2.45rem;
  padding: 0.475rem 0.725rem;
  border-radius: 0.6rem;
  font-size: 0.875rem;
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
      `color-mix(in srgb, ${theme.colors.text} 40%, transparent)`};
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

export const TextInput = styled.input<{ $uppercase?: boolean; $center?: boolean }>`
  ${fieldBaseStyles}
  ${({ $uppercase }) =>
    $uppercase &&
    css`
      text-transform: uppercase;
    `}
  ${({ $center }) =>
    $center &&
    css`
      text-align: center;
    `}
`

export const TextArea = styled.textarea`
  ${fieldBaseStyles}
  min-height: 4.25rem;
  resize: vertical;
  font-family: inherit;
`

export const Select = styled.select`
  ${fieldBaseStyles}
  cursor: pointer;
  background-color: ${({ theme }) => theme.colors.surface};
`

export const LeadSwitchRow = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 2.45rem;
  padding: 0 0.15rem;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  font-size: 0.85rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};

  &:has(input:disabled) {
    opacity: 0.55;
    cursor: not-allowed;
  }
`

export const SwitchInput = styled.input`
  appearance: none;
  -webkit-appearance: none;
  position: relative;
  flex-shrink: 0;
  width: 3rem;
  height: 1.4rem;
  margin: 0;
  border-radius: 999px;
  cursor: pointer;
  background-color: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors.text} 18%, ${theme.colors.background})`};
  border: 1px solid ${({ theme }) => theme.colors.border};
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease;

  &::after {
    content: "";
    position: absolute;
    top: 0.1rem;
    left: 0.125rem;
    width: 1.1rem;
    height: 1.1rem;
    border-radius: 50%;
    background-color: #ffffff;
    transition: transform 0.2s ease;
  }

  &:checked {
    background-color: ${({ theme }) => theme.colors.accent};
    border-color: ${({ theme }) => theme.colors.accent};
  }

  &:checked::after {
    transform: translateX(1.375rem);
  }

  &:focus-visible {
    outline: none;
    box-shadow: 0 0 0 3px
      ${({ theme }) => `color-mix(in srgb, ${theme.colors.accent} 25%, transparent)`};
  }

  &:disabled {
    cursor: not-allowed;
  }
`

export const FieldError = styled.p`
  margin: 0.125rem 0 0;
  font-size: 0.8rem;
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