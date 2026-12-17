import { useEffect, useState } from "react"
import { Info, Pencil, Plus, Trash2 } from "lucide-react"
import { DataGrid, type GridColumn } from "../../components/DataGrid"
import { ActionModal } from "../../components/Modals/ActionModal"
import { NoWrapText } from "../../components/Modals/ActionModal/styles"
import { api } from "../../services/api"
import { ClientsModal, type ClientFormValues } from "./Modal"
import { ClientDetailsModal } from "./DetailsModal"
import {
  ClientActions,
  EllipsisText,
  IconButton,
  ListHeader,
  SectionWrapper
} from "./styles"

export interface AddressFields {
  zipCode?: string | null
  street?: string | null
  number?: string | null
  complement?: string | null
  neighborhood?: string | null
  city?: string | null
  state?: string | null
}

export interface Client {
  id: string
  name: string
  email?: string
  phone?: string
  address?: AddressFields | null
  isLead?: boolean
  notes?: string
  companyId?: string
  createdAt?: string
  updatedAt?: string
}

export type FormModalState =
  | { mode: "create" }
  | { mode: "edit"; client: Client }
  | null

const onlyDigits = (value?: string | null, max = 11) =>
  (value ?? "").replace(/\D/g, "").slice(0, max)

function formatPhoneDisplay(value?: string | null): string {
  const digits = onlyDigits(value)
  if (!digits) return "-"
  if (digits.length <= 2) return `(${digits}`

  const ddd = digits.slice(0, 2)
  const rest = digits.slice(2)
  const split = rest.length > 8 ? 5 : 4

  return rest.length > split
    ? `(${ddd}) ${rest.slice(0, split)}-${rest.slice(split)}`
    : `(${ddd}) ${rest}`
}

function normalizeAddress(
  address?: AddressFields | null
): AddressFields | undefined {
  if (!address) return undefined

  const entries = Object.entries({
    zipCode: onlyDigits(address.zipCode, 8),
    street: address.street?.trim() ?? "",
    number: address.number?.trim() ?? "",
    complement: address.complement?.trim() ?? "",
    neighborhood: address.neighborhood?.trim() ?? "",
    city: address.city?.trim() ?? "",
    state: address.state?.trim().toUpperCase() ?? ""
  }).filter(([, val]) => Boolean(val))

  return entries.length ? (Object.fromEntries(entries) as AddressFields) : undefined
}

function formatGridAddress(address?: AddressFields | null): string {
  if (!address) return "-"

  const streetPart = [address.street?.trim(), address.number?.trim()]
    .filter(Boolean)
    .join(", ")
  const neighborhood = address.neighborhood?.trim()

  return [streetPart, neighborhood].filter(Boolean).join(" • ") || "-"
}

function buildClientPayload(
  values: ClientFormValues,
  isCreate: boolean,
  existingClient?: Client
) {
  const { phone, address, ...rest } = values
  const cleanPhone = phone !== undefined ? onlyDigits(phone) : undefined
  const incomingAddr = normalizeAddress(address)

  if (isCreate) {
    return {
      ...rest,
      ...(cleanPhone ? { phone: cleanPhone } : {}),
      ...(incomingAddr ? { address: incomingAddr } : {})
    }
  }

  const existingAddr = normalizeAddress(existingClient?.address)
  const addressChanged =
    address !== undefined &&
    Boolean(incomingAddr) &&
    JSON.stringify(incomingAddr) !== JSON.stringify(existingAddr)

  return {
    ...rest,
    ...(cleanPhone !== undefined ? { phone: cleanPhone } : {}),
    ...(addressChanged && incomingAddr ? { address: incomingAddr } : {})
  }
}

export function ClientsList() {
  const [clients, setClients] = useState<Client[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [formModal, setFormModal] = useState<FormModalState>(null)
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)
  const [clientToDelete, setClientToDelete] = useState<Client | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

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

    setIsSaving(true)
    try {
      if (formModal.mode === "create") {
        const payload = buildClientPayload(values, true)
        const { data } = await api.post<Client>("/clients", payload)
        setClients((prev) => [...prev, data])
      } else {
        const currentClient = formModal.client
        const payload = buildClientPayload(values, false, currentClient)
        console.log("patch payload", payload)
        const { data } = await api.patch<Client>(
          `/clients/${currentClient.id}`,
          payload
        )
        setClients((prev) =>
          prev.map((item) => (item.id === data.id ? data : item))
        )
      }
      setFormModal(null)
    } finally {
      setIsSaving(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!clientToDelete) return

    const targetId = clientToDelete.id
    setDeleteError(null)
    setIsDeleting(true)

    try {
      await api.delete(`/clients/${targetId}`)
      setClients((prev) => prev.filter((item) => item.id !== targetId))
      setClientToDelete(null)
    } catch (err) {
      console.error("Erro ao remover cliente:", err)
      setDeleteError("Não foi possível excluir o cliente.")
    } finally {
      setIsDeleting(false)
    }
  }

  const columns: GridColumn<Client>[] = [
    {
      key: "name",
      header: "Nome",
      width: "minmax(9rem, 1.1fr)",
      mobileSlot: "primary",
      render: (client) => (
        <EllipsisText title={client.name}>{client.name}</EllipsisText>
      )
    },
    {
      key: "email",
      header: "Email",
      width: "minmax(10rem, 1.2fr)",
      mobileSlot: "secondary",
      render: (client) => {
        const value = client.email || "-"
        return <EllipsisText title={value}>{value}</EllipsisText>
      }
    },
    {
      key: "phone",
      header: "Telefone",
      width: "minmax(8.5rem, 1fr)",
      mobileSlot: "meta",
      render: (client) => {
        const formatted = formatPhoneDisplay(client.phone)
        return <EllipsisText title={formatted}>{formatted}</EllipsisText>
      }
    },
    {
      key: "address",
      header: "Endereço",
      width: "minmax(16rem, 2.3fr)",
      hideOnMobile: true,
      render: (client) => {
        const gridAddress = formatGridAddress(client.address)
        return <EllipsisText title={gridAddress}>{gridAddress}</EllipsisText>
      }
    },
    {
      key: "isLead",
      header: "Tipo",
      width: "minmax(6.5rem, 0.8fr)",
      hideOnMobile: true,
      render: (client) => {
        const label = client.isLead ? "Lead" : "Cliente"
        return <EllipsisText title={label}>{label}</EllipsisText>
      }
    },
    {
      key: "actions",
      header: "Ações",
      width: "6.5rem",
      align: "center",
      render: (client) => (
        <ClientActions>
          <IconButton
            type="button"
            $size="sm"
            $variant="secondary"
            aria-label={`Visualizar ${client.name}`}
            title="Detalhes"
            onClick={() => setSelectedClient(client)}
          >
            <Info />
          </IconButton>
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
  ]

  const deleteName = clientToDelete?.name ?? ""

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

      <ClientDetailsModal
        client={selectedClient}
        onClose={() => setSelectedClient(null)}
        onEdit={(client) => setFormModal({ mode: "edit", client })}
      />

      <ClientsModal
        isOpen={Boolean(formModal)}
        mode={formModal?.mode ?? "create"}
        initialData={formModal?.mode === "edit" ? formModal.client : null}
        isLoading={isSaving}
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
                {deleteName.length <= 22 ? (
                  <NoWrapText>{deleteName}</NoWrapText>
                ) : (
                  deleteName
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