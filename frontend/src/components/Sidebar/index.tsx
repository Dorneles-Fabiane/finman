import { useEffect, useState, type ReactNode } from "react"
import { ChevronLeft, User, X } from "lucide-react"
import {
  CollapseButton,
  CollapsibleLabel,
  MobileBackdrop,
  MobileCloseButton,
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
  isMobileOpen: boolean
  onCloseMobile: () => void
}

export function Sidebar({
  items,
  isMobileOpen,
  onCloseMobile
}: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false)

  useEffect(() => {
    if (!isMobileOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseMobile()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isMobileOpen, onCloseMobile])

  return (
    <>
      {isMobileOpen && (
        <MobileBackdrop aria-hidden="true" onClick={onCloseMobile} />
      )}

      <SidebarWrapper
        $collapsed={isCollapsed}
        $mobileOpen={isMobileOpen}
        aria-label="Barra lateral"
      >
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

          <MobileCloseButton
            type="button"
            onClick={onCloseMobile}
            aria-label="Fechar menu"
          >
            <X size={17} strokeWidth={2} />
          </MobileCloseButton>
        </TopBar>

        <NavList $collapsed={isCollapsed}>
          {items.map((item) => (
            <StyledNavLink
              key={item.to}
              to={item.to}
              $collapsed={isCollapsed}
              title={isCollapsed ? item.label : undefined}
              onClick={onCloseMobile}
            >
              {item.icon ?? <User size={18} strokeWidth={1.8} />}
              <CollapsibleLabel $collapsed={isCollapsed}>
                {item.label}
              </CollapsibleLabel>
            </StyledNavLink>
          ))}
        </NavList>
      </SidebarWrapper>
    </>
  )
}