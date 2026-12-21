import { MessageCircle, Pencil } from "lucide-react"
import { parsePhoneNumber } from "libphonenumber-js/min"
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

  const normalized = value.startsWith("+")
    ? value
    : `+${value.replace(/\D/g, "")}`

  const phone = parsePhoneNumber(normalized)

  return phone?.formatNational() ?? value
}

function buildWhatsAppUrl(value?: string | null): string | null {
  if (!value) return null

  const digits = value.replace(/\D/g, "")

  return digits ? `https://wa.me/${digits}` : null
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