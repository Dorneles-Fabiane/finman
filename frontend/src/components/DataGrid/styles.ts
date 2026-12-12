import styled, { css } from "styled-components"

export type AlignedProps = {
  $align?: "left" | "center" | "right"
}

export const GridContainer = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 0.75rem;
  overflow: hidden;
  background-color: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors.surface} 88%, transparent)`};
  backdrop-filter: blur(10px);

  @media (max-width: 45rem) {
    background: transparent;
    border: none;
    border-radius: 0;
    overflow: visible;
    backdrop-filter: none;
    gap: 0.65rem;
  }
`

export const GridHeader = styled.div<{ $columnsTemplate: string }>`
  display: grid;
  grid-template-columns: ${({ $columnsTemplate }) => $columnsTemplate};
  align-items: center;
  gap: 1rem;
  padding: 0.75rem 1rem;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  opacity: 0.65;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors.text} 4%, transparent)`};

  @media (max-width: 45rem) {
    display: none;
  }
`

export const HeaderCell = styled.span<AlignedProps>`
  min-width: 0;
  text-align: ${({ $align = "left" }) => $align};
`

export const GridRow = styled.div<{ $columnsTemplate: string }>`
  display: grid;
  grid-template-columns: ${({ $columnsTemplate }) => $columnsTemplate};
  align-items: center;
  gap: 1rem;
  padding: 0.85rem 1rem;
  min-width: 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  transition:
    background-color 0.16s ease,
    border-color 0.16s ease;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background-color: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors.text} 5%, transparent)`};
  }

  @media (max-width: 45rem) {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      "primary primary"
      "secondary secondary"
      "meta actions";
    align-items: center;
    row-gap: 0.35rem;
    column-gap: 0.75rem;
    padding: 0.9rem 1rem;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 0.875rem;
    background-color: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors.surface} 92%, transparent)`};
    backdrop-filter: blur(10px);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.14);

    &:last-child {
      border-bottom: 1px solid ${({ theme }) => theme.colors.border};
    }

    &:hover {
      background-color: ${({ theme }) =>
        `color-mix(in srgb, ${theme.colors.surface} 98%, transparent)`};
    }
  }
`

export const GridCell = styled.div<AlignedProps>`
  min-width: 0;
  font-size: 0.9rem;
  text-align: ${({ $align = "left" }) => $align};

  ${({ $align }) =>
    $align === "right" &&
    css`
      display: flex;
      justify-content: flex-end;
    `}

  @media (max-width: 45rem) {
    text-align: left;

    &:first-child {
      grid-area: primary;
      font-size: 0.975rem;
      font-weight: 600;
      letter-spacing: -0.01em;
      color: ${({ theme }) => theme.colors.text};
    }

    &:nth-child(2) {
      grid-area: secondary;
      font-size: 0.82rem;
      color: ${({ theme }) =>
        `color-mix(in srgb, ${theme.colors.text} 68%, transparent)`};
      margin-bottom: 0.25rem;
    }

    &:nth-child(3):not(:last-child) {
      grid-area: meta;
      justify-self: start;
      padding: 0.2rem 0.55rem;
      border-radius: 999px;
      font-size: 0.73rem;
      font-weight: 600;
      background-color: ${({ theme }) =>
        `color-mix(in srgb, ${theme.colors.text} 7%, transparent)`};
      border: 1px solid
        ${({ theme }) => `color-mix(in srgb, ${theme.colors.text} 12%, transparent)`};
      color: ${({ theme }) =>
        `color-mix(in srgb, ${theme.colors.text} 84%, transparent)`};
    }

    &:last-child:not(:first-child) {
      grid-area: actions;
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: 0.35rem;
    }
  }
`

export const StatusBox = styled.div`
  padding: 2rem 1rem;
  text-align: center;
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: 0.75rem;
  opacity: 0.75;
  font-size: 0.92rem;
`