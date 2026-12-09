import { Model } from 'mongoose'
import * as bcryptjs from 'bcryptjs'
import { UserRole } from '../../src/users/entities/user.entity.js'
import { UserDocument } from '../../src/users/models/user.model.js'

export interface CreateTestUserOptions<TUser = UserDocument> {
  userModel: Model<any>
  plainPassword?: string
  overrides?: Partial<TUser>
}

export async function createTestUser<TUser = UserDocument>({
  userModel,
  plainPassword = 'Password123!',
  overrides = {}
}: CreateTestUserOptions<TUser>) {
  const passwordHash = await bcryptjs.hash(plainPassword, 10)

  const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`

  const createdUser = await userModel.create({
    name: `user-${uniqueId}`,
    email: `user-${uniqueId}@test.com`,
    passwordHash,
    role: UserRole.ADMIN,
    companyId: 'company-test-id',
    ...overrides
  })

  return {
    user: createdUser,
    plainPassword
  }
}