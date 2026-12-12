import { useEffect, useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { BaseModal } from "../../../components/Modals/BaseModal"
import {
  EDITABLE_ROLE_OPTIONS,
  getUserRoleLabel,
  type AllowedUserRole,
  type UserRole
} from "../../../types/roles"
import {
  CancelButton,
  ConfirmButton,
  FieldError,
  FieldGroup,
  FormGrid,
  Label,
  Select,
  TextInput
} from "./styles"
import { getApiErrorMessage } from "../../../utils/error"

export type CreateUserProps = {
  name: string
  email: string
  password: string
  role: AllowedUserRole
}

export type EditUserProps = {
  name?: string
  email?: string
  password?: string
  role?: AllowedUserRole
}

export type UserFormValues = CreateUserProps | EditUserProps

export type UserModalInitialData = {
  id: string
  name: string
  email: string
  role: UserRole
}

export type UserModalProps = {
  isOpen: boolean
  mode: "create" | "edit"
  initialData?: UserModalInitialData | null
  isLoading?: boolean
  onConfirm: (values: UserFormValues) => void | Promise<void>
  onClose: () => void
}

type FormInputs = {
  name: string
  email: string
  password: string
  role: UserRole
}

const MIN_PASSWORD_LENGTH = 6
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function UserModal({
  isOpen,
  mode,
  initialData = null,
  isLoading = false,
  onConfirm,
  onClose
}: UserModalProps) {
  const isCreate = mode === "create"
  const isAdminTarget = !isCreate && initialData?.role === "ADMIN"
  const [submitError, setSubmitError] = useState<string | null>(null)

  const initialId = initialData?.id ?? null
  const initialName = initialData?.name ?? ""
  const initialEmail = initialData?.email ?? ""
  const initialRole = initialData?.role ?? "STORE"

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
      email: initialEmail,
      password: "",
      role: initialRole
    }
  })

  useEffect(() => {
    if (!isOpen) return

    setSubmitError(null)
    reset(
      {
        name: initialName,
        email: initialEmail,
        password: "",
        role: initialRole
      },
      { keepIsValid: false }
    )
  }, [isOpen, initialId, initialName, initialEmail, initialRole, reset])

  const busy = isLoading || isSubmitting
  const isConfirmDisabled = busy || (isCreate && !isValid)

  const roleOptions: { value: UserRole; label: string }[] = useMemo(
    () =>
      isAdminTarget
        ? [{ value: "ADMIN", label: getUserRoleLabel("ADMIN") }, ...EDITABLE_ROLE_OPTIONS]
        : EDITABLE_ROLE_OPTIONS,
    [isAdminTarget]
  )

  const onValidSubmit = async (values: FormInputs) => {
    setSubmitError(null)

    const name = values.name.trim()
    const email = values.email.trim()
    const password = values.password

    const payload: UserFormValues = isCreate
      ? {
          name,
          email,
          password,
          role: values.role as AllowedUserRole
        }
      : {
          ...(name && name !== initialName ? { name } : {}),
          ...(email && email !== initialEmail ? { email } : {}),
          ...(password ? { password } : {}),
          ...(!isAdminTarget &&
          values.role !== "ADMIN" &&
          values.role !== initialRole
            ? { role: values.role as AllowedUserRole }
            : {})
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

  const passwordRegister = register("password", {
    validate: (v) => {
      if (isCreate && !v) return "Informe a senha."
      if ((isCreate || v.length > 0) && v.length < MIN_PASSWORD_LENGTH) {
        return `A senha deve ter no mínimo ${MIN_PASSWORD_LENGTH} caracteres.`
      }
      return true
    }
  })

  return (
    <BaseModal
      isOpen={isOpen}
      title={isCreate ? "Novo usuário" : "Editar usuário"}
      footer={footer}
      maxWidth="30rem"
      blockClose={busy}
      onClose={onClose}
    >
      <FormGrid
        id="user-form"
        onSubmit={handleSubmit(onValidSubmit)}
        noValidate
      >
        <FieldGroup>
          <Label htmlFor="user-name">Nome</Label>
          <TextInput
            id="user-name"
            type="text"
            placeholder="Nome completo"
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
          <Label htmlFor="user-email">E-mail</Label>
          <TextInput
            id="user-email"
            type="email"
            placeholder="usuario@empresa.com"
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
          <Label htmlFor="user-password">
            {isCreate ? "Senha" : "Nova senha (opcional)"}
          </Label>
          <TextInput
            id="user-password"
            type="password"
            placeholder="******"
            disabled={busy}
            {...passwordRegister}
            onChange={(e) => {
              if (submitError) setSubmitError(null)
              void passwordRegister.onChange(e)
              if (errors.password) {
                void trigger("password")
              }
            }}
          />
          {errors.password && (
            <FieldError role="alert">{errors.password.message}</FieldError>
          )}
        </FieldGroup>

        <FieldGroup>
          <Label htmlFor="user-role">Perfil</Label>
          <Select
            id="user-role"
            disabled={busy || isAdminTarget}
            {...register("role", {
              onChange: () => {
                if (submitError) setSubmitError(null)
              }
            })}
          >
            {roleOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FieldGroup>

        {submitError && <FieldError role="alert">{submitError}</FieldError>}
      </FormGrid>
    </BaseModal>
  )
}