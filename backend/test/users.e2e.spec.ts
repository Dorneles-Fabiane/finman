import { Test, TestingModule } from "@nestjs/testing"
import { INestApplication } from "@nestjs/common"
import { App } from "supertest/types.js"
import request from "supertest"
import { getModelToken, MongooseModule } from "@nestjs/mongoose"
import { UsersModule } from "../src/users/users.module.js"
import { UserDocument, UserModel } from "../src/users/models/user.model.js"
import { Model } from "mongoose"
import { UserRole } from "../src/users/entities/user.entity.js"
import { loginTestUser } from "./helpers/login-test-user.helper.js"

describe('Users (e2e)', () => {
  let moduleRef: TestingModule
  let app: INestApplication<App>
  let userModel: Model<UserDocument>

  const uniqueSuffix = () => `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`

  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret'

    moduleRef = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(process.env.MONGO_TEST_URI!),
        UsersModule
      ]
    }).compile()

    app = moduleRef.createNestApplication()
    await app.init()

    userModel = moduleRef.get<Model<UserDocument>>(getModelToken(UserModel.name))
  })

  afterEach(async () => {
    await userModel.deleteMany({})
  })

  afterAll(async () => {
    if (app) await app.close()
    if (moduleRef) await moduleRef.close()
  })

  describe('POST /users', () => {
    it('should create a team member when authenticated as admin', async () => {
      const { accessToken } = await loginTestUser({ app, userModel })

      const uniqueId = uniqueSuffix()

      const userDto = {
        name: `user-${uniqueId}`,
        email: `user-${uniqueId}@test.com`,
        password: 'test-password',
        role: UserRole.STORE,
        active: true
      }

      const createdTeamMember = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(userDto)

      expect(createdTeamMember.statusCode).toBe(201)

      expect(createdTeamMember.body).not.toHaveProperty('password')
      expect(createdTeamMember.body).not.toHaveProperty('passwordHash')

      expect(createdTeamMember.body).toMatchObject({
        id: expect.any(String),
        name: userDto.name,
        email: userDto.email,
        role: userDto.role,
        active: userDto.active,
        companyId: expect.any(String),
        createdAt: expect.any(String),
      })

      const savedUser = await userModel.findById(createdTeamMember.body.id).lean()

      expect(savedUser).not.toBeNull()
      expect(savedUser).not.toHaveProperty('password')

      expect(savedUser).toMatchObject({
        name: userDto.name,
        email: userDto.email,
        role: userDto.role,
        active: userDto.active,
      })

      expect(savedUser?.companyId).toBeDefined()
      expect(savedUser?.createdAt).toBeDefined()
    })

    it('should return UnauthorizedException when no token is provided', async () => {
      const response = await request(app.getHttpServer())
        .post('/users')
        .send({
          email: 'email@mail.com',
          password: 'fake-password'
        })

      expect(response.statusCode).toBe(401)
    })

    it('should return ForbiddenException when authenticated user is not an admin', async () => {
      const { accessToken } = await loginTestUser({
        app,
        userModel,
        overrides: {
          role: UserRole.STORE,
        }
      })

      const uniqueId = uniqueSuffix()

      const userDto = {
        name: `user-${uniqueId}`,
        email: `user-${uniqueId}@test.com`,
        password: 'test-password',
        role: UserRole.STORE,
        active: true
      }

      const createdTeamMember = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(userDto)

      expect(createdTeamMember.statusCode).toBe(403)
    })

    it('should return ForbiddenException when trying to create a user with a role not allowed', async () => {
      const { accessToken } = await loginTestUser({ app, userModel })

      const uniqueId = uniqueSuffix()

      const userDto = {
        name: `user-${uniqueId}`,
        email: `user-${uniqueId}@test.com`,
        password: 'test-password',
        role: UserRole.ADMIN,
        active: true
      }

      const createdTeamMember = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(userDto)

      expect(createdTeamMember.statusCode).toBe(403)
    })

    it('should return ConflictException when email is already registered', async () => {
      const { user, accessToken } = await loginTestUser({ app, userModel })

      const uniqueId = uniqueSuffix()

      const userDto = {
        name: `user-${uniqueId}`,
        email: user.email,
        password: 'test-password',
        role: UserRole.STORE,
        active: true
      }

      const createdTeamMember = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(userDto)

      expect(createdTeamMember.statusCode).toBe(409)
    })

    it('should throw BadRequestException when request payload is invalid', async () => {
      const { user, accessToken } = await loginTestUser({ app, userModel })

      const uniqueId = uniqueSuffix()

      const userDto = {
        name: `user-${uniqueId}`,
        wrongField: user.email,
        password: 'test-password',
        role: UserRole.ADMIN,
      }

      const createdTeamMember = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(userDto)

      expect(createdTeamMember.statusCode).toBe(400)
    })
  })

  describe('GET /users/me', () => {
    it('should return authenticated user data', async () => {
      const { user, accessToken } = await loginTestUser({ app, userModel })

      const response = await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', `Bearer ${accessToken}`)

      expect(response.statusCode).toBe(200)

      expect(response.body).not.toHaveProperty('passwordHash')

      expect(response.body).toMatchObject({
        id: expect.any(String),
        name: user.name,
        email: user.email,
        role: user.role,
        companyId: user.companyId,
        active: user.active,
        createdAt: expect.any(String)
      })
    })

    it('should return UnauthorizedException when no token is provided', async () => {
      const response = await request(app.getHttpServer())
        .get('/users/me')

      expect(response.statusCode).toBe(401)
    })
  })

  describe('GET /users', () => {
    it('should list users from the authenticated user company without exposing passwordHash', async () => {
      const { user: adminUser, accessToken } = await loginTestUser({ app, userModel })

      const uniqueId = uniqueSuffix()

      const createdTeamMember = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: `member-${uniqueId}`,
          email: `member-${uniqueId}@test.com`,
          password: 'test-password',
          role: UserRole.STORE,
          active: true
        })

      const response = await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${accessToken}`)

      expect(response.statusCode).toBe(200)
      expect(Array.isArray(response.body)).toBe(true)
      expect(response.body.some((u: { id: string }) => u.id === createdTeamMember.body.id)).toBe(true)
      expect(response.body.every((u: { companyId: string }) => u.companyId === adminUser.companyId)).toBe(true)
      expect(response.body.every((u: Record<string, unknown>) => !('passwordHash' in u) && !('password' in u))).toBe(true)
    })

    it('should return ForbiddenException when authenticated user is not an admin', async () => {
      const { accessToken } = await loginTestUser({
        app,
        userModel,
        overrides: { role: UserRole.STORE }
      })

      const response = await request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${accessToken}`)

      expect(response.statusCode).toBe(403)
    })
  })

  describe('PATCH /users/:id', () => {
    it('should update a team member in the same company', async () => {
      const { accessToken } = await loginTestUser({ app, userModel })

      const uniqueId = uniqueSuffix()

      const createdTeamMember = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: `member-${uniqueId}`,
          email: `member-${uniqueId}@test.com`,
          password: 'test-password',
          role: UserRole.STORE,
          active: true
        })

      const updatedName = `updated-${uniqueId}`

      const response = await request(app.getHttpServer())
        .patch(`/users/${createdTeamMember.body.id}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ name: updatedName })

      expect(response.statusCode).toBe(200)
      expect(response.body).toMatchObject({
        id: createdTeamMember.body.id,
        name: updatedName,
      })
      expect(response.body).not.toHaveProperty('passwordHash')
    })

    it('should return NotFoundException when editing a user from another company', async () => {
      const { accessToken } = await loginTestUser({ app, userModel })
      const { user: otherCompanyUser } = await loginTestUser({
        app,
        userModel,
        overrides: {
          companyId: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
        }
      })

      const response = await request(app.getHttpServer())
        .patch(`/users/${otherCompanyUser._id.toString()}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ name: 'Novo Nome' })

      expect(response.statusCode).toBe(404)
    })

    it('should return NotFoundException when editing a non-existent user', async () => {
      const { accessToken } = await loginTestUser({ app, userModel })

      const response = await request(app.getHttpServer())
        .patch('/users/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ name: 'Novo Nome' })

      expect(response.statusCode).toBe(404)
    })

    it('should return ForbiddenException when authenticated user is not an admin', async () => {
      const { user, accessToken } = await loginTestUser({
        app,
        userModel,
        overrides: { role: UserRole.STORE }
      })

      const response = await request(app.getHttpServer())
        .patch(`/users/${user._id.toString()}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ name: 'Novo Nome' })

      expect(response.statusCode).toBe(403)
    })
  })

  describe('DELETE /users/:id', () => {
    it('should delete another user in the company and return 204', async () => {
      const { accessToken } = await loginTestUser({ app, userModel })

      const uniqueId = uniqueSuffix()

      const createdTeamMember = await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: `member-${uniqueId}`,
          email: `member-${uniqueId}@test.com`,
          password: 'test-password',
          role: UserRole.STORE,
          active: true
        })

      const response = await request(app.getHttpServer())
        .delete(`/users/${createdTeamMember.body.id}`)
        .set('Authorization', `Bearer ${accessToken}`)

      expect(response.statusCode).toBe(204)

      const deletedInDb = await userModel.findById(createdTeamMember.body.id).lean()
      expect(deletedInDb).toBeNull()
    })

    it('should return BadRequestException when trying to delete the authenticated user itself', async () => {
      const { user, accessToken } = await loginTestUser({ app, userModel })

      const response = await request(app.getHttpServer())
        .delete(`/users/${user._id.toString()}`)
        .set('Authorization', `Bearer ${accessToken}`)

      expect(response.statusCode).toBe(400)
    })

    it('should return ForbiddenException when authenticated user is not an admin', async () => {
      const { user, accessToken } = await loginTestUser({
        app,
        userModel,
        overrides: { role: UserRole.STORE }
      })

      const response = await request(app.getHttpServer())
        .delete(`/users/${user._id.toString()}`)
        .set('Authorization', `Bearer ${accessToken}`)

      expect(response.statusCode).toBe(403)
    })
  })
})