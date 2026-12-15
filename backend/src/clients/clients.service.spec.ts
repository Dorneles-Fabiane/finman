import { jest } from '@jest/globals'
import { faker } from '@faker-js/faker'
import { Test, TestingModule } from '@nestjs/testing'
import { ForbiddenException, NotFoundException } from '@nestjs/common'
import { ClientsService } from './clients.service.js'
import { CLIENT_REPOSITORY, type IClientRepository } from './repositories/clients.repository.interface.js'
import { USER_REPOSITORY, type IUserRepository } from '../users/repositories/users.repository.interface.js'
import { CreateClientDto } from './schemas/create-client.schema.js'
import { Client } from './entities/client.entity.js'
import { User, UserRole } from '../users/entities/user.entity.js'

describe('ClientsService', () => {
  let moduleRef: TestingModule
  let clientsService: ClientsService

  const companyId = faker.string.alphanumeric(24)
  const currentUserId = faker.database.mongodbObjectId()

  const mockUser = {
    id: currentUserId,
    name: faker.person.fullName(),
    email: faker.internet.email(),
    role: UserRole.STORE,
    companyId,
  } as unknown as User

  const buildClient = (overrides: Partial<Client> = {}): Client =>
    new Client({
      id: faker.database.mongodbObjectId(),
      name: faker.person.fullName(),
      email: faker.internet.email(),
      phone: faker.phone.number(),
      isLead: true,
      companyId,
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
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides,
    })

  const buildCreateClientDto = (overrides: Partial<CreateClientDto> = {}): CreateClientDto => ({
    name: faker.person.fullName(),
    email: faker.internet.email(),
    phone: faker.phone.number(),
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

  const clientRepositoryMock = {
    create: jest.fn<IClientRepository['create']>(),
    findById: jest.fn<IClientRepository['findById']>(),
    findAllByCompany: jest.fn<IClientRepository['findAllByCompany']>(),
    edit: jest.fn<IClientRepository['edit']>(),
    delete: jest.fn<IClientRepository['delete']>(),
  }

  const usersRepositoryMock = {
    findById: jest.fn<IUserRepository['findById']>(),
  }

  beforeEach(async () => {
    jest.clearAllMocks()

    moduleRef = await Test.createTestingModule({
      providers: [
        ClientsService,
        {
          provide: CLIENT_REPOSITORY,
          useValue: clientRepositoryMock,
        },
        {
          provide: USER_REPOSITORY,
          useValue: usersRepositoryMock,
        },
      ],
    }).compile()

    clientsService = moduleRef.get(ClientsService)
  })

  afterAll(async () => {
    await moduleRef.close()
  })

  describe('create', () => {
    it('should create a client linked to the authenticated user company', async () => {
      const dto = buildCreateClientDto()
      const expectedClient = buildClient({ ...dto, companyId })

      usersRepositoryMock.findById.mockResolvedValueOnce(mockUser)
      clientRepositoryMock.create.mockResolvedValueOnce(expectedClient)

      const result = await clientsService.create(dto, currentUserId)

      expect(usersRepositoryMock.findById).toHaveBeenCalledWith(currentUserId)
      expect(clientRepositoryMock.create).toHaveBeenCalledWith({
        ...dto,
        companyId,
      })
      expect(result).toEqual(expectedClient)
    })

    it('should throw ForbiddenException if user has no companyId', async () => {
      usersRepositoryMock.findById.mockResolvedValueOnce({
      ...mockUser,
      companyId: undefined
    } as unknown as User)

      await expect(
        clientsService.create(buildCreateClientDto(), currentUserId),
      ).rejects.toThrow(new ForbiddenException('Usuário não vinculado a uma empresa'))

      expect(clientRepositoryMock.create).not.toHaveBeenCalled()
    })
  })

  describe('findById', () => {
    it('should return client when it belongs to the user company', async () => {
      const client = buildClient({ companyId })

      usersRepositoryMock.findById.mockResolvedValueOnce(mockUser)
      clientRepositoryMock.findById.mockResolvedValueOnce(client)

      const result = await clientsService.findById(client.id, currentUserId)

      expect(result).toEqual(client)
    })

    it('should throw NotFoundException if client does not exist', async () => {
      usersRepositoryMock.findById.mockResolvedValueOnce(mockUser)
      clientRepositoryMock.findById.mockResolvedValueOnce(null)

      await expect(
        clientsService.findById(faker.database.mongodbObjectId(), currentUserId),
      ).rejects.toThrow(new NotFoundException('Cliente não encontrado'))
    })

    it('should throw NotFoundException if client belongs to another company', async () => {
      const otherCompanyClient = buildClient({ companyId: faker.string.alphanumeric(24) })

      usersRepositoryMock.findById.mockResolvedValueOnce(mockUser)
      clientRepositoryMock.findById.mockResolvedValueOnce(otherCompanyClient)

      await expect(
        clientsService.findById(otherCompanyClient.id, currentUserId),
      ).rejects.toThrow(new NotFoundException('Cliente não encontrado'))
    })
  })

  describe('findAll', () => {
    it('should return all clients for the authenticated user company', async () => {
      const clients = [buildClient({ companyId }), buildClient({ companyId })]

      usersRepositoryMock.findById.mockResolvedValueOnce(mockUser)
      clientRepositoryMock.findAllByCompany.mockResolvedValueOnce(clients)

      const result = await clientsService.findAll(currentUserId)

      expect(clientRepositoryMock.findAllByCompany).toHaveBeenCalledWith(companyId)
      expect(result).toEqual(clients)
    })
  })

  describe('edit', () => {
    it('should update client fields and nested address when valid', async () => {
      const existingClient = buildClient({
        companyId,
        name: 'Nome Antigo',
        address: { city: 'Bagé', state: 'RS' },
      })
      const patchData = {
        name: 'Nome Atualizado',
        address: { city: 'Santana do Livramento' },
      }
      const updatedClient = buildClient({
        ...existingClient,
        name: 'Nome Atualizado',
        address: { city: 'Santana do Livramento', state: 'RS' },
      })

      usersRepositoryMock.findById.mockResolvedValueOnce(mockUser)
      clientRepositoryMock.findById.mockResolvedValueOnce(existingClient)
      clientRepositoryMock.edit.mockResolvedValueOnce(updatedClient)

      const result = await clientsService.edit(existingClient.id, patchData, currentUserId)

      expect(clientRepositoryMock.edit).toHaveBeenCalledWith(existingClient.id, patchData)
      expect(result).toEqual(updatedClient)
    })

    it('should throw NotFoundException if client does not exist', async () => {
      usersRepositoryMock.findById.mockResolvedValueOnce(mockUser)
      clientRepositoryMock.findById.mockResolvedValueOnce(null)

      await expect(
        clientsService.edit(faker.database.mongodbObjectId(), { name: 'Teste' }, currentUserId),
      ).rejects.toThrow(new NotFoundException('Cliente não encontrado'))

      expect(clientRepositoryMock.edit).not.toHaveBeenCalled()
    })

    it('should throw NotFoundException if client belongs to another company', async () => {
      const otherCompanyClient = buildClient({ companyId: faker.string.alphanumeric(24) })

      usersRepositoryMock.findById.mockResolvedValueOnce(mockUser)
      clientRepositoryMock.findById.mockResolvedValueOnce(otherCompanyClient)

      await expect(
        clientsService.edit(otherCompanyClient.id, { name: 'Teste' }, currentUserId),
      ).rejects.toThrow(new NotFoundException('Cliente não encontrado'))

      expect(clientRepositoryMock.edit).not.toHaveBeenCalled()
    })

    it('should throw NotFoundException if repository edit returns null', async () => {
      const existingClient = buildClient({ companyId })

      usersRepositoryMock.findById.mockResolvedValueOnce(mockUser)
      clientRepositoryMock.findById.mockResolvedValueOnce(existingClient)
      clientRepositoryMock.edit.mockResolvedValueOnce(null)

      await expect(
        clientsService.edit(existingClient.id, { name: 'Teste' }, currentUserId),
      ).rejects.toThrow(new NotFoundException('Cliente não encontrado'))
    })
  })

  describe('delete', () => {
    it('should delete client when valid', async () => {
      const existingClient = buildClient({ companyId })

      usersRepositoryMock.findById.mockResolvedValueOnce(mockUser)
      clientRepositoryMock.findById.mockResolvedValueOnce(existingClient)
      clientRepositoryMock.delete.mockResolvedValueOnce(true)

      await expect(
        clientsService.delete(existingClient.id, currentUserId),
      ).resolves.toBeUndefined()

      expect(clientRepositoryMock.delete).toHaveBeenCalledWith(existingClient.id)
    })

    it('should throw NotFoundException if client does not exist', async () => {
      usersRepositoryMock.findById.mockResolvedValueOnce(mockUser)
      clientRepositoryMock.findById.mockResolvedValueOnce(null)

      await expect(
        clientsService.delete(faker.database.mongodbObjectId(), currentUserId),
      ).rejects.toThrow(new NotFoundException('Cliente não encontrado'))

      expect(clientRepositoryMock.delete).not.toHaveBeenCalled()
    })

    it('should throw NotFoundException if client belongs to another company', async () => {
      const otherCompanyClient = buildClient({ companyId: faker.string.alphanumeric(24) })

      usersRepositoryMock.findById.mockResolvedValueOnce(mockUser)
      clientRepositoryMock.findById.mockResolvedValueOnce(otherCompanyClient)

      await expect(
        clientsService.delete(otherCompanyClient.id, currentUserId),
      ).rejects.toThrow(new NotFoundException('Cliente não encontrado'))

      expect(clientRepositoryMock.delete).not.toHaveBeenCalled()
    })

    it('should throw NotFoundException if repository delete returns false', async () => {
      const existingClient = buildClient({ companyId })

      usersRepositoryMock.findById.mockResolvedValueOnce(mockUser)
      clientRepositoryMock.findById.mockResolvedValueOnce(existingClient)
      clientRepositoryMock.delete.mockResolvedValueOnce(false)

      await expect(
        clientsService.delete(existingClient.id, currentUserId),
      ).rejects.toThrow(new NotFoundException('Cliente não encontrado'))
    })
  })
})