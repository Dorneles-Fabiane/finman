import { jest } from '@jest/globals'
import { faker } from '@faker-js/faker'
import { UserRole } from './entities/user.entity.js'
import { UserModel } from './models/user.model.js'
import { USER_REPOSITORY } from './repositories/users.repository.interface.js'
import { UsersRepository } from './repositories/users.repository.js'
import { Test, TestingModule } from '@nestjs/testing'
import { getModelToken } from '@nestjs/mongoose'
import { BadRequestException, ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common'
import { CreateUserDto } from './schemas/create-user.schema.js'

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

  const buildUserDto = (overrides: Partial<CreateUserDto> = {}): CreateUserDto => ({
    name: faker.person.fullName(),
    email: faker.internet.email(),
    password: faker.string.alphanumeric(8),
    role: UserRole.STORE,
    active: true,
    ...overrides,
  })

  const execMock = jest.fn<() => Promise<unknown>>()

  const findExecMock = jest.fn<() => Promise<unknown>>()
  const findOneAndUpdateExecMock = jest.fn<() => Promise<unknown>>()
  const deleteExecMock = jest.fn<() => Promise<unknown>>()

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
      find: jest.fn<(...args: unknown[]) => { exec: () => Promise<unknown> }>().mockReturnValue({
        exec: findExecMock
      }),
      findOneAndUpdate: jest.fn<(...args: unknown[]) => { exec: () => Promise<unknown> }>().mockReturnValue({
        exec: findOneAndUpdateExecMock
      }),
      deleteOne: jest.fn<(...args: unknown[]) => { exec: () => Promise<unknown> }>().mockReturnValue({
        exec: deleteExecMock
      })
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
      // 1. findById find logged user
      execMock.mockResolvedValueOnce(mockUserDoc)
      // 2. findByEmail verify duplicated email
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

  describe('findById', () => {
    it('should find user by id', async () => {
      execMock.mockResolvedValueOnce(mockUserDoc)

      const user = await usersService.findById(mockUserDoc._id)

      expect(user?.id).toBe(mockUserDoc._id)
    })

    it('should return null if no user found', async () => {
      execMock.mockResolvedValueOnce(null)

      const user = await usersService.findById(mockUserDoc._id)

      expect(user).toBeNull()
    })
  })

  describe('findByEmail', () => {
    it('should find user by email', async () => {
      execMock.mockResolvedValueOnce(mockUserDoc)

      const user = await usersService.findByEmail(mockUserDoc.email)

      expect(user?.id).toBe(mockUserDoc._id)
      expect(user?.email).toBe(mockUserDoc.email)
    })

    it('should return null if no user found', async () => {
      execMock.mockResolvedValueOnce(null)

      const user = await usersService.findByEmail(mockUserDoc.email)

      expect(user).toBeNull()
    })
  })

  describe('findAllByCompany', () => {
    it('should find all users by company id', async () => {
      const companyId = mockUserDoc.companyId
      const secondUserDoc = {
        ...mockUserDoc,
        _id: faker.database.mongodbObjectId(),
        name: faker.person.fullName(),
        email: faker.internet.email(),
        role: UserRole.STORE,
      }

      execMock.mockResolvedValueOnce(mockUserDoc)
      findExecMock.mockResolvedValueOnce([mockUserDoc, secondUserDoc])

      const users = await usersService.findAllByCompany(mockUserDoc._id)

      expect(users).not.toBeNull()
      expect(users).toHaveLength(2)
      expect(users![0]).toMatchObject({
        id: mockUserDoc._id,
        email: mockUserDoc.email,
        companyId,
      })
      expect(users![1]).toMatchObject({
        id: secondUserDoc._id,
        email: secondUserDoc.email,
        companyId,
      })
    })

    it('should return an empty array if no users found for company', async () => {
      execMock.mockResolvedValueOnce(mockUserDoc)
      findExecMock.mockResolvedValueOnce([])

      const users = await usersService.findAllByCompany(mockUserDoc._id)

      expect(users).toEqual([])
    })

    it('should return null if user is not found', async () => {
      execMock.mockResolvedValueOnce(null)

      const users = await usersService.findAllByCompany(faker.database.mongodbObjectId())

      expect(users).toBeNull()
    })
  })

  describe('edit', () => {
    it('should edit user with valid data and hash password when provided', async () => {
      const targetUserDoc = {
        ...mockUserDoc,
        _id: faker.database.mongodbObjectId(),
        name: faker.person.fullName(),
        email: faker.internet.email(),
        role: UserRole.STORE,
      }
      const newEmail = faker.internet.email()
      const newPassword = faker.string.alphanumeric(10)
      const hashedPassword = '$2a$12$mockedUpdatedHashValue1234567890'
      const updatedDoc = {
        ...targetUserDoc,
        name: 'Novo Nome Teste',
        email: newEmail,
        passwordHash: hashedPassword,
      }

      hashMock.mockResolvedValueOnce(hashedPassword)
      // 1. findById(currentUserId)
      execMock.mockResolvedValueOnce(mockUserDoc)
      // 2. findById(id) -> targetUser
      execMock.mockResolvedValueOnce(targetUserDoc)
      // 3. findOne({ email: newEmail }) -> existingUser
      execMock.mockResolvedValueOnce(null)
      // 4. repository.edit -> findByIdAndUpdate(...).exec()
      findOneAndUpdateExecMock.mockResolvedValueOnce(updatedDoc)

      const result = await usersService.edit(
        targetUserDoc._id,
        {
          name: 'Novo Nome Teste',
          email: newEmail,
          password: newPassword,
        },
        mockUserDoc._id,
      )

      expect(hashMock).toHaveBeenCalledWith(newPassword, 10)
      expect(result).toMatchObject({
        id: targetUserDoc._id,
        name: 'Novo Nome Teste',
        email: newEmail,
      })
    })

    it('should throw NotFoundException if authenticated user is not found', async () => {
      execMock.mockResolvedValueOnce(null)

      await expect(
        usersService.edit(
          mockUserDoc._id,
          { name: 'Teste' },
          faker.database.mongodbObjectId(),
        ),
      ).rejects.toThrow(new NotFoundException('Usuário autenticado não encontrado'))
    })

    it('should throw NotFoundException if target user is not found', async () => {
      execMock.mockResolvedValueOnce(mockUserDoc)
      execMock.mockResolvedValueOnce(null)

      await expect(
        usersService.edit(
          faker.database.mongodbObjectId(),
          { name: 'Teste' },
          mockUserDoc._id,
        ),
      ).rejects.toThrow(new NotFoundException('Usuário não encontrado'))
    })

    it('should throw NotFoundException if target user belongs to another company', async () => {
      const otherCompanyUserDoc = {
        ...mockUserDoc,
        _id: faker.database.mongodbObjectId(),
        companyId: faker.string.alphanumeric(64),
      }

      execMock.mockResolvedValueOnce(mockUserDoc)
      execMock.mockResolvedValueOnce(otherCompanyUserDoc)

      await expect(
        usersService.edit(
          otherCompanyUserDoc._id,
          { name: 'Teste' },
          mockUserDoc._id,
        ),
      ).rejects.toThrow(new NotFoundException('Usuário não encontrado'))
    })

    it('should throw ForbiddenException if dto role is not allowed for admin', async () => {
      const targetUserDoc = {
        ...mockUserDoc,
        _id: faker.database.mongodbObjectId(),
        role: UserRole.STORE,
      }

      execMock.mockResolvedValueOnce(mockUserDoc)
      execMock.mockResolvedValueOnce(targetUserDoc)

      await expect(
        usersService.edit(
          targetUserDoc._id,
          { role: UserRole.ADMIN as never },
          mockUserDoc._id,
        ),
      ).rejects.toThrow(
        new ForbiddenException(
          'Administradores só podem definir Vendedores, Técnicos ou Faturamento',
        ),
      )
    })

    it('should throw ConflictException if new email is already in use by another user', async () => {
      const targetUserDoc = {
        ...mockUserDoc,
        _id: faker.database.mongodbObjectId(),
        email: faker.internet.email(),
        role: UserRole.STORE,
      }
      const anotherUserDoc = {
        ...mockUserDoc,
        _id: faker.database.mongodbObjectId(),
        email: faker.internet.email(),
      }

      execMock.mockResolvedValueOnce(mockUserDoc)
      execMock.mockResolvedValueOnce(targetUserDoc)
      execMock.mockResolvedValueOnce(anotherUserDoc)

      await expect(
        usersService.edit(
          targetUserDoc._id,
          { email: anotherUserDoc.email },
          mockUserDoc._id,
        ),
      ).rejects.toThrow(new ConflictException('Email já cadastrado no sistema'))
    })

    it('should throw NotFoundException if repository edit returns null', async () => {
      const targetUserDoc = {
        ...mockUserDoc,
        _id: faker.database.mongodbObjectId(),
        role: UserRole.STORE,
      }

      execMock.mockResolvedValueOnce(mockUserDoc)
      execMock.mockResolvedValueOnce(targetUserDoc)
      findOneAndUpdateExecMock.mockResolvedValueOnce(null)

      await expect(
        usersService.edit(
          targetUserDoc._id,
          { name: 'Novo Nome' },
          mockUserDoc._id,
        ),
      ).rejects.toThrow(new NotFoundException('Usuário não encontrado'))
    })
  })

  describe('delete', () => {
    it('should delete user when valid', async () => {
      const targetId = faker.database.mongodbObjectId()
      deleteExecMock.mockResolvedValueOnce({ acknowledged: true, deletedCount: 1 })

      await expect(
        usersService.delete(targetId, mockUserDoc._id),
      ).resolves.toBeUndefined()
    })

    it('should throw BadRequestException if user tries to delete themselves', async () => {
      await expect(
        usersService.delete(mockUserDoc._id, mockUserDoc._id),
      ).rejects.toThrow(new BadRequestException('Você não pode excluir o próprio usuário.'))
    })

    it('should throw NotFoundException if user to delete is not found', async () => {
      const targetId = faker.database.mongodbObjectId()
      deleteExecMock.mockResolvedValueOnce({ acknowledged: true, deletedCount: 0 })

      await expect(
        usersService.delete(targetId, mockUserDoc._id),
      ).rejects.toThrow(new NotFoundException('Usuário não encontrado.'))
    })
  })
})