import { z } from "zod"

const emptyToUndefined = (val: unknown) => {
  if (typeof val === "string" && val.trim() === "") {
    return undefined
  }
  return val
}

const onlyDigits = (value: string) => value.replace(/\D/g, "")

export const phoneSchema = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .trim()
    .transform(onlyDigits)
    .refine((digits) => digits.length >= 10 && digits.length <= 15, {
      message: "Telefone deve conter entre 10 e 15 dígitos"
    })
    .optional()
)

export const zipCodeSchema = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .trim()
    .transform(onlyDigits)
    .refine((digits) => digits.length === 8, {
      message: "CEP deve conter 8 dígitos"
    })
    .optional()
)

const ufSchema = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .trim()
    .transform((val) => val.toUpperCase())
    .refine((val) => val.length === 2, {
      message: "UF deve ter 2 letras"
    })
    .optional()
)

export const addressSchema = z.object({
  zipCode: zipCodeSchema,
  street: z.string().trim().optional(),
  number: z.string().trim().optional(),
  complement: z.string().trim().optional(),
  neighborhood: z.string().trim().optional(),
  city: z.string().trim().optional(),
  state: ufSchema
})

export type AddressDto = z.infer<typeof addressSchema>

export const createClientSchema = z.object({
  name: z.string().trim().min(3, "Nome deve ter no mínimo 3 caracteres"),
  address: addressSchema.optional(),
  phone: phoneSchema,
  email: z.preprocess(emptyToUndefined, z.email("E-mail inválido").optional()),
  isLead: z.boolean().default(true),
  notes: z.string().trim().optional()
})

export type CreateClientDto = z.infer<typeof createClientSchema>