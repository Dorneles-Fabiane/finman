import { useCallback, useEffect, useRef, useState } from "react"
import { useForm } from "react-hook-form"
import { getApiErrorMessage } from "../../../utils/error"
import { BaseModal } from "../../../components/Modals/BaseModal"
import type { AddressFields } from ".."
import {
  CancelButton,
  ConfirmButton,
  FieldError,
  FieldGroup,
  FieldRow,
  FormGrid,
  Label,
  LeadSwitchRow,
  PhoneInputRow,
  SectionBlock,
  SectionHeader,
  SectionTitle,
  Select,
  SwitchInput,
  TextArea,
  TextInput
} from "./styles"

import parsePhoneNumber , { AsYouType, isValidPhoneNumber } from "libphonenumber-js/min"

export type CreateClientsProps = {
  name: string
  phone?: string
  email?: string
  address?: AddressFields
  isLead?: boolean
  notes?: string
}

export type EditClientsProps = {
  name?: string
  phone?: string
  email?: string
  address?: AddressFields | null
  isLead?: boolean
  notes?: string
}

export type ClientFormValues = CreateClientsProps | EditClientsProps

export type ClientModalInitialData = {
  id: string
  name: string
  address?: AddressFields | null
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
  zipCode: string
  street: string
  country: "BR" | "UY"
  number: string
  complement: string
  neighborhood: string
  city: string
  state: string
  phone: string
  email: string
  isLead: boolean
  notes: string
}

