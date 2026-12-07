import { jest } from '@jest/globals'
import { faker } from '@faker-js/faker'
import { UserRole } from './entities/user.entity.js'
import { UserModel } from './models/user.model.js'
import { USER_REPOSITORY } from './repositories/users.repository.interface.js'
import { UsersRepository } from './repositories/users.repository.js'
import { Test, TestingModule } from '@nestjs/testing'
import { getModelToken } from '@nestjs/mongoose'
import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common'

const hashMock = jest.fn<(...args: unknown[]) => Promise<string>>()

jest.unstable_mockModule('bcryptjs', () => ({
  default: { hash: hashMock },
  hash: hashMock,
}))

const { UsersService } = await import('./users.service.js')

describe('UsersService', () => {
  let moduleRef: TestingModule
  let usersService: InstanceType<typeof UsersService>

  const mockUserDoc = {
    _id: faker.database.mongodbObjectId(),
    name: faker.person.fullName(),
    email: faker.internet.email(),
    passwordHash: '$2a$12$XsJVlXJCjfsky5onq4Hr8OucJ7yTgkNbq/xd4StJtfDnaSUTXMhby',
    role: UserRole.ADMIN,
    companyId: faker.string.alphanumeric(64),
    active: true,
    createdAt: faker.date.anytime()
  }

  const buildUserDto = (overrides = {}) => ({
    name: faker.person.fullName(),
    email: faker.internet.email(),
    password: faker.string.alphanumeric(8),
    role: UserRole.STORE,
    ...overrides,
  })

  const execMock = jest.fn<() => Promise<unknown>>()

  const saveMock = jest.fn<() => Promise<unknown>>()

  const userModelMock = Object.assign(
    jest.fn<(...args: unknown[]) => { save: () => Promise<unknown> }>().mockImplementation(() => ({
      save: saveMock,
    })),
    {
      findById: jest.fn<(...args: unknown[]) => { exec: () => Promise<unknown> }>().mockReturnValue({
        exec: execMock,
      }),
      findOne: jest.fn<(...args: unknown[]) => { exec: () => Promise<unknown> }>().mockReturnValue({
        exec: execMock,
      }),
    },
  )

  beforeEach(async () => {
    jest.clearAllMocks()

    moduleRef = await Test.createTestingModule({
      providers: [
        UsersService,
        UsersRepository,
        {
          provide: USER_REPOSITORY,
          useExisting: UsersRepository
        },
        {
          provide: getModelToken(UserModel.name),
          useValue: userModelMock,
        },
      ]
    }).compile()

    usersService = moduleRef.get(UsersService)
  })

  afterAll(async () => {
    await moduleRef.close()
  })

  describe('createTeamMember', () => {
    it('should create team member', async () => {
      const userDto = buildUserDto()

      const generatedId = faker.database.mongodbObjectId()
      const hashedPassword = '$2a$12$mockedHashValueForTesting123456'

      hashMock.mockResolvedValueOnce(hashedPassword)
      // 1. findById busca o usuário logado
      execMock.mockResolvedValueOnce(mockUserDoc)
      // 2. findByEmail verifica duplicidade
      execMock.mockResolvedValueOnce(null)

      saveMock.mockResolvedValueOnce({
        _id: generatedId,
        name: userDto.name,
        email: userDto.email,
        passwordHash: hashedPassword,
        role: userDto.role,
        companyId: mockUserDoc.companyId,
        active: true,
        createdAt: faker.date.anytime(),
      })

      const createdUser = await usersService.createTeamMember(userDto, mockUserDoc._id)

      expect(hashMock).toHaveBeenCalledWith(userDto.password, 10)

      expect(userModelMock).toHaveBeenCalledWith(
        expect.objectContaining({
          name: userDto.name,
          email: userDto.email,
          passwordHash: hashedPassword,
          role: userDto.role,
          companyId: mockUserDoc.companyId,
        }),
      )
      expect(userModelMock).toHaveBeenCalledWith(
        expect.not.objectContaining({
          password: userDto.password,
        }),
      )

      expect(saveMock).toHaveBeenCalledTimes(1)
      expect(createdUser).toMatchObject({
        id: generatedId,
        name: userDto.name,
        email: userDto.email,
        role: userDto.role,
      })
    })

    it("should throw NotFoundException if the authenticated user not found", async () => {
      execMock.mockResolvedValueOnce(null)

      await expect(
        usersService.createTeamMember(buildUserDto(), faker.database.mongodbObjectId())
      ).rejects.toThrow(new NotFoundException('Usuário autenticado não encontrado'))

    })

    it("should throw ForbiddenException if the authenticated user is not SUPER-ADMIN/ADMIN", async () => {
      execMock.mockResolvedValueOnce({...mockUserDoc, role: UserRole.STORE})

      await expect(
        usersService.createTeamMember(buildUserDto(), mockUserDoc._id)
      ).rejects.toThrow(new ForbiddenException('Apenas administradores podem cadastrar membros da equipe'))
    })

    it('should throw ForbiddenException if dto role is not allowed for admin', async () => {
      const invalidRoleDto = buildUserDto({ role: UserRole.ADMIN })

      execMock.mockResolvedValueOnce(mockUserDoc)

      await expect(
        usersService.createTeamMember(invalidRoleDto, mockUserDoc._id),
      ).rejects.toThrow(
        new ForbiddenException(
          'Administradores só podem cadastrar Vendedores, Técnicos ou Faturamento',
        ),
      )
    })

    it("should throw ConflictException if the email for creating team member already in use", async () => {
      const userDto = buildUserDto()

      const duplicateEmailDto = {
        ...userDto,
        email: mockUserDoc.email,
      }
      // 1. findById busca o usuário logado
      execMock.mockResolvedValueOnce(mockUserDoc)
      // 2. findByEmail encontra usuário existente com o mesmo email
      execMock.mockResolvedValueOnce(mockUserDoc)

      await expect(
        usersService.createTeamMember(duplicateEmailDto, mockUserDoc._id)
      ).rejects.toThrow(new ConflictException('Email já cadastrado no sistema'))
    })
  })
})