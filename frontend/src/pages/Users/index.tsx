import { useEffect, useMemo, useState } from "react"
import styled, { css } from "styled-components"
import { api } from "../../services/api"
import { DataGrid, type GridColumn } from "../../components/DataGrid"

export type User = {
  id: string
  name: string
  email: string
}

export type FormModalState =
  | { mode: "create" }
  | { mode: "edit"; user: User }
  | null

type IconButtonVariant = "primary" | "secondary" | "danger"
type IconButtonSize = "sm" | "md"

type IconButtonProps = {
  $variant?: IconButtonVariant
  $size?: IconButtonSize
}

const iconButtonVariants = {
  primary: css`
    background-color: ${({ theme }) => theme.colors.accent};
    color: #fff;
    border-color: ${({ theme }) => theme.colors.accent};

    &:hover:not(:disabled) {
      filter: brightness(0.92);
    }
  `,
  secondary: css`
    background-color: transparent;
    color: ${({ theme }) => theme.colors.text};
    border-color: ${({ theme }) => theme.colors.border};

    &:hover:not(:disabled) {
      background-color: ${({ theme }) =>
        `color-mix(in srgb, ${theme.colors.text} 6%, transparent)`};
    }
  `,
  danger: css`
    background-color: transparent;
    color: #e03131;
    border-color: ${({ theme }) => theme.colors.border};

    &:hover:not(:disabled) {
      background-color: rgba(201, 42, 42, 0.14);
      border-color: #c92a2a;
      color: #ff6b6b;
    }
  `
}

const iconButtonSizes = {
  sm: css`
    width: 2rem;
    height: 2rem;
    border-radius: 0.375rem;
  `,
  md: css`
    width: 2.375rem;
    height: 2.375rem;
    border-radius: 0.5rem;
  `
}

const IconButton = styled.button<IconButtonProps>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 1px solid transparent;
  cursor: pointer;
  box-sizing: border-box;
  flex-shrink: 0;
  transition:
    background-color 0.18s ease,
    border-color 0.18s ease,
    color 0.18s ease,
    filter 0.18s ease,
    opacity 0.18s ease,
    transform 0.12s ease;

  ${({ $size = "md" }) => iconButtonSizes[$size]}
  ${({ $variant = "primary" }) => iconButtonVariants[$variant]}

  &:active:not(:disabled) {
    transform: scale(0.96);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  svg {
    width: 1rem;
    height: 1rem;
  }
`

const ListSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  width: 100%;
  min-width: 0;
  color: ${({ theme }) => theme.colors.text};
`

const ListHeader = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;

  h1 {
    margin: 0;
    font-size: 1.35rem;
    font-weight: 600;
  }
`

const EllipsisText = styled.span`
  display: block;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`

const UserActions = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
`

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </svg>
  )
}

function EditIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path
        d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path
        d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

async function fetchUsers(): Promise<User[]> {
  try {
    const { data } = await api.get<User[]>("/users")
    return data
  } catch (error) {
    console.error("Erro ao buscar usuários:", error)
    throw error
  }
}

export function UsersList() {
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [formModal, setFormModal] = useState<FormModalState>(null)
  const [userToDelete, setUserToDelete] = useState<User | null>(null)

  useEffect(() => {
    let isActive = true

    async function loadUsers() {
      setIsLoading(true)
      setError(null)

      try {
        const data = await fetchUsers()
        if (isActive) {
          setUsers(data)
        }
      } catch {
        if (isActive) {
          setError("Não foi possível carregar os usuários.")
        }
      } finally {
        if (isActive) {
          setIsLoading(false)
        }
      }
    }

    loadUsers()

    return () => {
      isActive = false
    }
  }, [])

  const columns = useMemo<GridColumn<User>[]>(
    () => [
      {
        key: "name",
        header: "Nome",
        width: "minmax(8rem, 1fr)",
        render: (user) => <EllipsisText title={user.name}>{user.name}</EllipsisText>
      },
      {
        key: "email",
        header: "Email",
        width: "minmax(10rem, 1.3fr)",
        render: (user) => <EllipsisText title={user.email}>{user.email}</EllipsisText>
      },
      {
        key: "actions",
        header: "Ações",
        width: "4.5rem",
        align: "right",
        render: (user) => (
          <UserActions>
            <IconButton
              type="button"
              $size="sm"
              $variant="secondary"
              aria-label={`Editar ${user.name}`}
              title="Editar"
              onClick={() => setFormModal({ mode: "edit", user })}
            >
              <EditIcon />
            </IconButton>
            <IconButton
              type="button"
              $size="sm"
              $variant="danger"
              aria-label={`Excluir ${user.name}`}
              title="Excluir"
              onClick={() => setUserToDelete(user)}
            >
              <TrashIcon />
            </IconButton>
          </UserActions>
        )
      }
    ],
    []
  )

  return (
    <ListSection>
      <ListHeader>
        <h1>Usuários</h1>
        <IconButton
          type="button"
          $variant="primary"
          $size="md"
          aria-label="Novo usuário"
          title="Novo usuário"
          onClick={() => setFormModal({ mode: "create" })}
        >
          <PlusIcon />
        </IconButton>
      </ListHeader>

      <DataGrid
        items={users}
        columns={columns}
        getRowKey={(user) => user.id}
        isLoading={isLoading}
        error={error}
        loadingMessage="Carregando usuários..."
        emptyMessage="Nenhum usuário encontrado."
        ariaLabel="Lista de usuários"
      />
    </ListSection>
  )
}