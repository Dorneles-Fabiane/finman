import { NavLink } from "react-router-dom"
import styled from "styled-components"

export const SidebarWrapper = styled.aside<{ $collapsed: boolean }>`
  width: ${({ $collapsed }) => ($collapsed ? "3.5rem" : "15rem")};
  min-width: 0;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  flex-shrink: 0;
  background-color: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors.surface} 88%, transparent)`};
  backdrop-filter: blur(10px);
  color: ${({ theme }) => theme.colors.text};
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  padding: ${({ $collapsed }) =>
    $collapsed ? "1rem 0.5rem" : "1.25rem 0.75rem"};
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  transition:
    width 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    padding 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    background-color 0.3s ease,
    border-color 0.3s ease;
  box-sizing: border-box;

  @media (max-width: 45rem) {
    display: none;
  }
`

export const TopBar = styled.div<{ $collapsed: boolean }>`
  display: flex;
  align-items: center;
  justify-content: ${({ $collapsed }) => ($collapsed ? "center" : "space-between")};
  padding: ${({ $collapsed }) => ($collapsed ? "0" : "0 0.35rem")};
  min-height: 1.875rem;
`

export const CollapsibleLabel = styled.span<{ $collapsed: boolean }>`
  display: inline-block;
  min-width: 0;
  max-width: ${({ $collapsed }) => ($collapsed ? "0" : "10rem")};
  opacity: ${({ $collapsed }) => ($collapsed ? 0 : 1)};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition:
    max-width 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.2s ease;
`

export const SectionLabel = styled(CollapsibleLabel)`
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: ${({ theme }) => theme.colors.text};
  opacity: ${({ $collapsed }) => ($collapsed ? 0 : 0.45)};
`

export const CollapseButton = styled.button`
  background: transparent;
  border: none;
  color: ${({ theme }) => theme.colors.text};
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 0.4375rem;
  cursor: pointer;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0.65;
  transition:
    opacity 0.2s ease,
    background-color 0.2s ease,
    transform 0.2s ease;

  &:hover {
    opacity: 1;
    background-color: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors.text} 8%, transparent)`};
  }

  &:active {
    transform: scale(0.95);
  }
`

export const NavList = styled.div<{ $collapsed: boolean }>`
  flex: 1;
  min-height: 0;
  min-width: 0;
  width: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  display: flex;
  flex-direction: column;
  align-items: ${({ $collapsed }) => ($collapsed ? "center" : "stretch")};
  gap: 0.3rem;
`

export const StyledNavLink = styled(NavLink)<{ $collapsed: boolean }>`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: ${({ $collapsed }) => ($collapsed ? "center" : "flex-start")};
  width: ${({ $collapsed }) => ($collapsed ? "2.375rem" : "100%")};
  height: ${({ $collapsed }) => ($collapsed ? "2.375rem" : "auto")};
  gap: ${({ $collapsed }) => ($collapsed ? "0" : "0.75rem")};
  padding: ${({ $collapsed }) => ($collapsed ? "0" : "0.65rem 0.75rem")};
  border-radius: 0.5rem;
  overflow: hidden;
  text-decoration: none;
  font-size: 0.88rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
  opacity: 0.78;
  box-sizing: border-box;
  transition:
    width 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    height 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    padding 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    background-color 0.18s ease,
    color 0.18s ease,
    opacity 0.18s ease;

  svg {
    width: ${({ $collapsed }) => ($collapsed ? "1rem" : "1.125rem")};
    height: ${({ $collapsed }) => ($collapsed ? "1rem" : "1.125rem")};
    flex-shrink: 0;
    opacity: 0.85;
    transition: width 0.2s ease, height 0.2s ease;
  }

  &:hover {
    opacity: 1;
    background-color: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors.text} 6%, transparent)`};
  }

  &.active {
    opacity: 1;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.accent};
    background-color: ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors.accent} 14%, transparent)`};
  }

  &.active::before {
    content: "";
    position: absolute;
    left: 0;
    top: 22%;
    height: 56%;
    width: 0.1875rem;
    border-radius: 0 0.25rem 0.25rem 0;
    background-color: ${({ theme }) => theme.colors.accent};
  }
`

export const MobileMenuContainer = styled.div`
  display: none;

  @media (max-width: 45rem) {
    display: block;
    position: fixed;
    left: 1rem;
    bottom: 1rem;
    z-index: 40;
  }
`

export const MobileTriggerButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  padding: 0;
  border-radius: 0.625rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors.surface} 94%, transparent)`};
  backdrop-filter: blur(10px);
  color: ${({ theme }) => theme.colors.text};
  box-shadow: 0 0.5rem 1.5rem rgba(0, 0, 0, 0.35);
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease,
    transform 0.12s ease;

  &:hover {
    border-color: ${({ theme }) => theme.colors.accent};
  }

  &:active {
    transform: scale(0.95);
  }

  svg {
    width: 1.2rem;
    height: 1.2rem;
  }
`

export const MobileDropdown = styled.nav`
  position: absolute;
  left: 0;
  bottom: calc(100% + 0.5rem);
  min-width: 13rem;
  max-width: calc(100vw - 2rem);
  padding: 0.5rem;
  border-radius: 0.625rem;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors.surface} 96%, transparent)`};
  backdrop-filter: blur(12px);
  box-shadow: 0 0.75rem 2rem rgba(0, 0, 0, 0.45);
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
`

export const MobileBackdrop = styled.div`
  display: none;

  @media (max-width: 45rem) {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 30;
  }
`