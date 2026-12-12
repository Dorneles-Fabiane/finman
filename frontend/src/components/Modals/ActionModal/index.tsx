import { useTransition, type ReactNode } from "react"
import { AlertTriangle, Info } from "lucide-react"
import { BaseModal } from "../BaseModal"
import {
  CancelButton,
  ConfirmButton,
  HeaderIconBadge,
  PrimaryMessage,
  SubtitleMessage,
  type ActionModalVariant
} from "./styles"

export type { ActionModalVariant }

export type ActionModalProps = {
  isOpen: boolean
  title: string
  description: ReactNode
  subtitle?: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: ActionModalVariant
  isLoading?: boolean
  onConfirm: () => void | Promise<void>
  onClose: () => void
}

const VARIANT_ICONS: Record<ActionModalVariant, ReactNode> = {
  danger: <AlertTriangle size={20} />,
  primary: <Info size={20} />,
  info: <Info size={20} />
}

export function ActionModal({
  isOpen,
  title,
  description,
  subtitle,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  variant = "danger",
  isLoading = false,
  onConfirm,
  onClose
}: ActionModalProps) {
  const [isPending, startTransition] = useTransition()
  const busy = isLoading || isPending

  const handleConfirm = () => {
    startTransition(async () => {
      await onConfirm()
    })
  }

  return (
    <BaseModal
      isOpen={isOpen}
      title={title}
      maxWidth="26.5rem"
      blockClose={busy}
      onClose={onClose}
      leading={
        <HeaderIconBadge $variant={variant} aria-hidden="true">
          {VARIANT_ICONS[variant]}
        </HeaderIconBadge>
      }
      footer={
        <>
          <CancelButton type="button" disabled={busy} onClick={onClose}>
            {cancelLabel}
          </CancelButton>

          <ConfirmButton
            type="button"
            $variant={variant}
            disabled={busy}
            onClick={handleConfirm}
          >
            {busy ? "Processando..." : confirmLabel}
          </ConfirmButton>
        </>
      }
    >
      <PrimaryMessage>{description}</PrimaryMessage>
      {subtitle && <SubtitleMessage>{subtitle}</SubtitleMessage>}
    </BaseModal>
  )
}