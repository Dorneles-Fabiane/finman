import { useEffect, useState, type ReactNode } from "react"
import { ChevronLeft, Menu, User, X } from "lucide-react"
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
  TopBar
} from "./styles"

export type MenuItem = {
  label: string
  to: string
  icon?: ReactNode
}

type SidebarProps = {
  items: MenuItem[]
}

export function Sidebar({ items }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  useEffect(() => {
    if (!isMobileOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileOpen(false)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isMobileOpen])

  return (
    <>
      <SidebarWrapper $collapsed={isCollapsed} aria-label="Barra lateral">
        <TopBar $collapsed={isCollapsed}>
          <SectionLabel $collapsed={isCollapsed}>Menu</SectionLabel>
          <CollapseButton
            type="button"
            onClick={() => setIsCollapsed((prev) => !prev)}
            title={isCollapsed ? "Expandir menu" : "Recolher menu"}
            aria-label={isCollapsed ? "Expandir menu" : "Recolher menu"}
            aria-expanded={!isCollapsed}
          >
            <ChevronLeft
              size={15}
              strokeWidth={2.2}
              style={{
                transform: isCollapsed ? "rotate(180deg)" : "rotate(0deg)",
                transition: "transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)"
              }}
            />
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
              {item.icon ?? <User size={18} strokeWidth={1.8} />}
              <CollapsibleLabel $collapsed={isCollapsed}>
                {item.label}
              </CollapsibleLabel>
            </StyledNavLink>
          ))}
        </NavList>
      </SidebarWrapper>

      {isMobileOpen && (
        <MobileBackdrop
          aria-hidden="true"
          onClick={() => setIsMobileOpen(false)}
        />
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
                {item.icon ?? <User size={18} strokeWidth={1.8} />}
                <CollapsibleLabel $collapsed={false}>{item.label}</CollapsibleLabel>
              </StyledNavLink>
            ))}
          </MobileDropdown>
        )}

        <MobileTriggerButton
          type="button"
          onClick={() => setIsMobileOpen((prev) => !prev)}
          aria-label={isMobileOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={isMobileOpen}
        >
          {isMobileOpen ? (
            <X size={19} strokeWidth={2} />
          ) : (
            <Menu size={19} strokeWidth={2} />
          )}
        </MobileTriggerButton>
      </MobileMenuContainer>
    </>
  )
}