import styled from "styled-components"

export const ClientTitleBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  min-width: 0;

  h2 {
    margin: 0;
    font-size: 1.15rem;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.01em;
    color: ${({ theme }) => theme.colors.text};
  }
`

export const TypeBadge = styled.span<{ $isLead?: boolean }>`
  display: inline-flex;
  align-items: center;
  width: fit-content;
  height: 1.5rem;
  padding: 0 0.7rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  border: 1px solid
    ${({ $isLead, theme }) =>
      $isLead
        ? `color-mix(in srgb, ${theme.colors.accent} 50%, transparent)`
        : theme.name === "dark"
          ? "rgba(74, 222, 128, 0.42)"
          : "rgba(21, 128, 61, 0.45)"};
  background-color: ${({ $isLead, theme }) =>
    $isLead
      ? `color-mix(in srgb, ${theme.colors.accent} 18%, transparent)`
      : "rgba(34, 197, 94, 0.16)"};
  color: ${({ $isLead, theme }) =>
    $isLead
      ? theme.name === "dark"
        ? `color-mix(in srgb, ${theme.colors.accent} 65%, #ffffff)`
        : `color-mix(in srgb, ${theme.colors.accent} 82%, #000000)`
      : theme.name === "dark"
        ? "#4ade80"
        : "#14532d"};
`

export const DetailsContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`

export const DetailsRow = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;

  @media (max-width: 30rem) {
    grid-template-columns: 1fr;
  }
`

export const DetailCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  padding: 0.75rem 0.875rem;
  border-radius: 0.75rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors.text} 3%, transparent)`};

  > span {
    font-size: 0.72rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: ${({ theme }) => theme.colors.text};
    opacity: 0.68;
  }

  > p {
    margin: 0;
    font-size: 0.9rem;
    line-height: 1.45;
    color: ${({ theme }) => theme.colors.text};
    white-space: pre-wrap;
    word-break: break-word;
  }
`

export const WhatsAppRowLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  width: fit-content;
  padding: 0;
  border-radius: 0.375rem;
  font-size: 0.9rem;
  line-height: 1.45;
  color: ${({ theme }) => theme.colors.text};
  text-decoration: none;
  -webkit-tap-highlight-color: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors.accent} 20%, transparent)`};
  transition:
    background-color 0.15s ease,
    transform 0.12s ease;

  span:first-child {
    color: ${({ theme }) => theme.colors.text};
    opacity: 1;
  }

  .whatsapp-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: ${({ theme }) =>
      theme.name === "dark"
        ? `color-mix(in srgb, ${theme.colors.accent} 70%, #ffffff)`
        : `color-mix(in srgb, ${theme.colors.accent} 85%, #000000)`};
    flex-shrink: 0;
  }

  &:hover,
  &:focus-visible {
    background-color: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors.accent} 10%, transparent)`};
  }

  &:active {
    transform: scale(0.99);
    background-color: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors.accent} 16%, transparent)`};
  }

  svg {
    width: 1rem;
    height: 1rem;
  }
`

export const SecondaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  width: 100%;
  min-height: 2.5rem;
  padding: 0.5rem 1rem;
  border-radius: 0.625rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background-color: transparent;
  color: ${({ theme }) => theme.colors.text};
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;

  &:hover {
    background-color: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors.text} 7%, transparent)`};
  }
`

export const PrimaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  width: 100%;
  min-height: 2.5rem;
  padding: 0.5rem 1rem;
  border-radius: 0.625rem;
  border: 1px solid ${({ theme }) => theme.colors.accent};
  background-color: ${({ theme }) => theme.colors.accent};
  color: #ffffff;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.15s ease;

  &:hover {
    opacity: 0.92;
  }

  svg {
    width: 0.9rem;
    height: 0.9rem;
  }
`