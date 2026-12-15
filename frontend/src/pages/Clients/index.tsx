import { useEffect, useMemo, useState, useTransition } from "react"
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
  street?: string | null
  number?: string | null
  neighborhood?: string | null
  city?: string | null
  state?: string | null
}

export interface Client {
  id: string
  name: string
  email?: string
  phone?: string
  address?: string | AddressFields | null
  isLead?: boolean
  notes?: string
  createdAt?: string
}

export type FormModalState =
  | { mode: "create" }
  | { mode: "edit"; client: Client }
  | null

function unmaskPhone(value?: string | null): string {
  if (!value) return ""
  return value.replace(/\D/g, "").slice(0, 11)
}

function formatPhoneDisplay(value?: string | null): string {
  const digits = unmaskPhone(value)
  if (!digits) return "-"
  if (digits.length <= 2) return `(${digits}`

  const ddd = digits.slice(0, 2)
  const rest = digits.slice(2)

  if (digits.length <= 6) {
    return `(${ddd}) ${rest}`
  }

  if (digits.length <= 10) {
    const firstPart = rest.slice(0, 4)
    const secondPart = rest.slice(4)
    return secondPart ? `(${ddd}) ${firstPart}-${secondPart}` : `(${ddd}) ${firstPart}`
  }

  return `(${ddd}) ${rest.slice(0, 5)}-${rest.slice(5)}`
}

function formatFullAddressParts(parts: AddressFields): string {
  const street = parts.street?.trim()
  const number = parts.number?.trim()
  const neighborhood = parts.neighborhood?.trim()
  const city = parts.city?.trim()
  const state = parts.state?.trim().toUpperCase()

  const streetPart = street
    ? number
      ? `${street}, ${number}`
      : street
    : number || ""

  const cityStatePart =
    city && state ? `${city}/${state}` : city || state || ""

  const locationPart = [neighborhood, cityStatePart].filter(Boolean).join(", ")
  return [streetPart, locationPart].filter(Boolean).join(" • ")
}

/**
 * Na grid, exibe apenas Rua, Número e Bairro para manter a tabela limpa.
 */
function formatGridAddress(address?: string | AddressFields | null): string {
  if (!address) return "-"

  if (typeof address === "string") {
    const trimmed = address.trim()
    if (!trimmed) return "-"

    const parts = trimmed
      .split("•")
      .map((item) => item.trim())
      .filter(Boolean)

    if (parts.length <= 1) {
      return parts[0] || "-"
    }

    const streetAndNumber = parts[0]
    const neighborhoodOnly = parts[1]?.split(",")[0]?.trim()

    return [streetAndNumber, neighborhoodOnly].filter(Boolean).join(" • ") || "-"
  }

  const streetAndNumber = address.street?.trim()
    ? address.number?.trim()
      ? `${address.street.trim()}, ${address.number.trim()}`
      : address.street.trim()
    : address.number?.trim() || ""

  const neighborhood = address.neighborhood?.trim() || ""

  return [streetAndNumber, neighborhood].filter(Boolean).join(" • ") || "-"
}

function hasAnyAddressInput(values: ClientFormValues): boolean {
  return Boolean(
    values.street?.trim() ||
      values.number?.trim() ||
      values.neighborhood?.trim() ||
      values.city?.trim() ||
      values.state?.trim()
  )
}

function buildClientPayload(
  values: ClientFormValues,
  isCreate: boolean,
  existingClient?: Client
) {
  const {
    street: _street,
    number: _number,
    neighborhood: _neighborhood,
    city: _city,
    state: _state,
    phone,
    ...rest
  } = values

  const cleanPhone = unmaskPhone(phone)
  const formattedAddress = formatFullAddressParts(values)
  const touchedAddress = hasAnyAddressInput(values)
  const existingAddress =
    typeof existingClient?.address === "string"
      ? existingClient.address.trim()
      : existingClient?.address
        ? formatFullAddressParts(existingClient.address)
        : ""

  if (isCreate) {
    return {
      ...rest,
      ...(cleanPhone ? { phone: cleanPhone } : {}),
      ...(formattedAddress ? { address: formattedAddress } : {})
    }
  }

  return {
    ...rest,
    ...(phone !== undefined ? { phone: cleanPhone } : {}),
    ...(formattedAddress
      ? { address: formattedAddress }
      : touchedAddress
        ? { address: "" }
        : existingAddress
          ? { address: existingAddress }
          : {})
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
      const payload = buildClientPayload(values, true)
      const { data } = await api.post<Client>("/clients", payload)
      startSavingTransition(() => {
        setClients((prev) => [...prev, data])
        setFormModal(null)
      })
      return
    }

    const payload = buildClientPayload(values, false, currentModal.client)
    const { data } = await api.patch<Client>(
      `/clients/${currentModal.client.id}`,
      payload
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
        width: "minmax(13rem, 1.6fr)",
        hideOnMobile: true,
        render: (client) => {
          const gridAddress = formatGridAddress(client.address)
          return (
            <EllipsisText title={gridAddress}>{gridAddress}</EllipsisText>
          )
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

      <ClientDetailsModal
        client={selectedClient}
        onClose={() => setSelectedClient(null)}
        onEdit={(client) => setFormModal({ mode: "edit", client })}
      />

      <ClientsModal
        isOpen={Boolean(formModal)}
        mode={formModal?.mode ?? "create"}
        initialData={
          formModal?.mode === "edit"
            ? (() => {
                const { address: _address, ...restClient } = formModal.client
                return restClient
              })()
            : null
        }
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