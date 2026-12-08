import { Model } from 'mongoose'
import * as bcryptjs from 'bcryptjs'
import { UserRole } from '../../src/users/entities/user.entity.js';

export interface CreateTestUserOptions<TUser = Record<string, unknown>> {
  userModel: Model<any>;
  plainPassword?: string;
  overrides?: Partial<TUser>;
}

export async function createTestUser<TUser = Record<string, unknown>>({
  userModel,
  plainPassword = 'Password123!',
  overrides = {},
}: CreateTestUserOptions<TUser>) {
  const passwordHash = await bcryptjs.hash(plainPassword, 10);

  const createdUser = await userModel.create({
    name: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    email: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@test.com`,
    passwordHash,
    role: UserRole.ADMIN,
    companyId: 'company-test-id',
    ...overrides,
  });

  return {
    user: createdUser,
    plainPassword,
  };
}