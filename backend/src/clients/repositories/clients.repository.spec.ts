import { Test, TestingModule } from "@nestjs/testing"
import { getModelToken, MongooseModule } from "@nestjs/mongoose"
import { Model } from "mongoose"
import { faker } from "@faker-js/faker"
import { IClientRepository } from "./clients.repository.interface.js"
import { ClientModel, ClientSchema } from "../../clients/models/client.model.js"
import { ClientsRepository } from "./clients.repository.js"
import { Client } from "../entities/client.entity.js"

describe('ClientsRepository', () => {
  let moduleRef: TestingModule
  let clientsRepository: IClientRepository
  let clientModel: Model<ClientModel>

  type CreateClientInput = Parameters<IClientRepository['create']>[0]

  const buildClientInput = (
    overrides: Omit<Partial<CreateClientInput>, 'address'> & {
      address?: Partial<NonNullable<CreateClientInput['address']>>
    } = {},
  ): CreateClientInput => {
    const { address, companyId, ...rest } = overrides

    return {
      name: faker.person.fullName(),
      email: faker.internet.email(),
      phone: faker.phone.number(),
      companyId: companyId ?? faker.string.uuid(),
      isLead: true,
      ...rest,
      address: {
        zipCode: faker.location.zipCode('#####-###'),
        street: faker.location.street(),
        number: faker.location.buildingNumber(),
        complement: faker.location.secondaryAddress(),
        neighborhood: faker.location.county(),
        city: faker.location.city(),
        state: faker.location.state({ abbreviated: true }),
        ...address,
      },
    }
  }

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(process.env.MONGO_TEST_URI!),
        MongooseModule.forFeature([
          { name: ClientModel.name, schema: ClientSchema },
        ]),
      ],
      providers: [ClientsRepository],
    }).compile()

    clientsRepository = moduleRef.get<ClientsRepository>(ClientsRepository)
    clientModel = moduleRef.get<Model<ClientModel>>(getModelToken(ClientModel.name))

    await clientModel.syncIndexes()
  })

  afterEach(async () => {
    await clientModel.deleteMany({})
  })

  afterAll(async () => {
    await moduleRef.close()
  })

  describe('create', () => {
    it('creates a client with structured address and returns domain entity', async () => {
      const input = buildClientInput({
        name: 'Maria Oliveira',
        address: {
          city: 'Santana do Livramento',
          state: 'RS',
        },
      })

      const created = await clientsRepository.create(input)

      expect(created).toBeInstanceOf(Client)

      expect(created.id).toBeDefined()
      expect(created.name).toBe(input.name)
      expect(created.companyId).toBe(input.companyId)
      expect(created.isLead).toBe(true)

      expect(created.address).toMatchObject({
        zipCode: input.address?.zipCode,
        street: input.address?.street,
        number: input.address?.number,
        complement: input.address?.complement,
        neighborhood: input.address?.neighborhood,
        city: 'Santana do Livramento',
        state: 'RS'
      })
    })
  })

  describe('findById', () => {
    it('returns client when found', async () => {
      const created = await clientsRepository.create(buildClientInput())

      const found = await clientsRepository.findById(created.id)

      expect(found).toBeInstanceOf(Client)
      expect(found?.id).toBe(created.id)
      expect(found?.name).toBe(created.name)
    })

    it('normalizes null fields from database to undefined on domain entity', async () => {
      const doc = await clientModel.create({
        name: 'Cliente Sem Detalhes',
        companyId: faker.string.uuid(),
        phone: null,
        email: null,
        notes: null,
        address: {
          zipCode: null,
          street: null,
          number: null,
          complement: null,
          neighborhood: null,
          city: null,
          state: null,
        },
      })

      const found = await clientsRepository.findById(doc._id.toString())

      expect(found).toBeInstanceOf(Client)
      expect(found?.phone).toBeUndefined()
      expect(found?.email).toBeUndefined()
      expect(found?.notes).toBeUndefined()
      expect(found?.address).toMatchObject({
        zipCode: undefined,
        street: undefined,
        number: undefined,
        complement: undefined,
        neighborhood: undefined,
        city: undefined,
        state: undefined,
      })
    })

    it('returns null when client is not found', async () => {
      const nonExistentId = '507f1f77bcf86cd799439011'

      const found = await clientsRepository.findById(nonExistentId)

      expect(found).toBeNull()
    })
  })

  describe('findAllByCompany', () => {
    it('returns only clients belonging to the given company', async () => {
      const companyA = faker.string.uuid()
      const companyB = faker.string.uuid()

      await clientsRepository.create(buildClientInput({ companyId: companyA }))
      await clientsRepository.create(buildClientInput({ companyId: companyA }))
      await clientsRepository.create(buildClientInput({ companyId: companyB }))

      const result = await clientsRepository.findAllByCompany(companyA)

      expect(result).toHaveLength(2)
      expect(result.every((client) => client.companyId === companyA)).toBe(true)
    })
  })

  describe('edit', () => {
    it('updates client fields and nested address using dot notation', async () => {
      const created = await clientsRepository.create(
        buildClientInput({
          name: 'Nome Antigo',
          address: { city: 'Bagé', state: 'RS' },
        }),
      )

      const updated = await clientsRepository.edit(created.id, {
        name: 'Nome Atualizado',
        address: { city: 'Santana do Livramento' },
      })

      expect(updated).toBeInstanceOf(Client)
      expect(updated?.name).toBe('Nome Atualizado')
      expect(updated?.address?.city).toBe('Santana do Livramento')
      expect(updated?.address?.state).toBe('RS')
    })

    it('returns null when editing a non-existent client', async () => {
      const updated = await clientsRepository.edit('507f1f77bcf86cd799439011', {
        name: 'Qualquer',
      })

      expect(updated).toBeNull()
    })
  })

  describe('delete', () => {
    it('deletes an existing client and returns true', async () => {
      const created = await clientsRepository.create(buildClientInput())

      const deleted = await clientsRepository.delete(created.id)
      const afterDelete = await clientsRepository.findById(created.id)

      expect(deleted).toBe(true)
      expect(afterDelete).toBeNull()
    })

    it('returns false when client does not exist', async () => {
      const deleted = await clientsRepository.delete('507f1f77bcf86cd799439011')

      expect(deleted).toBe(false)
    })
  })
})