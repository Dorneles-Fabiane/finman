import { jest } from '@jest/globals'
import { JwtModule, JwtService } from "@nestjs/jwt"
import { AuthService } from "./auth.service.js"
import { UsersService } from "../users/users.service.js"
import { AuthRepository } from "./repositories/auth.repository.js"
import { Test, TestingModule } from "@nestjs/testing"
import { UserModel } from "../users/models/user.model.js"
import { RefreshTokenModel } from "./models/refresh-token.model.js"
import { getModelToken } from "@nestjs/mongoose"
import { UsersRepository } from '../users/repositories/users.repository.js'
import { USER_AUTH_REPOSITORY, USER_REPOSITORY } from '../users/repositories/users.repository.interface.js'
import { faker } from '@faker-js/faker'
import { UserRole } from '../users/entities/user.entity.js'
import { UnauthorizedException } from '@nestjs/common'
import * as bcrypt from 'bcryptjs'


describe('AuthService', () => {
  let moduleRef: TestingModule
  let authService: AuthService
  let jwtService: JwtService

  const mockUserDoc = {
    _id: faker.database.mongodbObjectId(),
    name: faker.person.fullName(),
    email: faker.internet.email(),
    role: UserRole.ADMIN,
    companyId: faker.string.alphanumeric(64),
    active: true,
    createdAt: faker.date.anytime()
  }

  const execMock = jest.fn<() => Promise<unknown>>()
  const leanMock = jest.fn<() => Promise<unknown>>()
  const selectMock = jest.fn<(...args: unknown[]) => {
    lean: typeof leanMock
  }>().mockReturnValue({
    lean: leanMock,
  })

  const userModelMock = {
    create: jest.fn(),
    findById: jest.fn<(...args: unknown[]) => {
      exec: typeof execMock
      select: typeof selectMock
    }>().mockReturnValue({
      exec: execMock,
      select: selectMock,
    }),
    findOne: jest.fn<(...args: unknown[]) => {
      exec: typeof execMock
    }>().mockReturnValue({
      exec: execMock,
    })
  }

  const refreshTokenModelMock = {
    create: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
    findOne: jest.fn(),
    deleteOne: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
  }

  beforeEach(async () => {
    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret'
    jest.clearAllMocks()

    selectMock.mockReturnValue({ lean: leanMock })
    userModelMock.findById.mockReturnValue({ exec: execMock, select: selectMock })
    userModelMock.findOne.mockReturnValue({ exec: execMock })

    moduleRef = await Test.createTestingModule({
      imports: [
        JwtModule.register({
          secret: process.env.JWT_REFRESH_SECRET,
          signOptions: { expiresIn: '15m' },
        }),
      ],
      providers: [
        AuthService,
        AuthRepository,
        UsersService,
        UsersRepository,
        {
          provide: USER_REPOSITORY,
          useExisting: UsersRepository
        },
        {
          provide: USER_AUTH_REPOSITORY,
          useExisting: UsersRepository
        },
        {
          provide: getModelToken(UserModel.name),
          useValue: userModelMock,
        },
        {
          provide: getModelToken(RefreshTokenModel.name),
          useValue: refreshTokenModelMock,
        },
      ],
    }).compile()

    authService = moduleRef.get<AuthService>(AuthService)
    jwtService = moduleRef.get<JwtService>(JwtService)
  })

  afterAll(async () => {
    await moduleRef.close()
  })

  describe('login', () => {
    it('should login with valid credentials', async () => {
      const loginData = {
        email: faker.internet.email(),
        password: 'senha123'
      }
      const hashedPassword = await bcrypt.hash(loginData.password, 10)

      // exec for findByEmail
      execMock.mockResolvedValueOnce({
        ...mockUserDoc,
        email: loginData.email,
      })

      // select+lean for getPasswordHash
      leanMock.mockResolvedValueOnce({
        ...mockUserDoc,
        email: loginData.email,
        passwordHash: hashedPassword
      })

      const login = await authService.login(loginData)

      expect(login.accessToken).toBeDefined()
      expect(login.refreshToken).toBeDefined()
      expect(login.user).toEqual({
        id: mockUserDoc._id,
        email: loginData.email,
        role: mockUserDoc.role
      })
    })

    it('should throw when user not found', async () => {
      const loginData = {
        email: faker.internet.email(),
        password: 'senha123'
      }

      execMock.mockResolvedValueOnce(null)

      await expect(
        authService.login(loginData)
      ).rejects.toThrow(new UnauthorizedException('Email ou senha inválidos'))
    })

    it('should throw with invalid password', async () => {
      const loginData = {
        email: faker.internet.email(),
        password: 'senhainvalida'
      }
      const hashedPassword = await bcrypt.hash('senhaCorreta123', 10)

      execMock.mockResolvedValueOnce({
        ...mockUserDoc,
        email: loginData.email,
      })

      leanMock.mockResolvedValueOnce({
        ...mockUserDoc,
        email: loginData.email,
        passwordHash: hashedPassword
      })

      await expect(
        authService.login(loginData)
      ).rejects.toThrow(new UnauthorizedException('Email ou senha inválidos'))
    })
  })

  describe('saveRefreshToken', () => {
    it("should save refresh token ", async () => {
      const refreshTokenData = {
        id: faker.database.mongodbObjectId(),
        refreshToken: faker.string.alphanumeric(64)
      }

      const savedToken = {
        userId: refreshTokenData.id,
        refreshToken: refreshTokenData.refreshToken,
        expiresIn: faker.date.anytime()
      }

      refreshTokenModelMock.create.mockResolvedValueOnce(savedToken)

      const result = await authService.saveRefreshToken(
        refreshTokenData.id,
        refreshTokenData.refreshToken
      )

      expect(refreshTokenModelMock.create).toHaveBeenCalledTimes(1)
      expect(refreshTokenModelMock.create).toHaveBeenCalledWith(
        expect.objectContaining({
          refreshToken: refreshTokenData.refreshToken,
          expiresIn: expect.any(Date),
        })
      )
      expect(result).toEqual(savedToken)
    })
  })

  describe('logout', () => {
    it('should delete refresh token on logout', async () => {
      const refreshToken = faker.string.alphanumeric(64)

      refreshTokenModelMock.deleteOne.mockResolvedValueOnce({ deletedCount: 1 })

      await expect(authService.logout(refreshToken)).resolves.toBeUndefined()

      expect(refreshTokenModelMock.deleteOne).toHaveBeenCalledTimes(1)
      expect(refreshTokenModelMock.deleteOne).toHaveBeenCalledWith({
        refreshToken,
      })
    })
  })

  describe('refreshToken', () => {
    it('should delete old token register and save a new one', async () => {
      const validRefreshToken = await jwtService.signAsync(
        { sub: mockUserDoc._id, email: mockUserDoc.email },
        { secret: process.env.JWT_REFRESH_SECRET, expiresIn: '2d' },
      )

      refreshTokenModelMock.deleteOne.mockResolvedValueOnce({ deletedCount: 1 })
      execMock.mockResolvedValueOnce({
        ...mockUserDoc,
        email: mockUserDoc.email,
      })
      refreshTokenModelMock.create.mockResolvedValueOnce({
        id: mockUserDoc._id,
        refreshToken: 'new-refresh-token',
        expiresIn: new Date(),
      })

      const result = await authService.refreshToken(validRefreshToken)

      expect(result).toEqual({
        accessToken: expect.any(String),
        refreshToken: expect.any(String),
      })
      expect(refreshTokenModelMock.deleteOne).toHaveBeenCalledWith({
        refreshToken: validRefreshToken,
      })
      expect(refreshTokenModelMock.create).toHaveBeenCalledTimes(1)
    })

    it('should throw UnauthorizedException if refresh token was not found', async () => {
      const validRefreshToken = await jwtService.signAsync(
        { sub: mockUserDoc._id, email: mockUserDoc.email },
        { secret: process.env.JWT_REFRESH_SECRET, expiresIn: '2d' },
      )

      refreshTokenModelMock.deleteOne.mockResolvedValueOnce({ deletedCount: 0 })

      await expect(
        authService.refreshToken(validRefreshToken)
      ).rejects.toThrow(new UnauthorizedException('O token fornecido não é válido!'))
    })

    it('should throw UnauthorizedException if user was not found', async () => {
      const validRefreshToken = await jwtService.signAsync(
        { sub: mockUserDoc._id, email: mockUserDoc.email },
        { secret: process.env.JWT_REFRESH_SECRET, expiresIn: '2d' },
      )

      refreshTokenModelMock.deleteOne.mockResolvedValueOnce({ deletedCount: 1 })
      execMock.mockResolvedValueOnce(null)

      await expect(
        authService.refreshToken(validRefreshToken)
      ).rejects.toThrow(new UnauthorizedException('Usuário não encontrado ou inválido!'))
    })
  })
})