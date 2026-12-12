import styled, { css } from "styled-components"

export type ActionModalVariant = "danger" | "primary" | "info"

type VariantProps = {
  $variant: ActionModalVariant
}

const accentBadgeStyle = css`
  background-color: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors.accent} 14%, transparent)`};
  color: ${({ theme }) => theme.colors.accent};
  border: 1px solid
    ${({ theme }) => `color-mix(in srgb, ${theme.colors.accent} 28%, transparent)`};
`

const iconBadgeVariants: Record<ActionModalVariant, ReturnType<typeof css>> = {
  danger: css`
    background-color: rgba(201, 42, 42, 0.14);
    color: #e03131;
    border: 1px solid rgba(201, 42, 42, 0.28);
  `,
  primary: accentBadgeStyle,
  info: accentBadgeStyle
}

export const HeaderIconBadge = styled.span<VariantProps>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 0.625rem;

  ${({ $variant }) => iconBadgeVariants[$variant]}
`

export const PrimaryMessage = styled.div`
  font-size: 0.9625rem;
  font-weight: 500;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.text};

  p {
    margin: 0;
  }

  strong {
    font-weight: 600;
    color: ${({ theme }) => theme.colors.text};
  }
`

export const NoWrapText = styled.span`
  white-space: nowrap;
`

export const SubtitleMessage = styled.p`
  margin: 0;
  font-size: 0.85rem;
  font-weight: 500;
  line-height: 1.45;
  color: ${({ theme }) => theme.colors.text};
  opacity: 0.78;
`

const baseButtonStyles = css`
  width: 100%;
  height: 2.5rem;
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
  ${baseButtonStyles}
  background-color: transparent;
  color: ${({ theme }) => theme.colors.text};
  border-color: ${({ theme }) => theme.colors.border};

  &:hover:not(:disabled) {
    background-color: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors.text} 6%, transparent)`};
  }
`

const accentConfirmStyle = css`
  background-color: ${({ theme }) => theme.colors.accent};
  color: #fff;
  border-color: ${({ theme }) => theme.colors.accent};

  &:hover:not(:disabled) {
    filter: brightness(0.92);
  }
`

const confirmVariants: Record<ActionModalVariant, ReturnType<typeof css>> = {
  primary: accentConfirmStyle,
  info: accentConfirmStyle,
  danger: css`
    background-color: #c92a2a;
    color: #fff;
    border-color: #c92a2a;

    &:hover:not(:disabled) {
      background-color: #a61e1e;
      border-color: #a61e1e;
    }
  `
}

export const ConfirmButton = styled.button<VariantProps>`
  ${baseButtonStyles}
  ${({ $variant }) => confirmVariants[$variant]}
`