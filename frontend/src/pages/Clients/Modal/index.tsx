import { useEffect, useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { getApiErrorMessage } from "../../../utils/error"
import { BaseModal } from "../../../components/Modals/BaseModal"
import {
  CancelButton,
  ConfirmButton,
  FieldError,
  FieldGroup,
  FieldRow,
  FormGrid,
  Label,
  LeadSwitchRow,
  SectionBlock,
  SectionHeader,
  SectionTitle,
  SwitchInput,
  TextArea,
  TextInput
} from "./styles"

export type AddressFields = {
  street?: string
  number?: string
  neighborhood?: string
  city?: string
  state?: string
}

export type CreateClientsProps = AddressFields & {
  name: string
  phone?: string
  email?: string
  isLead?: boolean
  notes?: string
}

export type EditClientsProps = Partial<AddressFields> & {
  name?: string
  phone?: string
  email?: string
  isLead?: boolean
  notes?: string
}

export type ClientFormValues = CreateClientsProps | EditClientsProps

export type ClientModalInitialData = {
  id: string
  name: string
  street?: string
  number?: string
  neighborhood?: string
  city?: string
  state?: string
  phone?: string
  email?: string
  isLead?: boolean
  notes?: string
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
  street: string
  number: string
  neighborhood: string
  city: string
  state: string
  phone: string
  email: string
  isLead: boolean
  notes: string
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_REGEX = /^\(\d{2}\)\s\d{4,5}-\d{4}$/

function onlyDigits(rawValue: string): string {
  return rawValue.replace(/\D/g, "").slice(0, 11)
}

function formatPhone(rawValue: string): string {
  const digits = onlyDigits(rawValue)
  if (!digits) return ""
  if (digits.length <= 2) return `(${digits}`

  const ddd = digits.slice(0, 2)
  const rest = digits.slice(2)

  if (rest.length <= 4) return `(${ddd}) ${rest}`
  if (rest.length <= 8) return `(${ddd}) ${rest.slice(0, 4)}-${rest.slice(4)}`
  return `(${ddd}) ${rest.slice(0, 5)}-${rest.slice(5)}`
}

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
  const initialStreet = initialData?.street ?? ""
  const initialNumber = initialData?.number ?? ""
  const initialNeighborhood = initialData?.neighborhood ?? ""
  const initialCity = initialData?.city ?? ""
  const initialState = initialData?.state ?? ""
  const initialPhoneDigits = onlyDigits(initialData?.phone ?? "")
  const initialPhone = formatPhone(initialPhoneDigits)
  const initialEmail = initialData?.email ?? ""
  const initialIsLead = initialData?.isLead ?? true
  const initialNotes = initialData?.notes ?? ""

  const {
    register,
    handleSubmit,
    reset,
    trigger,
    watch,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<FormInputs>({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      name: initialName,
      street: initialStreet,
      number: initialNumber,
      neighborhood: initialNeighborhood,
      city: initialCity,
      state: initialState,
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
        street: initialStreet,
        number: initialNumber,
        neighborhood: initialNeighborhood,
        city: initialCity,
        state: initialState,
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
    initialStreet,
    initialNumber,
    initialNeighborhood,
    initialCity,
    initialState,
    initialPhone,
    initialEmail,
    initialIsLead,
    initialNotes,
    reset
  ])

  const watchedName = watch("name") ?? ""
  const watchedEmail = watch("email") ?? ""
  const watchedPhone = watch("phone") ?? ""
  const watchedState = watch("state") ?? ""

  const trimmedName = watchedName.trim()
  const trimmedEmail = watchedEmail.trim()
  const trimmedPhone = watchedPhone.trim()
  const trimmedState = watchedState.trim()

  const isNameValid = isCreate
    ? trimmedName.length >= 3
    : trimmedName.length === 0 || trimmedName.length >= 3

  const isEmailValid =
    trimmedEmail.length === 0 || EMAIL_REGEX.test(trimmedEmail)

  const isPhoneValid =
    trimmedPhone.length === 0 || PHONE_REGEX.test(trimmedPhone)

  const isStateValid =
    trimmedState.length === 0 || trimmedState.length === 2

  const busy = isLoading || isSubmitting
  const isConfirmDisabled =
    busy || !(isNameValid && isEmailValid && isPhoneValid && isStateValid)

  const onValidSubmit = async (values: FormInputs) => {
    setSubmitError(null)

    const name = values.name.trim()
    const street = values.street.trim()
    const number = values.number.trim()
    const neighborhood = values.neighborhood.trim()
    const city = values.city.trim()
    const state = values.state.trim().toUpperCase()
    const phoneDigits = onlyDigits(values.phone)
    const email = values.email.trim()
    const isLead = values.isLead
    const notes = values.notes.trim()

    const payload: ClientFormValues = isCreate
      ? {
          name,
          ...(street ? { street } : {}),
          ...(number ? { number } : {}),
          ...(neighborhood ? { neighborhood } : {}),
          ...(city ? { city } : {}),
          ...(state ? { state } : {}),
          ...(phoneDigits ? { phone: phoneDigits } : {}),
          ...(email ? { email } : {}),
          isLead,
          ...(notes ? { notes } : {})
        }
      : {
          ...(name && name !== initialName ? { name } : {}),
          ...(street !== initialStreet ? { street } : {}),
          ...(number !== initialNumber ? { number } : {}),
          ...(neighborhood !== initialNeighborhood ? { neighborhood } : {}),
          ...(city !== initialCity ? { city } : {}),
          ...(state !== initialState ? { state } : {}),
          ...(phoneDigits !== initialPhoneDigits ? { phone: phoneDigits } : {}),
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
          form="client-form"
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
      maxWidth="32rem"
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

        <FieldRow $columns="minmax(0, 1fr) 9rem auto">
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
                  if (trimmed && !EMAIL_REGEX.test(trimmed)) {
                    return "Informe um e-mail válido."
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
              inputMode="numeric"
              maxLength={15}
              placeholder="(55) 99999-9999"
              disabled={busy}
              {...register("phone", {
                onChange: (e) => {
                  if (submitError) setSubmitError(null)
                  const formatted = formatPhone(e.target.value)
                  setValue("phone", formatted, {
                    shouldDirty: true,
                    shouldValidate: true
                  })
                },
                validate: (v) => {
                  const trimmed = v.trim()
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
            <Label htmlFor="client-is-lead">Lead</Label>
            <LeadSwitchRow htmlFor="client-is-lead">
              <SwitchInput
                id="client-is-lead"
                type="checkbox"
                disabled={busy}
                {...register("isLead", {
                  onChange: () => {
                    if (submitError) setSubmitError(null)
                  }
                })}
              />
            </LeadSwitchRow>
          </FieldGroup>
        </FieldRow>

        <SectionBlock aria-label="Endereço">
          <SectionHeader>
            <SectionTitle>Endereço</SectionTitle>
          </SectionHeader>

          <FieldRow $columns="minmax(0, 2.8fr) minmax(0, 0.85fr)">
            <FieldGroup>
              <Label htmlFor="client-street">Rua</Label>
              <TextInput
                id="client-street"
                type="text"
                placeholder="Rua / Estrada"
                disabled={busy}
                {...register("street", {
                  onChange: () => {
                    if (submitError) setSubmitError(null)
                    if (errors.street) void trigger("street")
                  }
                })}
              />
              {errors.street && <FieldError role="alert">{errors.street.message}</FieldError>}
            </FieldGroup>

            <FieldGroup>
              <Label htmlFor="client-number">Número</Label>
              <TextInput
                id="client-number"
                type="text"
                placeholder="1628"
                disabled={busy}
                {...register("number", {
                  onChange: () => {
                    if (submitError) setSubmitError(null)
                    if (errors.number) void trigger("number")
                  }
                })}
              />
              {errors.number && <FieldError role="alert">{errors.number.message}</FieldError>}
            </FieldGroup>
          </FieldRow>

          <FieldRow $columns="minmax(0, 1.1fr) minmax(0, 1.45fr) 4.25rem">
            <FieldGroup>
              <Label htmlFor="client-neighborhood">Bairro</Label>
              <TextInput
                id="client-neighborhood"
                type="text"
                placeholder="Centro"
                disabled={busy}
                {...register("neighborhood", {
                  onChange: () => {
                    if (submitError) setSubmitError(null)
                    if (errors.neighborhood) void trigger("neighborhood")
                  }
                })}
              />
              {errors.neighborhood && (
                <FieldError role="alert">{errors.neighborhood.message}</FieldError>
              )}
            </FieldGroup>

            <FieldGroup>
              <Label htmlFor="client-city">Cidade</Label>
              <TextInput
                id="client-city"
                type="text"
                placeholder="Santana do Livramento"
                disabled={busy}
                {...register("city", {
                  onChange: () => {
                    if (submitError) setSubmitError(null)
                    if (errors.city) void trigger("city")
                  }
                })}
              />
              {errors.city && <FieldError role="alert">{errors.city.message}</FieldError>}
            </FieldGroup>

            <FieldGroup>
              <Label htmlFor="client-state">UF</Label>
              <TextInput
                id="client-state"
                type="text"
                maxLength={2}
                placeholder="RS"
                $uppercase
                $center
                disabled={busy}
                {...register("state", {
                  onChange: () => {
                    if (submitError) setSubmitError(null)
                    if (errors.state) void trigger("state")
                  },
                  validate: (v) => {
                    const trimmed = v.trim()
                    if (trimmed && trimmed.length !== 2) {
                      return "2 letras."
                    }
                    return true
                  }
                })}
              />
              {errors.state && <FieldError role="alert">{errors.state.message}</FieldError>}
            </FieldGroup>
          </FieldRow>
        </SectionBlock>

        <FieldGroup>
          <Label htmlFor="client-notes">Observações</Label>
          <TextArea
            id="client-notes"
            rows={2}
            placeholder="Anotações sobre atendimento, preferências ou referências..."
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

        {submitError && <FieldError role="alert">{submitError}</FieldError>}
      </FormGrid>
    </BaseModal>
  )
}