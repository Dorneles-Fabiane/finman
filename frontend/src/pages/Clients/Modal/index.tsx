import { useEffect, useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { getApiErrorMessage } from "../../../utils/error"
import { BaseModal } from "../../../components/Modals/BaseModal"
import { CancelButton, ConfirmButton, FieldError, FieldGroup, FormGrid, Label, TextInput } from "./styles"

export type CreateClientsProps = {
  name: string
  address: string
  phone: string
  email: string
  isLead: boolean
  notes: string
}

export type EditClientsProps = {
  name?: string
  address?: string
  phone?: string
  email?: string
  isLead?: boolean
  notes?: string
}

export type ClientFormValues = CreateClientsProps | EditClientsProps

export type ClientModalInitialData = {
  id: string
  name: string
  address: string
  phone: string
  email: string
  isLead: boolean
  notes: string
}

export type ClientModalProps = {
  isOpen: boolean
  mode: "create" | "edit"
  initialData?: ClientModalInitialData | null
  isLoading?: boolean
  onConfirm: (value: ClientFormValues) => void | Promise<void>
  onClose: () => void
}

type FormInputs = {
  name: string
  address: string
  phone: string
  email: string
  isLead: boolean
  notes: string
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_REGEX = /^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/

export function ClientsModal({
  isOpen,
  mode,
  initialData = null,
  isLoading = false,
  onConfirm,
  onClose
}: ClientModalProps) {
  const isCreate = mode === "create"
  const [submitError, setSubmitError] = useState<string | null>(null)

  const initialId = initialData?.id ?? null
  const initialName = initialData?.name ?? ""
  const initialAddress = initialData?.address ?? ""
  const initialPhone = initialData?.phone ?? ""
  const initialEmail = initialData?.email ?? ""
  const initialIsLead = initialData?.isLead ?? false
  const initialNotes = initialData?.notes ?? ""

  const {
    register,
    handleSubmit,
    reset,
    trigger,
    formState: { errors, isSubmitting, isValid }
  } = useForm<FormInputs>({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      name: initialName,
      address: initialAddress,
      phone: initialPhone,
      email: initialEmail,
      isLead: initialIsLead,
      notes: initialNotes
    }
  })

  useEffect(() => {
    if (!isOpen) return

    setSubmitError(null)
    reset(
      {
        name: initialName,
        address: initialAddress,
        phone: initialPhone,
        email: initialEmail,
        isLead: initialIsLead,
        notes: initialNotes
      },
      { keepIsValid: false }
    )
  }, [
    isOpen,
    initialId,
    initialName,
    initialAddress,
    initialPhone,
    initialEmail,
    initialIsLead,
    initialNotes,
    reset
  ])

  const busy = isLoading || isSubmitting
  const isConfirmDisabled = busy || (isCreate && !isValid)

  const onValidSubmit = async (values: FormInputs) => {
    setSubmitError(null)

    const name = values.name.trim()
    const address = values.address.trim()
    const phone = values.phone.trim()
    const email = values.email.trim()
    const isLead = values.isLead
    const notes = values.notes.trim()

    const payload: ClientFormValues = isCreate
      ? {
          name,
          address,
          phone,
          email,
          isLead,
          notes
        }
      : {
          ...(name && name !== initialName ? { name } : {}),
          ...(address !== initialAddress ? { address } : {}),
          ...(phone !== initialPhone ? { phone } : {}),
          ...(email !== initialEmail ? { email } : {}),
          ...(isLead !== initialIsLead ? { isLead } : {}),
          ...(notes !== initialNotes ? { notes } : {})
        }

    try {
      await onConfirm(payload)
    } catch (err) {
      setSubmitError(getApiErrorMessage(err))
    }
  }

  const footer = useMemo(
    () => (
      <>
        <CancelButton type="button" onClick={onClose} disabled={busy}>
          Cancelar
        </CancelButton>
        <ConfirmButton
          type="submit"
          form="user-form"
          disabled={isConfirmDisabled}
        >
          {busy ? "Salvando..." : isCreate ? "Criar" : "Salvar"}
        </ConfirmButton>
      </>
    ),
    [busy, isConfirmDisabled, isCreate, onClose]
  )

  return (
    <BaseModal
      isOpen={isOpen}
      title={isCreate ? "Novo cliente" : "Editar cliente"}
      footer={footer}
      maxWidth="30rem"
      blockClose={busy}
      onClose={onClose}
    >
      <FormGrid
        id="client-form"
        onSubmit={handleSubmit(onValidSubmit)}
        noValidate
      >
        <FieldGroup>
          <Label htmlFor="client-name">Nome</Label>
          <TextInput
            id="client-name"
            type="text"
            placeholder="Nome completo ou razão social"
            disabled={busy}
            {...register("name", {
              onChange: () => {
                if (submitError) setSubmitError(null)
                if (errors.name) void trigger("name")
              },
              validate: (v) => {
                const trimmed = v.trim()
                if (isCreate && !trimmed) return "Informe o nome."
                if (trimmed && trimmed.length < 3) {
                  return "Nome deve ter no mínimo 3 caracteres."
                }
                return true
              }
            })}
          />
          {errors.name && <FieldError role="alert">{errors.name.message}</FieldError>}
        </FieldGroup>

        <FieldGroup>
          <Label htmlFor="client-email">E-mail</Label>
          <TextInput
            id="client-email"
            type="email"
            placeholder="cliente@empresa.com"
            disabled={busy}
            {...register("email", {
              onChange: () => {
                if (submitError) setSubmitError(null)
                if (errors.email) void trigger("email")
              },
              validate: (v) => {
                const trimmed = v.trim()
                if (isCreate && !trimmed) return "Informe o e-mail."
                if (trimmed && !EMAIL_REGEX.test(trimmed)) {
                  return "Informe um e-mail válido (ex.: nome@dominio.com)."
                }
                return true
              }
            })}
          />
          {errors.email && <FieldError role="alert">{errors.email.message}</FieldError>}
        </FieldGroup>

        <FieldGroup>
          <Label htmlFor="client-phone">Telefone</Label>
          <TextInput
            id="client-phone"
            type="tel"
            placeholder="(55) 99999-9999"
            disabled={busy}
            {...register("phone", {
              onChange: () => {
                if (submitError) setSubmitError(null)
                if (errors.phone) void trigger("phone")
              },
              validate: (v) => {
                const trimmed = v.trim()
                if (isCreate && !trimmed) return "Informe o telefone."
                if (trimmed && !PHONE_REGEX.test(trimmed)) {
                  return "Informe um telefone válido."
                }
                return true
              }
            })}
          />
          {errors.phone && <FieldError role="alert">{errors.phone.message}</FieldError>}
        </FieldGroup>

        <FieldGroup>
          <Label htmlFor="client-address">Endereço</Label>
          <TextInput
            id="client-address"
            type="text"
            placeholder="Rua, número, bairro, cidade"
            disabled={busy}
            {...register("address", {
              onChange: () => {
                if (submitError) setSubmitError(null)
                if (errors.address) void trigger("address")
              },
              validate: (v) => {
                const trimmed = v.trim()
                if (isCreate && !trimmed) return "Informe o endereço."
                return true
              }
            })}
          />
          {errors.address && (
            <FieldError role="alert">{errors.address.message}</FieldError>
          )}
        </FieldGroup>

        <FieldGroup>
          <Label htmlFor="client-notes">Observações</Label>
          <TextInput
            id="client-notes"
            type="text"
            placeholder="Observações sobre o cliente"
            disabled={busy}
            {...register("notes", {
              onChange: () => {
                if (submitError) setSubmitError(null)
                if (errors.notes) void trigger("notes")
              }
            })}
          />
          {errors.notes && <FieldError role="alert">{errors.notes.message}</FieldError>}
        </FieldGroup>

        <FieldGroup>
          <Label htmlFor="client-is-lead">
            <input
              id="client-is-lead"
              type="checkbox"
              disabled={busy}
              {...register("isLead", {
                onChange: () => {
                  if (submitError) setSubmitError(null)
                }
              })}
            />{" "}
            É lead
          </Label>
          {errors.isLead && <FieldError role="alert">{errors.isLead.message}</FieldError>}
        </FieldGroup>

        {submitError && <FieldError role="alert">{submitError}</FieldError>}
      </FormGrid>
    </BaseModal>
  )
}