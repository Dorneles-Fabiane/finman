import { Link } from "react-router-dom"
import styled from "styled-components"

export const LayoutContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background-color: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
  transition: background-color 0.3s ease, color 0.3s ease;
`

export const TopHeader = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  min-height: 4.375rem;
  flex-shrink: 0;
  padding: 1rem 2.25rem;
  box-sizing: border-box;
  border-bottom: 1px solid
    ${({ theme }) => `color-mix(in srgb, ${theme.colors.border} 65%, transparent)`};
  background-color: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors.surface} 88%, transparent)`};
  backdrop-filter: blur(10px);
  transition: background-color 0.3s ease, border-color 0.3s ease;

  @media (max-width: 45rem) {
    padding: 1rem;
  }
`

export const BrandGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
`

export const MobileMenuButton = styled.button`
  display: none;

  @media (max-width: 45rem) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 2.25rem;
    height: 2.25rem;
    padding: 0;
    border-radius: 0.5rem;
    border: 1px solid
      ${({ theme }) => `color-mix(in srgb, ${theme.colors.border} 75%, transparent)`};
    background-color: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors.surface} 92%, transparent)`};
    color: ${({ theme }) => theme.colors.text};
    cursor: pointer;
    flex-shrink: 0;
    transition:
      border-color 0.2s ease,
      background-color 0.2s ease,
      transform 0.12s ease;

    &:hover {
      border-color: ${({ theme }) => theme.colors.accent};
      background-color: ${({ theme }) =>
        `color-mix(in srgb, ${theme.colors.accent} 10%, transparent)`};
    }

    &:active {
      transform: scale(0.95);
    }
  }
`

export const BrandLogo = styled(Link)`
  display: inline-flex;
  align-items: center;
  font-size: 1.5rem;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.accent};
  letter-spacing: -0.03rem;
  text-decoration: none;
  cursor: pointer;
  flex-shrink: 0;
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.85;
  }
`

export const HeaderActions = styled.div`
  display: flex;
  gap: 0.75rem;
  align-items: center;
  min-width: 0;
`

export const ActionButton = styled.button`
  background-color: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors.surface} 92%, transparent)`};
  color: ${({ theme }) => theme.colors.text};
  border: 1px solid
    ${({ theme }) => `color-mix(in srgb, ${theme.colors.border} 75%, transparent)`};
  padding: 0.5rem 0.95rem;
  font-size: 0.88rem;
  line-height: 1.2;
  border-radius: 0.5rem;
  cursor: pointer;
  font-weight: 500;
  white-space: nowrap;
  transition:
    background-color 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease;

  &:hover {
    border-color: ${({ theme }) => theme.colors.accent};
    background-color: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors.accent} 10%, transparent)`};
  }
`

export const LogoutButton = styled(ActionButton)`
  border-color: color-mix(in srgb, #ff4d4f 45%, transparent);
  color: #ff4d4f;
  background-color: color-mix(in srgb, #ff4d4f 6%, transparent);

  &:hover {
    border-color: #ff4d4f;
    background-color: #ff4d4f;
    color: #ffffff;
  }
`

export const BodyRow = styled.div`
  flex: 1;
  min-height: 0;
  min-width: 0;
  width: 100%;
  display: flex;
  overflow: hidden;
`

export const PageArea = styled.main`
  flex: 1;
  height: 100%;
  min-height: 0;
  min-width: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 2rem;
  box-sizing: border-box;
  scrollbar-width: thin;
  scrollbar-color: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors.border} 90%, transparent) transparent`};

  &::-webkit-scrollbar {
    width: 0.375rem;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background-color: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors.border} 85%, transparent)`};
    border-radius: 999px;
  }

  &::-webkit-scrollbar-thumb:hover {
    background-color: ${({ theme }) => theme.colors.border};
  }

  @media (max-width: 45rem) {
    padding: 1rem;
  }
`

export const PageContent = styled.div`
  width: 100%;
  max-width: 85rem;
  min-width: 0;
  margin: 0 auto;
`