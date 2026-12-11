import { useEffect, useId, useRef, type ReactNode } from "react"
import { X } from "lucide-react"
import {
  CloseButton,
  HeaderTitleGroup,
  ModalBody,
  ModalContainer,
  ModalFooter,
  ModalHeader,
  Overlay
} from "./styles"

export type BaseModalProps = {
  isOpen: boolean
  title: string
  leading?: ReactNode
  children: ReactNode
  footer?: ReactNode
  maxWidth?: string
  blockClose?: boolean
  onClose: () => void
}

export function BaseModal({
  isOpen,
  title,
  leading,
  children,
  footer,
  maxWidth = "26.5rem",
  blockClose = false,
  onClose
}: BaseModalProps) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDialogElement | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen && !dialog.open) {
      dialog.showModal()
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  return (
    <Overlay
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        if (!blockClose) onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !blockClose) {
          onClose()
        }
      }}
    >
      <ModalContainer $maxWidth={maxWidth}>
        <ModalHeader>
          <HeaderTitleGroup>
            {leading}
            <h2 id={titleId}>{title}</h2>
          </HeaderTitleGroup>

          <CloseButton
            type="button"
            disabled={blockClose}
            aria-label="Fechar modal"
            onClick={onClose}
          >
            <X size={18} />
          </CloseButton>
        </ModalHeader>

        <ModalBody>{children}</ModalBody>

        {footer && <ModalFooter>{footer}</ModalFooter>}
      </ModalContainer>
    </Overlay>
  )
}