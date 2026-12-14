import styled, { css } from "styled-components"

type IconButtonVariant = "primary" | "secondary" | "danger"
type IconButtonSize = "sm" | "md"

type IconButtonProps = {
  $variant?: IconButtonVariant
  $size?: IconButtonSize
}

const iconButtonVariants = {
  primary: css`
    background-color: ${({ theme }) => theme.colors.accent};
    color: #fff;
    border-color: ${({ theme }) => theme.colors.accent};

    &:hover:not(:disabled) {
      filter: brightness(0.92);
    }
  `,
  secondary: css`
    background-color: transparent;
    color: ${({ theme }) => theme.colors.text};
    border-color: ${({ theme }) => theme.colors.border};

    &:hover:not(:disabled) {
      background-color: ${({ theme }) =>
        `color-mix(in srgb, ${theme.colors.text} 6%, transparent)`};
    }
  `,
  danger: css`
    background-color: transparent;
    color: #e03131;
    border-color: ${({ theme }) => theme.colors.border};

    &:hover:not(:disabled) {
      background-color: rgba(201, 42, 42, 0.14);
      border-color: #c92a2a;
      color: #ff6b6b;
    }
  `
}

const iconButtonSizes = {
  sm: css`
    width: 2rem;
    height: 2rem;
    border-radius: 0.375rem;
  `,
  md: css`
    width: 2.375rem;
    height: 2.375rem;
    border-radius: 0.5rem;
  `
}

export const IconButton = styled.button<IconButtonProps>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 1px solid transparent;
  cursor: pointer;
  box-sizing: border-box;
  flex-shrink: 0;
  transition:
    background-color 0.18s ease,
    border-color 0.18s ease,
    color 0.18s ease,
    filter 0.18s ease,
    opacity 0.18s ease,
    transform 0.12s ease;

  ${({ $size = "md" }) => iconButtonSizes[$size]}
  ${({ $variant = "primary" }) => iconButtonVariants[$variant]}

  &:active:not(:disabled) {
    transform: scale(0.96);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  svg {
    width: 1rem;
    height: 1rem;
  }
`

export const SectionWrapper = styled.section`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  width: 100%;
  min-width: 0;
  color: ${({ theme }) => theme.colors.text};
`

export const ListHeader = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;

  h1 {
    margin: 0;
    font-size: 1.35rem;
    font-weight: 600;
  }
`

export const EllipsisText = styled.span`
  display: block;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`

export const ClientActions = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
`