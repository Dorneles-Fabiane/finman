import * as z from 'zod'
import { User, UserRole } from '../entities/user.entity.js'
import { createUserSchema } from './create-user.schema.js'

export const ALLOWED_EDIT_ROLES = [
  UserRole.STORE,
  UserRole.TECHNICIAN,
  UserRole.BILLING
] as const

export const editUserSchema = createUserSchema.partial().extend({
  role: z
    .enum(ALLOWED_EDIT_ROLES, {
      error: 'Cargo inválido ou não permitido para edição'
    })
    .optional()
})

export type EditUserDto = z.infer<typeof editUserSchema>

export type UpdateUserRepositoryData = Partial<
  Omit<User, 'id' | 'createdAt' | 'passwordHash'>
> & {
  passwordHash?: string
}