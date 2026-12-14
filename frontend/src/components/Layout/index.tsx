import { Outlet } from "react-router-dom"
import { useAuth } from "../../contexts/authContext"
import { Sidebar, type MenuItem } from "../Sidebar"
import {
  ActionButton,
  BodyRow,
  BrandLogo,
  HeaderActions,
  LayoutContainer,
  LogoutButton,
  PageArea,
  PageContent,
  TopHeader
} from "./styles"
import { Handshake } from "lucide-react"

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

  return (
    <LayoutContainer>
      <TopHeader>
        <BrandLogo to="/home">FinMan</BrandLogo>

        <HeaderActions>
          <ActionButton type="button" onClick={toggleTheme}>
            Alternar Tema
          </ActionButton>

          {isAuthenticated && (
            <LogoutButton type="button" onClick={() => void logout()}>
              Sair
            </LogoutButton>
          )}
        </HeaderActions>
      </TopHeader>

      <BodyRow>
        {isAuthenticated && <Sidebar items={MENU_ITEMS} />}

        <PageArea>
          <PageContent>
            <Outlet />
          </PageContent>
        </PageArea>
      </BodyRow>
    </LayoutContainer>
  )
}