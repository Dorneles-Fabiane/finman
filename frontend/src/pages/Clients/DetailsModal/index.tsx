import { MessageCircle, Pencil } from "lucide-react"
import { BaseModal } from "../../../components/Modals/BaseModal"
import type { Client } from "../index"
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

function getFullAddressText(client: Client): string {
  if (!client.address) return "-"
  if (typeof client.address === "string") {
    return client.address.trim() || "-"
  }

  const streetAndNumber = [client.address.street, client.address.number]
    .filter(Boolean)
    .join(", ")
  const cityAndState = [client.address.city, client.address.state]
    .filter(Boolean)
    .join("/")

  return (
    [streetAndNumber, client.address.neighborhood, cityAndState]
      .filter(Boolean)
      .join(" • ") || "-"
  )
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