import { MessageCircle, Pencil } from "lucide-react"
import { BaseModal } from "../../../components/Modals/BaseModal"
import type { AddressFields, Client } from "../index"
import {
  ClientTitleBlock,
  DetailCard,
  DetailsContent,
  DetailsRow,
  PrimaryButton,
  SecondaryButton,
  TypeBadge,
  WhatsAppRowLink
} from "./styles"

interface ClientDetailsModalProps {
  client: Client | null
  onClose: () => void
  onEdit: (client: Client) => void
}

function formatPhoneDisplay(value?: string | null): string {
  if (!value) return "-"
  const digits = value.replace(/\D/g, "").slice(0, 11)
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

function buildWhatsAppUrl(value?: string | null): string | null {
  if (!value) return null
  const digits = value.replace(/\D/g, "").slice(0, 11)
  if (digits.length < 10) return null

  const normalized = digits.startsWith("55") ? digits : `55${digits}`
  return `https://wa.me/${normalized}`
}

function formatZipCodeDisplay(zipCode?: string | null): string | undefined {
  if (!zipCode) return undefined
  const digits = zipCode.replace(/\D/g, "")
  if (digits.length === 8) {
    return `${digits.slice(0, 5)}-${digits.slice(5)}`
  }
  const trimmed = zipCode.trim()
  return trimmed || undefined
}

function formatAddressObjectText(address: AddressFields): string {
  const street = address.street?.trim()
  const number = address.number?.trim()
  const complement = address.complement?.trim()
  const neighborhood = address.neighborhood?.trim()
  const city = address.city?.trim()
  const state = address.state?.trim().toUpperCase()
  const zipCode = formatZipCodeDisplay(address.zipCode)

  const streetAndNumber = street
    ? number
      ? `${street}, ${number}`
      : street
    : number || ""

  const streetWithComplement = streetAndNumber
    ? complement
      ? `${streetAndNumber} (${complement})`
      : streetAndNumber
    : complement || ""

  const cityAndState =
    city && state ? `${city}/${state}` : city || state || ""

  const cityStateAndZip = cityAndState
    ? zipCode
      ? `${cityAndState} • CEP ${zipCode}`
      : cityAndState
    : zipCode
      ? `CEP ${zipCode}`
      : ""

  return (
    [streetWithComplement, neighborhood, cityStateAndZip]
      .filter(Boolean)
      .join(" • ") || "-"
  )
}

function getFullAddressText(client: Client): string {
  if (!client.address) return "-"
  return formatAddressObjectText(client.address)
}

export function ClientDetailsModal({
  client,
  onClose,
  onEdit
}: ClientDetailsModalProps) {
  const fullAddress = client ? getFullAddressText(client) : "-"
  const formattedPhone = client ? formatPhoneDisplay(client.phone) : "-"
  const whatsappUrl = client ? buildWhatsAppUrl(client.phone) : null

  const modalTitle = client ? (
    <ClientTitleBlock>
      <span>{client.name}</span>
      <TypeBadge $isLead={Boolean(client.isLead)}>
        {client.isLead ? "Lead" : "Cliente"}
      </TypeBadge>
    </ClientTitleBlock>
  ) : (
    "Detalhes do cliente"
  )

  return (
    <BaseModal
      isOpen={Boolean(client)}
      title={modalTitle as unknown as string}
      maxWidth="32rem"
      onClose={onClose}
      footer={
        client ? (
          <>
            <SecondaryButton type="button" onClick={onClose}>
              Fechar
            </SecondaryButton>
            <PrimaryButton
              type="button"
              onClick={() => {
                const target = client
                onClose()
                onEdit(target)
              }}
            >
              <Pencil />
              Editar
            </PrimaryButton>
          </>
        ) : undefined
      }
    >
      {client && (
        <DetailsContent>
          <DetailsRow>
            <DetailCard>
              <span>E-mail</span>
              <p>{client.email?.trim() || "-"}</p>
            </DetailCard>

            <DetailCard>
              <span>Telefone</span>
              {whatsappUrl ? (
                <WhatsAppRowLink
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Conversar com ${client.name} no WhatsApp`}
                  title="Abrir no WhatsApp"
                >
                  <span>{formattedPhone}</span>
                  <span className="whatsapp-icon" aria-hidden="true">
                    <MessageCircle />
                  </span>
                </WhatsAppRowLink>
              ) : (
                <p>{formattedPhone}</p>
              )}
            </DetailCard>
          </DetailsRow>

          <DetailCard>
            <span>Endereço</span>
            <p>{fullAddress}</p>
          </DetailCard>

          <DetailCard>
            <span>Observações</span>
            <p>{client.notes?.trim() || "-"}</p>
          </DetailCard>
        </DetailsContent>
      )}
    </BaseModal>
  )
}