import { Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/authContext';
import { Sidebar, type MenuItem } from '../Sidebar';
import {
  ActionButton,
  BodyRow,
  BrandLogo,
  HeaderActions,
  LayoutContainer,
  LogoutButton,
  PageArea,
  PageContent,
  TopHeader,
} from './styles';

const menuItems: MenuItem[] = [
  { label: 'Usuários', to: '/' },
];

interface LayoutProps {
  toggleTheme: () => void;
}

export function Layout({ toggleTheme }: LayoutProps) {
  const { isAuthenticated, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <LayoutContainer>
      <TopHeader>
        <BrandLogo to="/home">FinMan</BrandLogo>

        <HeaderActions>
          <ActionButton type="button" onClick={toggleTheme}>
            Alternar Tema
          </ActionButton>

          {isAuthenticated && (
            <LogoutButton type="button" onClick={handleLogout}>
              Sair
            </LogoutButton>
          )}
        </HeaderActions>
      </TopHeader>

      <BodyRow>
        {isAuthenticated && <Sidebar items={menuItems} />}

        <PageArea>
          <PageContent>
            <Outlet />
          </PageContent>
        </PageArea>
      </BodyRow>
    </LayoutContainer>
  );
}