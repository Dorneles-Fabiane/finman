import z from "zod";

const PHONE_REGEX = /^(?=(?:.*\d){8,15}$)\+?[\d\s().-]+$/

export const createClientSchema = z.object({
  name: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres'),
  address: z.string().optional(),
  phone: z.string().regex(PHONE_REGEX, 'Telefone inválido').optional(),
  email: z.email('E-mail inválido').optional(),
  isLead: z.boolean().default(true),
  notes: z.string().optional()
})

export type CreateClientDto = z.infer<typeof createClientSchema>