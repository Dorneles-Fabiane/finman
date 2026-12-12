import { useEffect, useMemo, useState, useTransition } from "react"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { api } from "../../services/api"
import { DataGrid, type GridColumn } from "../../components/DataGrid"
import { ActionModal } from "../../components/Modals/ActionModal"
import { NoWrapText } from "../../components/Modals/ActionModal/styles"
import {
  EllipsisText,
  IconButton,
  ListHeader,
  SectionWrapper,
  UserActions
} from "./styles"
import {
  UserModal,
  type UserFormValues,
  type UserModalInitialData
} from "./Modal"
import { getUserRoleLabel, type UserRole } from "../../types/roles"

export type User = {
  id: string
  name: string
  email: string
  role: UserRole
}

export type FormModalState =
  | { mode: "create" }
  | { mode: "edit"; user: User }
  | null

const toModalInitialData = (user: User): UserModalInitialData => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role
})

export function UsersList() {
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [formModal, setFormModal] = useState<FormModalState>(null)
  const [userToDelete, setUserToDelete] = useState<User | null>(null)

  const [isSavingUser, startSavingTransition] = useTransition()
  const [isDeleting, startDeletingTransition] = useTransition()

  useEffect(() => {
    const controller = new AbortController()

    api
      .get<User[]>("/users", { signal: controller.signal })
      .then(({ data }) => {
        setUsers(data)
        setError(null)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        console.error("Erro ao buscar usuários:", err)
        setError("Não foi possível carregar os usuários.")
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [])

  const handleConfirmForm = async (values: UserFormValues) => {
    if (!formModal) return

    const currentModal = formModal

    if (currentModal.mode === "create") {
      const { data } = await api.post<User>("/users", values)
      startSavingTransition(() => {
        setUsers((prev) => [...prev, data])
        setFormModal(null)
      })
      return
    }

    const { data } = await api.patch<User>(
      `/users/${currentModal.user.id}`,
      values
    )
    startSavingTransition(() => {
      setUsers((prev) =>
        prev.map((item) => (item.id === data.id ? data : item))
      )
      setFormModal(null)
    })
  }

  const handleConfirmDelete = () => {
    if (!userToDelete) return

    const targetId = userToDelete.id
    setDeleteError(null)

    startDeletingTransition(async () => {
      try {
        await api.delete(`/users/${targetId}`)
        setUsers((prev) => prev.filter((item) => item.id !== targetId))
        setUserToDelete(null)
      } catch (err) {
        console.error("Erro ao remover usuário:", err)
        setDeleteError("Não foi possível excluir o usuário.")
      }
    })
  }

  const columns = useMemo<GridColumn<User>[]>(
    () => [
      {
        key: "name",
        header: "Nome",
        width: "minmax(8rem, 1fr)",
        render: (user) => (
          <EllipsisText title={user.name}>{user.name}</EllipsisText>
        )
      },
      {
        key: "email",
        header: "Email",
        width: "minmax(10rem, 1.3fr)",
        render: (user) => (
          <EllipsisText title={user.email}>{user.email}</EllipsisText>
        )
      },
      {
        key: "role",
        header: "Perfil",
        width: "minmax(10rem, 1.3fr)",
        render: (user) => {
          const label = getUserRoleLabel(user.role)
          return <EllipsisText title={label}>{label}</EllipsisText>
        }
      },
      {
        key: "actions",
        header: "Ações",
        width: "4.5rem",
        align: "center",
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
              <Pencil />
            </IconButton>
            <IconButton
              type="button"
              $size="sm"
              $variant="danger"
              aria-label={`Excluir ${user.name}`}
              title="Excluir"
              onClick={() => {
                setDeleteError(null)
                setUserToDelete(user)
              }}
            >
              <Trash2 />
            </IconButton>
          </UserActions>
        )
      }
    ],
    []
  )

  return (
    <SectionWrapper>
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
          <Plus />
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

      <ActionModal
        isOpen={Boolean(userToDelete)}
        title="Excluir usuário"
        description={
          <>
            <p>
              Tem certeza que deseja excluir o usuário{" "}
              <strong>
                {userToDelete && userToDelete.name.length <= 22 ? (
                  <NoWrapText>{userToDelete.name}</NoWrapText>
                ) : (
                  userToDelete?.name
                )}
              </strong>
              ?
            </p>
            {deleteError && <p role="alert">{deleteError}</p>}
          </>
        }
        subtitle="Essa ação não poderá ser desfeita."
        confirmLabel="Excluir"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onClose={() => {
          setDeleteError(null)
          setUserToDelete(null)
        }}
      />

      <UserModal
        isOpen={Boolean(formModal)}
        mode={formModal?.mode ?? "create"}
        initialData={
          formModal?.mode === "edit"
            ? toModalInitialData(formModal.user)
            : null
        }
        isLoading={isSavingUser}
        onConfirm={handleConfirmForm}
        onClose={() => setFormModal(null)}
      />
    </SectionWrapper>
  )
}