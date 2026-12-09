import { Test, TestingModule } from '@nestjs/testing'
import { INestApplication } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import request from 'supertest'
import { App } from 'supertest/types.js'
import { getModelToken, MongooseModule } from '@nestjs/mongoose'
import { Model } from 'mongoose'
import {
  RefreshTokenDocument,
  RefreshTokenModel,
} from '../src/auth/models/refresh-token.model.js'
import { AuthModule } from '../src/auth/auth.module.js'
import { UserDocument, UserModel } from '../src/users/models/user.model.js'
import { createTestUser } from './helpers/create-test-user.helper.js'
import { AuthRepository } from '../src/auth/repositories/auth.repository.js'

describe('Auth (e2e)', () => {
  let moduleRef: TestingModule
  let app: INestApplication<App>
  let refreshTokenModel: Model<RefreshTokenDocument>
  let userModel: Model<UserDocument>
  let authRepository: AuthRepository


  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret'

    moduleRef = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(process.env.MONGO_TEST_URI!),
        AuthModule
      ]
    }).compile()

    app = moduleRef.createNestApplication()
    await app.init()

    refreshTokenModel = moduleRef.get<Model<RefreshTokenDocument>>(
      getModelToken(RefreshTokenModel.name)
    )
    userModel = moduleRef.get<Model<UserDocument>>(getModelToken(UserModel.name))
    authRepository = moduleRef.get(AuthRepository)

    await refreshTokenModel.syncIndexes()
  })

  afterEach(async () => {
    await refreshTokenModel.deleteMany({})
    await userModel.deleteMany({})
  })

  afterAll(async () => {
    if(app) await app.close()
    if (moduleRef) await moduleRef.close()
  })

  describe('POST /auth/login', () => {
    it('should login with valid credentials', async () => {
      const { user, plainPassword } = await createTestUser({ userModel })

      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: user.email,
          password: plainPassword
        })

      expect(res.status).toBe(201)

      expect(res.body.accessToken).toBeDefined()
      expect(res.body.refreshToken).toBeDefined()
      expect(res.body.user).toMatchObject({
        id: user.id,
        email: user.email,
        role: user.role
      })

      const savedToken = await authRepository.findByToken(res.body.refreshToken)

      expect(savedToken).toBeTruthy()
      expect(savedToken?.refreshToken).toBe(res.body.refreshToken)
      expect(String(savedToken?.userId)).toBe(String(user._id))
    })

    it('should return unauthorized when email does not exist', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'wrong_email@test.com',
          password: 'wrongTestPassword'
        })

      expect(res.status).toBe(401)
      expect(res.body.message).toBe('Email ou senha inválidos')
    })

    it('should return unauthorized when password is wrong', async () => {
      const { user } = await createTestUser({ userModel })

      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: user.email,
          password: 'wrongTestPassword'
        })

      expect(res.status).toBe(401)
      expect(res.body.message).toBe('Email ou senha inválidos')
    })

    it('should return bad request for bad format request', async () => {
      const { user } = await createTestUser({ userModel })

      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          name: user.email,
          password: 'wrongTestPassword'
        })

      expect(res.status).toBe(400)
      expect(res.body.message).toBe('Validation failed')
    })
  })

  describe('POST /auth/logout', () => {
    it('should delete refresh token on logout', async () => {
      const { user, plainPassword } = await createTestUser({ userModel })

      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: user.email,
          password: plainPassword
        })

      const res = await request(app.getHttpServer())
        .post('/auth/logout')
        .send({refreshToken: loginResponse.body.refreshToken})

      const tokenAfterLogout = await authRepository.findByToken(loginResponse.body.refreshToken)

      expect(res.statusCode).toBe(201)
      expect(tokenAfterLogout).toBeNull()
    })

    it('should not throw if refresh token not found', async () => {
      const fakeRefreshToken = 'mock.refresh.token'

      const res = await request(app.getHttpServer())
        .post('/auth/logout')
        .send({refreshToken: fakeRefreshToken})

      expect(res.statusCode).toBe(201)
    })
  })

  describe('POST /auth/refreshtoken', () => {
    it('should rotate refresh token and return a new pair', async () => {
      const { user, plainPassword } = await createTestUser({ userModel })

      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: user.email,
          password: plainPassword
        })

      const tokenBeforeRefresh = await authRepository.findByToken(
        loginResponse.body.refreshToken
      )

      const refreshTokenResponse = await request(app.getHttpServer())
        .post('/auth/refreshtoken')
        .send({
          refreshToken: loginResponse.body.refreshToken
        })

      const oldTokenAfterRefresh = await authRepository.findByToken(
        loginResponse.body.refreshToken
      )
      const newTokenAfterRefresh = await authRepository.findByToken(
        refreshTokenResponse.body.refreshToken
      )

      expect(refreshTokenResponse.statusCode).toBe(201)
      expect(typeof refreshTokenResponse.body.accessToken).toBe('string')
      expect(typeof refreshTokenResponse.body.refreshToken).toBe('string')
      expect(refreshTokenResponse.body.refreshToken).not.toBe(
        loginResponse.body.refreshToken
      )

      expect(oldTokenAfterRefresh).toBeNull()
      expect(newTokenAfterRefresh).toBeTruthy()
      expect(String(newTokenAfterRefresh?._id)).not.toBe(
        String(tokenBeforeRefresh?._id)
      )
      expect(String(newTokenAfterRefresh?.userId)).toBe(String(user._id))
    })

    it('should return unauthorized when refresh token is not found in database', async () => {
      const { user, plainPassword } = await createTestUser({ userModel })

      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: user.email,
          password: plainPassword
        })

      await authRepository.deleteByRefreshToken(loginResponse.body.refreshToken)

      const res = await request(app.getHttpServer())
        .post('/auth/refreshtoken')
        .send({
          refreshToken: loginResponse.body.refreshToken
        })

      expect(res.status).toBe(401)
      expect(res.body.message).toBe('O token fornecido não é válido!')
    })

    it('should return unauthorized when user is not found', async () => {
      const { user, plainPassword } = await createTestUser({ userModel })

      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: user.email,
          password: plainPassword
        })

      await userModel.deleteMany({ _id: user._id })

      const res = await request(app.getHttpServer())
        .post('/auth/refreshtoken')
        .send({
          refreshToken: loginResponse.body.refreshToken
        })

      expect(res.status).toBe(401)
      expect(res.body.message).toBe('Usuário não encontrado ou inválido!')
      expect(
        await authRepository.findByToken(loginResponse.body.refreshToken)
      ).toBeNull()
    })

    it('should return unauthorized when refresh token is invalid or malformed', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/refreshtoken')
        .send({
          refreshToken: 'invalid-or-malformed-token'
        })

      expect(res.status).toBe(401)
    })

    it('should return unauthorized when refresh token is expired', async () => {
      const { user } = await createTestUser({ userModel })
      const jwtService = moduleRef.get(JwtService)

      const expiredRefreshToken = await jwtService.signAsync(
        { sub: user.id, email: user.email, role: user.role, jti: 'expired-test-id' },
        {
          secret: process.env.JWT_REFRESH_SECRET,
          expiresIn: -1
        }
      )

      const res = await request(app.getHttpServer())
        .post('/auth/refreshtoken')
        .send({
          refreshToken: expiredRefreshToken
        })

      expect(res.status).toBe(401)
    })
  })
})