import { Test, TestingModule } from "@nestjs/testing"
import { INestApplication } from "@nestjs/common"
import { App } from "supertest/types.js"
import request from "supertest"
import { getModelToken, MongooseModule } from "@nestjs/mongoose"
import { Model } from "mongoose"
import { ClientsModule } from "../src/clients/clients.module.js"
import { ClientDocument, ClientModel } from "../src/clients/models/client.model.js"
import { UserDocument, UserModel } from "../src/users/models/user.model.js"
import { UserRole } from "../src/users/entities/user.entity.js"
import { loginTestUser } from "./helpers/login-test-user.helper.js"

describe('Clients (e2e)', () => {
  let moduleRef: TestingModule
  let app: INestApplication<App>
  let clientModel: Model<ClientDocument>
  let userModel: Model<UserDocument>

  const uniqueSuffix = () => `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`

  const buildClientDto = (id: string, overrides: Record<string, unknown> = {}) => ({
    name: `client-${id}`,
    email: `client-${id}@test.com`,
    phone: '55999999999',
    isLead: true,
    notes: 'Observação de teste',
    address: {
      zipCode: '97573000',
      street: 'Rua dos Andradas',
      number: '123',
      complement: 'Apto 2',
      neighborhood: 'Centro',
      city: 'Santana do Livramento',
      state: 'RS',
    },
    ...overrides,
  })

  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret'

    moduleRef = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(process.env.MONGO_TEST_URI!),
        ClientsModule,
      ],
    }).compile()

    app = moduleRef.createNestApplication()
    await app.init()

    clientModel = moduleRef.get<Model<ClientDocument>>(getModelToken(ClientModel.name))
    userModel = moduleRef.get<Model<UserDocument>>(getModelToken(UserModel.name))
  })

  afterEach(async () => {
    await clientModel.deleteMany({})
    await userModel.deleteMany({})
  })

  afterAll(async () => {
    if (app) await app.close()
    if (moduleRef) await moduleRef.close()
  })

  describe('POST /clients', () => {
    it('should create a client when authenticated', async () => {
      const { user, accessToken } = await loginTestUser({ app, userModel })
      const uniqueId = uniqueSuffix()
      const clientDto = buildClientDto(uniqueId)

      const createdClient = await request(app.getHttpServer())
        .post('/clients')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(clientDto)

      expect(createdClient.statusCode).toBe(201)

      expect(createdClient.body).toMatchObject({
        id: expect.any(String),
        name: clientDto.name,
        email: clientDto.email,
        phone: clientDto.phone,
        isLead: clientDto.isLead,
        notes: clientDto.notes,
        companyId: user.companyId.toString(),
        address: clientDto.address,
        createdAt: expect.any(String),
      })

      const savedClient = await clientModel.findById(createdClient.body.id).lean()

      expect(savedClient).not.toBeNull()
      expect(savedClient).toMatchObject({
        name: clientDto.name,
        email: clientDto.email,
        phone: clientDto.phone,
        isLead: clientDto.isLead,
        notes: clientDto.notes,
        companyId: user.companyId.toString(),
        address: clientDto.address,
      })
      expect(savedClient?.createdAt).toBeDefined()
    })

    it('should return UnauthorizedException when no token is provided', async () => {
      const response = await request(app.getHttpServer())
        .post('/clients')
        .send(buildClientDto(uniqueSuffix()))

      expect(response.statusCode).toBe(401)
    })

    it('should throw BadRequestException when request payload is invalid', async () => {
      const { accessToken } = await loginTestUser({ app, userModel })

      const response = await request(app.getHttpServer())
        .post('/clients')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ wrongField: 'invalid' })

      expect(response.statusCode).toBe(400)
    })
  })

  describe('GET /clients', () => {
    it('should list clients from the authenticated user company', async () => {
      const { user: companyAUser, accessToken: tokenA } = await loginTestUser({ app, userModel })
      const { accessToken: tokenB } = await loginTestUser({
        app,
        userModel,
        overrides: {
          companyId: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
        },
      })

      const createdClientA = await request(app.getHttpServer())
        .post('/clients')
        .set('Authorization', `Bearer ${tokenA}`)
        .send(buildClientDto(uniqueSuffix()))

      await request(app.getHttpServer())
        .post('/clients')
        .set('Authorization', `Bearer ${tokenB}`)
        .send(buildClientDto(uniqueSuffix()))

      const response = await request(app.getHttpServer())
        .get('/clients')
        .set('Authorization', `Bearer ${tokenA}`)

      expect(response.statusCode).toBe(200)
      expect(Array.isArray(response.body)).toBe(true)
      expect(response.body.some((c: { id: string }) => c.id === createdClientA.body.id)).toBe(true)
      expect(response.body.every((c: { companyId: string }) => c.companyId === companyAUser.companyId.toString())).toBe(true)
    })

    it('should return UnauthorizedException when no token is provided', async () => {
      const response = await request(app.getHttpServer()).get('/clients')

      expect(response.statusCode).toBe(401)
    })
  })

  describe('GET /clients/:id', () => {
    it('should return client when it belongs to the authenticated user company', async () => {
      const { user, accessToken } = await loginTestUser({ app, userModel })
      const clientDto = buildClientDto(uniqueSuffix())

      const createdClient = await request(app.getHttpServer())
        .post('/clients')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(clientDto)

      const response = await request(app.getHttpServer())
        .get(`/clients/${createdClient.body.id}`)
        .set('Authorization', `Bearer ${accessToken}`)

      expect(response.statusCode).toBe(200)
      expect(response.body).toMatchObject({
        id: createdClient.body.id,
        name: clientDto.name,
        email: clientDto.email,
        companyId: user.companyId.toString(),
        address: clientDto.address,
      })
    })

    it('should return NotFoundException when getting a client from another company', async () => {
      const { accessToken: tokenA } = await loginTestUser({ app, userModel })
      const { accessToken: tokenB } = await loginTestUser({
        app,
        userModel,
        overrides: {
          companyId: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
        },
      })

      const createdClientInB = await request(app.getHttpServer())
        .post('/clients')
        .set('Authorization', `Bearer ${tokenB}`)
        .send(buildClientDto(uniqueSuffix()))

      const response = await request(app.getHttpServer())
        .get(`/clients/${createdClientInB.body.id}`)
        .set('Authorization', `Bearer ${tokenA}`)

      expect(response.statusCode).toBe(404)
    })

    it('should return NotFoundException when getting a non-existent client', async () => {
      const { accessToken } = await loginTestUser({ app, userModel })

      const response = await request(app.getHttpServer())
        .get('/clients/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${accessToken}`)

      expect(response.statusCode).toBe(404)
    })
  })

  describe('PATCH /clients/:id', () => {
    it('should update a client in the same company', async () => {
      const { accessToken } = await loginTestUser({ app, userModel })
      const uniqueId = uniqueSuffix()

      const createdClient = await request(app.getHttpServer())
        .post('/clients')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(buildClientDto(uniqueId))

      const updatedName = `updated-${uniqueId}`

      const response = await request(app.getHttpServer())
        .patch(`/clients/${createdClient.body.id}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: updatedName,
          address: { city: 'Bagé' },
        })

      expect(response.statusCode).toBe(200)
      expect(response.body).toMatchObject({
        id: createdClient.body.id,
        name: updatedName,
        address: {
          city: 'Bagé',
          state: 'RS',
        },
      })
    })

    it('should return NotFoundException when editing a client from another company', async () => {
      const { accessToken: tokenA } = await loginTestUser({ app, userModel })
      const { accessToken: tokenB } = await loginTestUser({
        app,
        userModel,
        overrides: {
          companyId: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
        },
      })

      const createdClientInB = await request(app.getHttpServer())
        .post('/clients')
        .set('Authorization', `Bearer ${tokenB}`)
        .send(buildClientDto(uniqueSuffix()))

      const response = await request(app.getHttpServer())
        .patch(`/clients/${createdClientInB.body.id}`)
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ name: 'Novo Nome' })

      expect(response.statusCode).toBe(404)
    })

    it('should return NotFoundException when editing a non-existent client', async () => {
      const { accessToken } = await loginTestUser({ app, userModel })

      const response = await request(app.getHttpServer())
        .patch('/clients/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ name: 'Novo Nome' })

      expect(response.statusCode).toBe(404)
    })
  })

  describe('DELETE /clients/:id', () => {
    it('should delete a client in the company and return 204', async () => {
      const { accessToken } = await loginTestUser({ app, userModel })

      const createdClient = await request(app.getHttpServer())
        .post('/clients')
        .set('Authorization', `Bearer ${accessToken}`)
        .send(buildClientDto(uniqueSuffix()))

      const response = await request(app.getHttpServer())
        .delete(`/clients/${createdClient.body.id}`)
        .set('Authorization', `Bearer ${accessToken}`)

      expect(response.statusCode).toBe(204)

      const deletedInDb = await clientModel.findById(createdClient.body.id).lean()
      expect(deletedInDb).toBeNull()
    })

    it('should return ForbiddenException when authenticated user is not an admin', async () => {
      const { accessToken: adminToken } = await loginTestUser({ app, userModel })
      const { accessToken: storeToken } = await loginTestUser({
        app,
        userModel,
        overrides: { role: UserRole.STORE },
      })

      const createdClient = await request(app.getHttpServer())
        .post('/clients')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(buildClientDto(uniqueSuffix()))

      const response = await request(app.getHttpServer())
        .delete(`/clients/${createdClient.body.id}`)
        .set('Authorization', `Bearer ${storeToken}`)

      expect(response.statusCode).toBe(403)
    })

    it('should return NotFoundException when deleting a client from another company', async () => {
      const { accessToken: tokenA } = await loginTestUser({ app, userModel })
      const { accessToken: tokenB } = await loginTestUser({
        app,
        userModel,
        overrides: {
          companyId: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
        },
      })

      const createdClientInB = await request(app.getHttpServer())
        .post('/clients')
        .set('Authorization', `Bearer ${tokenB}`)
        .send(buildClientDto(uniqueSuffix()))

      const response = await request(app.getHttpServer())
        .delete(`/clients/${createdClientInB.body.id}`)
        .set('Authorization', `Bearer ${tokenA}`)

      expect(response.statusCode).toBe(404)
    })

    it('should return NotFoundException when deleting a non-existent client', async () => {
      const { accessToken } = await loginTestUser({ app, userModel })

      const response = await request(app.getHttpServer())
        .delete('/clients/507f1f77bcf86cd799439011')
        .set('Authorization', `Bearer ${accessToken}`)

      expect(response.statusCode).toBe(404)
    })
  })
})