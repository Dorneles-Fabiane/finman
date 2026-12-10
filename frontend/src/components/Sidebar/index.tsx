import { useState, type ReactNode } from 'react';
import {
  CollapseButton,
  CollapsibleLabel,
  MobileBackdrop,
  MobileDropdown,
  MobileMenuContainer,
  MobileTriggerButton,
  NavList,
  SectionLabel,
  SidebarWrapper,
  StyledNavLink,
  TopBar,
} from './styles';

export type MenuItem = {
  label: string;
  to: string;
  icon?: ReactNode;
};

type SidebarProps = {
  items: MenuItem[];
};

const DefaultUserIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
  </svg>
);

const ChevronToggleIcon = ({ collapsed }: { collapsed: boolean }) => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{
      transform: collapsed ? 'rotate(180deg)' : 'rotate(0deg)',
      transition: 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
    }}
  >
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

const MenuIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="4" y1="7" x2="20" y2="7" />
    <line x1="4" y1="12" x2="20" y2="12" />
    <line x1="4" y1="17" x2="20" y2="17" />
  </svg>
);

const CloseIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

export function Sidebar({ items }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <>
      <SidebarWrapper $collapsed={isCollapsed}>
        <TopBar $collapsed={isCollapsed}>
          <SectionLabel $collapsed={isCollapsed}>Menu</SectionLabel>
          <CollapseButton
            type="button"
            onClick={() => setIsCollapsed((prev) => !prev)}
            title={isCollapsed ? 'Expandir menu' : 'Recolher menu'}
            aria-expanded={!isCollapsed}
          >
            <ChevronToggleIcon collapsed={isCollapsed} />
          </CollapseButton>
        </TopBar>

        <NavList $collapsed={isCollapsed}>
          {items.map((item) => (
            <StyledNavLink
              key={item.to}
              to={item.to}
              $collapsed={isCollapsed}
              title={isCollapsed ? item.label : undefined}
            >
              {item.icon ?? <DefaultUserIcon />}
              <CollapsibleLabel $collapsed={isCollapsed}>
                {item.label}
              </CollapsibleLabel>
            </StyledNavLink>
          ))}
        </NavList>
      </SidebarWrapper>

      {isMobileOpen && (
        <MobileBackdrop onClick={() => setIsMobileOpen(false)} />
      )}

      <MobileMenuContainer>
        {isMobileOpen && (
          <MobileDropdown aria-label="Menu de navegação">
            {items.map((item) => (
              <StyledNavLink
                key={item.to}
                to={item.to}
                $collapsed={false}
                onClick={() => setIsMobileOpen(false)}
              >
                {item.icon ?? <DefaultUserIcon />}
                <span>{item.label}</span>
              </StyledNavLink>
            ))}
          </MobileDropdown>
        )}

        <MobileTriggerButton
          type="button"
          onClick={() => setIsMobileOpen((prev) => !prev)}
          aria-label={isMobileOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={isMobileOpen}
        >
          {isMobileOpen ? <CloseIcon /> : <MenuIcon />}
        </MobileTriggerButton>
      </MobileMenuContainer>
    </>
  );
}