interface ViaCepResponse {
  logradouro?: string
  bairro?: string
  localidade?: string
  uf?: string
  erro?: boolean
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const CEP_REGEX = /^\d{5}-\d{3}$/

const EMPTY_VALUES: FormInputs = {
  name: "",
  zipCode: "",
  street: "",
  number: "",
  complement: "",
  neighborhood: "",
  city: "",
  state: "",
  country: "BR",
  phone: "",
  email: "",
  isLead: true,
  notes: ""
}

const formatCep = (v: string) => {
  const d = digits(v, 8)
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d
}

const digits = (v = "", max = 11) => v.replace(/\D/g, "").slice(0, max)

const formatPhone = (value: string, country: "BR" | "UY") => {
  let digits = value.replace(/\D/g, "")

  if (!digits) return ""

  const formatter = new AsYouType(country)
  const formatted = formatter.input(digits)

  // libphonenumber-js does not apply the expected as-you-type formatting for Uruguayan numbers
  if (country === "UY" && digits.length === 8) {
    return formatter.getNumber()?.formatNational() ?? formatted
  }

  return formatted
}

function normalizeAddress(fields?: AddressFields | null): AddressFields | undefined {
  if (!fields) return undefined

  const raw: Record<keyof AddressFields, string> = {
    zipCode: digits(fields.zipCode ?? "", 8),
    street: fields.street?.trim() ?? "",
    number: fields.number?.trim() ?? "",
    complement: fields.complement?.trim() ?? "",
    neighborhood: fields.neighborhood?.trim() ?? "",
    city: fields.city?.trim() ?? "",
    state: fields.state?.trim().toUpperCase() ?? ""
  }

  const clean = Object.fromEntries(
    Object.entries(raw).filter(([, val]) => Boolean(val))
  ) as AddressFields

  return Object.keys(clean).length ? clean : undefined
}

async function fetchViaCep(cep: string, signal: AbortSignal): Promise<ViaCepResponse> {
  const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal })
  if (!res.ok) throw new Error("Falha ao consultar o CEP.")
  return res.json()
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
  const [cepError, setCepError] = useState<string | null>(null)
  const [isFetchingCep, setIsFetchingCep] = useState(false)

  const cepAbortRef = useRef<AbortController | null>(null)
  const lastFetchedCepRef = useRef("")

  useEffect(() => {
    return () => {
      cepAbortRef.current?.abort()
    }
  }, [])

  const stopCepFetch = useCallback(() => {
    cepAbortRef.current?.abort()
    cepAbortRef.current = null
    setIsFetchingCep(false)
  }, [])

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<FormInputs>({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: EMPTY_VALUES
  })

  useEffect(() => {
    stopCepFetch()
    lastFetchedCepRef.current = ""
    setSubmitError(null)
    setCepError(null)

    if (!isOpen) return

    const addr = initialData?.address ?? {}

    const parsedPhone = initialData?.phone
      ? parsePhoneNumber(`${initialData.phone}`)
      : undefined

    const phoneCountry = parsedPhone?.country === "UY" ? "UY" : "BR"

    reset(
      {
        name: initialData?.name ?? "",
        zipCode: formatCep(addr.zipCode ?? ""),
        street: addr.street ?? "",
        number: addr.number ?? "",
        complement: addr.complement ?? "",
        neighborhood: addr.neighborhood ?? "",
        city: addr.city ?? "",
        state: (addr.state ?? "").toUpperCase(),
        country: phoneCountry,
        phone: parsedPhone?.formatNational() ?? "",
        email: initialData?.email ?? "",
        isLead: initialData?.isLead ?? true,
        notes: initialData?.notes ?? ""
      },
      { keepIsValid: false }
    )
  }, [isOpen, initialData?.id, reset, stopCepFetch])

  const handleZipCodeChange = useCallback(
    (rawValue: string) => {
      const formatted = formatCep(rawValue)
      const d = digits(formatted, 8)

      setValue("zipCode", formatted, { shouldDirty: true, shouldValidate: true })
      setCepError(null)

      if (d.length < 8) {
        stopCepFetch()
        lastFetchedCepRef.current = ""
        return
      }

      if (!CEP_REGEX.test(formatted) || d === lastFetchedCepRef.current) return

      cepAbortRef.current?.abort()
      lastFetchedCepRef.current = d

      const controller = new AbortController()
      cepAbortRef.current = controller
      setIsFetchingCep(true)

      fetchViaCep(d, controller.signal)
        .then((data) => {
          if (controller.signal.aborted) return

          if (data.erro) {
            setCepError("CEP não encontrado.")
            return
          }

          const updates: Partial<Record<"street" | "neighborhood" | "city" | "state", string>> = {
            street: data.logradouro?.trim() || "",
            neighborhood: data.bairro?.trim() || "",
            city: data.localidade?.trim() || "",
            state: data.uf?.trim().toUpperCase() || ""
          }

          ;(Object.keys(updates) as Array<keyof typeof updates>).forEach((field) => {
            setValue(field, updates[field] ?? "", { shouldDirty: true, shouldValidate: true })
          })
        })
        .catch(() => {
          if (controller.signal.aborted) return
          lastFetchedCepRef.current = ""
          setCepError("Não foi possível consultar o CEP.")
        })
        .finally(() => {
          if (cepAbortRef.current === controller) {
            cepAbortRef.current = null
            setIsFetchingCep(false)
          }
        })
    },
    [stopCepFetch, setValue]
  )

  const watchedName = watch("name") ?? ""
  const watchedCountry = watch("country") ?? "BR"
  const busy = isLoading || isSubmitting
  const missingNameOnCreate = isCreate && !watchedName.trim()
  const isConfirmDisabled = busy || isFetchingCep || missingNameOnCreate

  const onValidSubmit = async (values: FormInputs) => {
    stopCepFetch()
    setSubmitError(null)

    const name = values.name.trim()
    const email = values.email.trim()
    const notes = values.notes.trim()

    const addr = initialData?.address ?? {}

    const currentAddress = normalizeAddress(values)
    const previousAddress = normalizeAddress({
      zipCode: digits(addr.zipCode ?? "", 8),
      street: addr.street,
      number: addr.number,
      complement: addr.complement,
      neighborhood: addr.neighborhood,
      city: addr.city,
      state: addr.state
    })

    const parsedPhone = values.phone.trim()
      ? parsePhoneNumber(values.phone, values.country)
      : undefined

    const phone = parsedPhone?.isValid()
      ? parsedPhone.number
      : undefined

    const initialPhone = initialData?.phone
      ? parsePhoneNumber(initialData.phone)?.number
      : undefined

    const addressChanged =
      Boolean(currentAddress) &&
      JSON.stringify(currentAddress) !== JSON.stringify(previousAddress)

    const payload: ClientFormValues = isCreate
      ? {
          name,
          ...(currentAddress ? { address: currentAddress } : {}),
          ...(phone ? { phone: phone } : {}),
          ...(email ? { email } : {}),
          isLead: values.isLead,
          ...(notes ? { notes } : {})
        }
      : {
          ...(name && name !== (initialData?.name ?? "") ? { name } : {}),
          ...(addressChanged ? { address: currentAddress } : {}),
          ...(phone !== initialPhone ? { phone: phone } : {}),
          ...(email !== (initialData?.email ?? "") ? { email } : {}),
          ...(values.isLead !== (initialData?.isLead ?? true) ? { isLead: values.isLead } : {}),
          ...(notes !== (initialData?.notes ?? "") ? { notes } : {})
        }

    try {
      await onConfirm(payload)
    } catch (err) {
      setSubmitError(getApiErrorMessage(err))
    }
  }

  const footer = (
    <>
      <CancelButton type="button" onClick={onClose} disabled={busy}>
        Cancelar
      </CancelButton>
      <ConfirmButton type="submit" form="client-form" disabled={isConfirmDisabled}>
        {busy ? "Salvando..." : isCreate ? "Criar" : "Salvar"}
      </ConfirmButton>
    </>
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
        onChange={() => {
          setSubmitError((prev) => (prev ? null : prev))
        }}
        noValidate
      >
        <FieldRow $columns="minmax(0, 1fr) 3rem auto">
          <FieldGroup>
            <Label htmlFor="client-name">Nome</Label>
            <TextInput
              id="client-name"
              type="text"
              placeholder="Nome completo ou razão social"
              disabled={busy}
              {...register("name", {
                validate: (v) => {
                  const trimmed = v.trim()
                  if (isCreate && !trimmed) return "Informe o nome."
                  if (trimmed && trimmed.length < 3) return "Nome deve ter no mínimo 3 caracteres."
                  return true
                }
              })}
            />
            {errors.name && <FieldError role="alert">{errors.name.message}</FieldError>}
          </FieldGroup>
          <FieldGroup>
              <Label htmlFor="client-is-lead">Lead</Label>
              <LeadSwitchRow htmlFor="client-is-lead">
                <SwitchInput id="client-is-lead" type="checkbox" disabled={busy} {...register("isLead")} />
              </LeadSwitchRow>
          </FieldGroup>
        </FieldRow>

        <FieldRow $columns="1fr 0.875fr">
          <FieldGroup>
            <Label htmlFor="client-email">E-mail</Label>
            <TextInput
              id="client-email"
              type="email"
              placeholder="cliente@empresa.com"
              disabled={busy}
              {...register("email", {
                validate: (v) =>
                  !v.trim() || EMAIL_REGEX.test(v.trim()) || "Informe um e-mail válido."
              })}
            />
            {errors.email && <FieldError role="alert">{errors.email.message}</FieldError>}
          </FieldGroup>

          <FieldGroup>
            <Label htmlFor="client-phone">Telefone</Label>

            <PhoneInputRow>
              <Select
                id="phone-country"
                aria-label="País do telefone"
                {...register("country")}
              >
                <option value="BR">🇧🇷 +55</option>
                <option value="UY">🇺🇾 +598</option>
              </Select>

              <TextInput
                id="client-phone"
                type="tel"
                inputMode="numeric"
                maxLength={15}
                placeholder={
                  watchedCountry === "BR"
                    ? "(55) 99999-9999"
                    : "99 123 456"
                }
                disabled={busy}
                {...register("phone", {
                  onChange: (e) =>
                    setValue("phone", formatPhone(e.target.value, watchedCountry), {
                      shouldDirty: true,
                      shouldValidate: true
                    }),
                  validate: (v) =>
                    !v.trim() || isValidPhoneNumber(v.trim(), watchedCountry) || "Informe um telefone válido."
                })}
              />
            </PhoneInputRow>

            {errors.phone && (
              <FieldError role="alert">{errors.phone.message}</FieldError>
            )}
          </FieldGroup>
        </FieldRow>

        <SectionBlock aria-label="Endereço">
          <SectionHeader>
            <SectionTitle>Endereço</SectionTitle>
          </SectionHeader>

          <FieldRow $columns="8.5rem minmax(0, 1fr)">
            <FieldGroup>
              <Label htmlFor="client-zipcode">CEP</Label>
              <TextInput
                id="client-zipcode"
                type="text"
                inputMode="numeric"
                maxLength={9}
                placeholder="97573-000"
                disabled={busy}
                {...register("zipCode", {
                  onChange: (e) => handleZipCodeChange(e.target.value),
                  validate: (v) =>
                    !v.trim() || CEP_REGEX.test(v.trim()) || "Informe um CEP válido."
                })}
              />
              {errors.zipCode && <FieldError role="alert">{errors.zipCode.message}</FieldError>}
              {!errors.zipCode && cepError && <FieldError role="alert">{cepError}</FieldError>}
            </FieldGroup>

            <FieldGroup>
              <Label htmlFor="client-street">Rua</Label>
              <TextInput
                id="client-street"
                type="text"
                placeholder="Rua / Estrada"
                disabled={busy}
                {...register("street")}
              />
              {errors.street && <FieldError role="alert">{errors.street.message}</FieldError>}
            </FieldGroup>
          </FieldRow>

          <FieldRow $columns="6.5rem minmax(0, 1fr) minmax(0, 1.15fr)">
            <FieldGroup>
              <Label htmlFor="client-number">Número</Label>
              <TextInput
                id="client-number"
                type="text"
                placeholder="1628"
                disabled={busy}
                {...register("number")}
              />
              {errors.number && <FieldError role="alert">{errors.number.message}</FieldError>}
            </FieldGroup>

            <FieldGroup>
              <Label htmlFor="client-complement">Complemento</Label>
              <TextInput
                id="client-complement"
                type="text"
                placeholder="Apto, casa, bloco..."
                disabled={busy}
                {...register("complement")}
              />
              {errors.complement && (
                <FieldError role="alert">{errors.complement.message}</FieldError>
              )}
            </FieldGroup>

            <FieldGroup>
              <Label htmlFor="client-neighborhood">Bairro</Label>
              <TextInput
                id="client-neighborhood"
                type="text"
                placeholder="Centro"
                disabled={busy}
                {...register("neighborhood")}
              />
              {errors.neighborhood && (
                <FieldError role="alert">{errors.neighborhood.message}</FieldError>
              )}
            </FieldGroup>
          </FieldRow>

          <FieldRow $columns="minmax(0, 1fr) 4.5rem">
            <FieldGroup>
              <Label htmlFor="client-city">Cidade</Label>
              <TextInput
                id="client-city"
                type="text"
                placeholder="Santana do Livramento"
                disabled={busy}
                {...register("city")}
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
                  validate: (v) => !v.trim() || v.trim().length === 2 || "2 letras."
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
            {...register("notes")}
          />
          {errors.notes && <FieldError role="alert">{errors.notes.message}</FieldError>}
        </FieldGroup>

        {submitError && <FieldError role="alert">{submitError}</FieldError>}
      </FormGrid>
    </BaseModal>
  )
}