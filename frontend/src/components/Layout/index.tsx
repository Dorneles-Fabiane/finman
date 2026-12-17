import { useState } from "react"
import { Outlet } from "react-router-dom"
import { Handshake, Menu, X } from "lucide-react"
import { useAuth } from "../../contexts/authContext"
import { Sidebar, type MenuItem } from "../Sidebar"
import {
  ActionButton,
  BodyRow,
  BrandGroup,
  BrandLogo,
  HeaderActions,
  LayoutContainer,
  LogoutButton,
  MobileMenuButton,
  PageArea,
  PageContent,
  TopHeader
} from "./styles"

const MENU_ITEMS: MenuItem[] = [
  { label: "Usuários", to: "/users" },
  {
    label: "Clientes",
    to: "/clients",
    icon: <Handshake size={18} strokeWidth={1.8} />
  }
]

type LayoutProps = {
  toggleTheme: () => void
}

export function Layout({ toggleTheme }: LayoutProps) {
  const { isAuthenticated, logout } = useAuth()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <LayoutContainer>
      <TopHeader>
        <BrandGroup>
          {isAuthenticated && (
            <MobileMenuButton
              type="button"
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
              aria-label={isMobileMenuOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? (
                <X size={20} strokeWidth={2} />
              ) : (
                <Menu size={20} strokeWidth={2} />
              )}
            </MobileMenuButton>
          )}
          <BrandLogo to="/home">FinMan</BrandLogo>
        </BrandGroup>

        <HeaderActions>
          <ActionButton type="button" onClick={toggleTheme}>
            Alternar Tema
          </ActionButton>

          {isAuthenticated && (
            <LogoutButton
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false)
                void logout()
              }}
            >
              Sair
            </LogoutButton>
          )}
        </HeaderActions>
      </TopHeader>

      <BodyRow>
        {isAuthenticated && (
          <Sidebar
            items={MENU_ITEMS}
            isMobileOpen={isMobileMenuOpen}
            onCloseMobile={() => setIsMobileMenuOpen(false)}
          />
        )}

        <PageArea>
          <PageContent>
            <Outlet />
          </PageContent>
        </PageArea>
      </BodyRow>
    </LayoutContainer>
  )
}