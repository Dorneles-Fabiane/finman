import { INestApplication } from '@nestjs/common'
import { Model } from 'mongoose'
import request from 'supertest'
import { App } from 'supertest/types.js'
import { UserDocument } from '../../src/users/models/user.model.js'
import { createTestUser, CreateTestUserOptions } from './create-test-user.helper.js'

export interface LoginTestUserOptions {
  app: INestApplication<App>
  userModel: Model<UserDocument>
  plainPassword?: string
  overrides?: CreateTestUserOptions['overrides']
}

export interface LoginTestUserResult {
  user: Awaited<ReturnType<typeof createTestUser>>['user']
  plainPassword: string
  accessToken: string
  refreshToken: string
}

export async function loginTestUser({
  app,
  userModel,
  plainPassword,
  overrides,
}: LoginTestUserOptions): Promise<LoginTestUserResult> {
  const { user, plainPassword: resolvedPassword } = await createTestUser({
    userModel,
    plainPassword,
    overrides,
  })

  const response = await request(app.getHttpServer())
    .post('/auth/login')
    .send({
      email: user.email,
      password: resolvedPassword,
    })

  return {
    user,
    plainPassword: resolvedPassword,
    accessToken: response.body.accessToken as string,
    refreshToken: response.body.refreshToken as string,
  }
}