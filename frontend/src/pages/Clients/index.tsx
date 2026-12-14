import { useEffect, useMemo, useState, useTransition } from "react"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { DataGrid, type GridColumn } from "../../components/DataGrid"
import { ActionModal } from "../../components/Modals/ActionModal"
import { NoWrapText } from "../../components/Modals/ActionModal/styles"
import { api } from "../../services/api"
import { ClientsModal, type ClientFormValues } from "./Modal"
import {
  ClientActions,
  EllipsisText,
  IconButton,
  ListHeader,
  SectionWrapper
} from "./styles"

export interface Client {
  id: string
  name: string
  email: string
  phone: string
  address: string
  isLead: boolean
  notes: string
  createdAt?: string
}

export type FormModalState =
  | { mode: "create" }
  | { mode: "edit"; client: Client }
  | null

export function ClientsList() {
  const [clients, setClients] = useState<Client[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [formModal, setFormModal] = useState<FormModalState>(null)

  const [clientToDelete, setClientToDelete] = useState<Client | null>(null)

  const [isSavingClient, startSavingTransition] = useTransition()
  const [isDeleting, startDeletingTransition] = useTransition()

  useEffect(() => {
    const controller = new AbortController()
    setIsLoading(true)

    api
      .get<Client[]>("/clients", { signal: controller.signal })
      .then(({ data }) => {
        setClients(data)
        setError(null)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        console.error("Erro ao buscar clientes:", err)
        setError("Não foi possível carregar os clientes.")
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })

    return () => controller.abort()
  }, [])

  const handleConfirmForm = async (values: ClientFormValues) => {
    if (!formModal) return

    const currentModal = formModal

    if (currentModal.mode === "create") {
      const { data } = await api.post<Client>("/clients", values)
      startSavingTransition(() => {
        setClients((prev) => [...prev, data])
        setFormModal(null)
      })
      return
    }

    const { data } = await api.patch<Client>(
      `/clients/${currentModal.client.id}`,
      values
    )
    startSavingTransition(() => {
      setClients((prev) =>
        prev.map((item) => (item.id === data.id ? data : item))
      )
      setFormModal(null)
    })
  }

  const handleConfirmDelete = () => {
    if (!clientToDelete) return

    const targetId = clientToDelete.id
    setDeleteError(null)

    startDeletingTransition(async () => {
      try {
        await api.delete(`/clients/${targetId}`)
        setClients((prev) => prev.filter((item) => item.id !== targetId))
        setClientToDelete(null)
      } catch (err) {
        console.error("Erro ao remover cliente:", err)
        setDeleteError("Não foi possível excluir o cliente.")
      }
    })
  }

  const columns = useMemo<GridColumn<Client>[]>(
    () => [
      {
        key: "name",
        header: "Nome",
        width: "minmax(8rem, 1fr)",
        render: (client) => (
          <EllipsisText title={client.name}>{client.name}</EllipsisText>
        )
      },
      {
        key: "email",
        header: "Email",
        width: "minmax(10rem, 1.2fr)",
        render: (client) => (
          <EllipsisText title={client.email}>{client.email}</EllipsisText>
        )
      },
      {
        key: "phone",
        header: "Telefone",
        width: "minmax(8rem, 1fr)",
        render: (client) => (
          <EllipsisText title={client.phone}>{client.phone}</EllipsisText>
        )
      },
      {
        key: "address",
        header: "Endereço",
        width: "minmax(10rem, 1.3fr)",
        render: (client) => (
          <EllipsisText title={client.address}>{client.address}</EllipsisText>
        )
      },
      {
        key: "isLead",
        header: "Tipo",
        width: "minmax(6.5rem, 0.8fr)",
        render: (client) => {
          const label = client.isLead ? "Lead" : "Cliente"
          return <EllipsisText title={label}>{label}</EllipsisText>
        }
      },
      {
        key: "notes",
        header: "Observações",
        width: "minmax(9rem, 1.2fr)",
        render: (client) => (
          <EllipsisText title={client.notes}>{client.notes || "-"}</EllipsisText>
        )
      },
      {
        key: "actions",
        header: "Ações",
        width: "4.5rem",
        align: "center",
        render: (client) => (
          <ClientActions>
            <IconButton
              type="button"
              $size="sm"
              $variant="secondary"
              aria-label={`Editar ${client.name}`}
              title="Editar"
              onClick={() => setFormModal({ mode: "edit", client })}
            >
              <Pencil />
            </IconButton>
            <IconButton
              type="button"
              $size="sm"
              $variant="danger"
              aria-label={`Excluir ${client.name}`}
              title="Excluir"
              onClick={() => {
                setDeleteError(null)
                setClientToDelete(client)
              }}
            >
              <Trash2 />
            </IconButton>
          </ClientActions>
        )
      }
    ],
    []
  )

  return (
    <SectionWrapper>
      <ListHeader>
        <h1>Clientes</h1>
        <IconButton
          type="button"
          $variant="primary"
          $size="md"
          aria-label="Novo cliente"
          title="Novo cliente"
          onClick={() => setFormModal({ mode: "create" })}
        >
          <Plus />
        </IconButton>
      </ListHeader>

      <DataGrid
        items={clients}
        columns={columns}
        getRowKey={(client) => client.id}
        isLoading={isLoading}
        error={error}
        loadingMessage="Carregando clientes..."
        emptyMessage="Nenhum cliente encontrado."
        ariaLabel="Lista de clientes"
      />

      <ClientsModal
        isOpen={Boolean(formModal)}
        mode={formModal?.mode ?? "create"}
        initialData={formModal?.mode === "edit" ? formModal.client : null}
        isLoading={isSavingClient}
        onConfirm={handleConfirmForm}
        onClose={() => setFormModal(null)}
      />

      <ActionModal
        isOpen={Boolean(clientToDelete)}
        title="Excluir cliente"
        description={
          <>
            <p>
              Tem certeza que deseja excluir o cliente{" "}
              <strong>
                {clientToDelete && clientToDelete.name.length <= 22 ? (
                  <NoWrapText>{clientToDelete.name}</NoWrapText>
                ) : (
                  clientToDelete?.name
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
          setClientToDelete(null)
        }}
      />
    </SectionWrapper>
  )
}