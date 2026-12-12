import styled from "styled-components"

type ContainerProps = {
  $maxWidth: string
}

export const Overlay = styled.dialog`
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: 100vw;
  max-height: 100dvh;
  margin: 0;
  padding: 1rem;
  border: none;
  background: transparent;
  overflow: visible;

  &[open] {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &::backdrop {
    background-color: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(2px);
  }
`

export const ModalContainer = styled.div<ContainerProps>`
  width: 100%;
  max-width: ${({ $maxWidth }) => $maxWidth};
  max-height: calc(100dvh - 2rem);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1.5rem;
  border-radius: 1.125rem;
  background-color: ${({ theme }) => theme.colors.surface ?? theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
  border: 1px solid ${({ theme }) => theme.colors.border};
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.32);

  @media (max-width: 30rem) {
    padding: 1.25rem;
    gap: 1.125rem;
    border-radius: 1.25rem;
  }
`

export const ModalHeader = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
`

export const HeaderTitleGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;

  h2 {
    margin: 0;
    font-size: 1.125rem;
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.01em;
    color: ${({ theme }) => theme.colors.text};

    @media (max-width: 30rem) {
      font-size: 1.05rem;
    }
  }
`

export const CloseButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 2rem;
  height: 2rem;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 0.5rem;
  background: transparent;
  color: ${({ theme }) => theme.colors.text};
  opacity: 0.7;
  cursor: pointer;
  transition:
    opacity 0.18s ease,
    background-color 0.18s ease;

  &:hover:not(:disabled) {
    opacity: 1;
    background-color: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors.text} 8%, transparent)`};
  }

  &:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }
`

export const ModalBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
`

export const ModalFooter = styled.footer`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  margin-top: 0.25rem;

  @media (max-width: 30rem) {
    grid-template-columns: 1fr;
  }
`