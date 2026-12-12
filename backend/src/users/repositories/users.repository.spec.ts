import { Test, TestingModule } from "@nestjs/testing"
import { MongooseModule, getModelToken } from "@nestjs/mongoose"
import { Model } from "mongoose"
import { faker } from "@faker-js/faker"
import { User, UserRole } from "../entities/user.entity.js"
import { UserModel, UserSchema } from "../models/user.model.js"
import { type IUserRepository } from "./users.repository.interface.js"
import { UsersRepository } from "./users.repository.js"

describe("UsersRepository", () => {
  let moduleRef: TestingModule
  let userRepository: IUserRepository
  let userModel: Model<UserModel>

  const buildUserInput = (overrides: Partial<Parameters<IUserRepository["create"]>[0]> = {}) => ({
    name: faker.person.fullName(),
    email: faker.internet.email(),
    passwordHash: faker.string.hexadecimal({ length: 32 }),
    role: UserRole.ADMIN,
    companyId: faker.database.mongodbObjectId(),
    active: true,
    ...overrides,
  })

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(process.env.MONGO_TEST_URI!),
        MongooseModule.forFeature([
          { name: UserModel.name, schema: UserSchema },
        ]),
      ],
      providers: [UsersRepository],
    }).compile()

    userRepository = moduleRef.get<UsersRepository>(UsersRepository)
    userModel = moduleRef.get<Model<UserModel>>(getModelToken(UserModel.name))

    await userModel.syncIndexes()
  })

  afterEach(async () => {
    await userModel.deleteMany({})
  })

  afterAll(async () => {
    await moduleRef.close()
  })

  describe('create', () => {
    it("should create a user and map the saved document to domain entity", async () => {
      const userInput = buildUserInput()

      const userCreated = await userRepository.create(userInput)

      expect(userCreated).toBeInstanceOf(User)
      expect(userCreated.id).toBeDefined()
      expect(userCreated.name).toBe(userInput.name)
      expect(userCreated.email).toBe(userInput.email)
      expect(userCreated).not.toHaveProperty('passwordHash')
      expect(userCreated.role).toBe(userInput.role)
      expect(userCreated.companyId).toBe(userInput.companyId)
      expect(userCreated.active).toBe(userInput.active)
      expect(userCreated.createdAt).toBeInstanceOf(Date)

      const createdUser = await userModel.findById(userCreated.id)

      expect(createdUser).not.toBeNull()
      expect(createdUser?.email).toBe(userInput.email)
    })

    it("should default active to true when active is not provided", async () => {
      const { active: _omittedActive, ...userWithoutActive } = buildUserInput()

      const userCreated = await userRepository.create(
        userWithoutActive as Parameters<IUserRepository["create"]>[0]
      )

      expect(userCreated.active).toBe(true)
    })

    it("should throw when creating a user with a duplicated email", async () => {
      const sharedEmail = faker.internet.email()

      await userRepository.create(buildUserInput({ email: sharedEmail }))

      await expect(
        userRepository.create(buildUserInput({ email: sharedEmail }))
      ).rejects.toMatchObject({ code: 11000 })
    })
  })

  describe('findByEmail', () => {
    it("should find a user by email", async () => {
      const userInput = buildUserInput()

      const createdUser = await userRepository.create(userInput)

      const userFound = await userRepository.findByEmail(createdUser.email)

      expect(userFound).toBeInstanceOf(User)
      expect(userFound?.id).toBe(createdUser.id)
      expect(userFound?.email).toBe(createdUser.email)
    })

    it("should return null if user not found", async () => {
      const userFound = await userRepository.findByEmail(faker.internet.email())

      expect(userFound).toBeNull()
    })
  })

  describe('findById', () => {
    it("should find user by id", async () => {
      const userInput = buildUserInput()

      const createdUser = await userRepository.create(userInput)

      const userFound = await userRepository.findById(createdUser.id)

      expect(userFound).toBeInstanceOf(User)
      expect(userFound?.id).toBe(createdUser.id)
      expect(userFound?.email).toBe(createdUser.email)
    })

    it("should return null if user not found", async () => {
      const userFound = await userRepository.findById(faker.database.mongodbObjectId())

      expect(userFound).toBeNull()
    })
  })

  describe('findAllByCompany', () => {
    it('should find users by company id excluding SUPER_ADMIN', async () => {
      const companyId = faker.database.mongodbObjectId()
      const otherCompanyId = faker.database.mongodbObjectId()

      await Promise.all([
        userRepository.create(buildUserInput({ companyId, role: UserRole.STORE })),
        userRepository.create(buildUserInput({ companyId, role: UserRole.TECHNICIAN })),
        userRepository.create(buildUserInput({ companyId, role: UserRole.BILLING })),
        userRepository.create(buildUserInput({ companyId, role: UserRole.SUPER_ADMIN })),
        userRepository.create(buildUserInput({ companyId: otherCompanyId, role: UserRole.STORE }))
      ])

      const foundUsers = await userRepository.findAllByCompany(companyId)

      expect(foundUsers).toHaveLength(3)
      expect(foundUsers.every((user) => user instanceof User)).toBe(true)
      expect(foundUsers.every((user) => user.companyId === companyId)).toBe(true)
      expect(foundUsers.every((user) => user.role !== UserRole.SUPER_ADMIN)).toBe(true)
    })

    it('should return an empty array if no users registered for that company', async () => {
      const foundUsers = await userRepository.findAllByCompany(
        faker.database.mongodbObjectId()
      )

      expect(foundUsers).toEqual([])
    })
  })

  describe('edit', () => {
    it('should update user fields and return mapped domain entity', async () => {
      const createdUser = await userRepository.create(
        buildUserInput({ name: 'Nome Antigo', role: UserRole.STORE, active: true })
      )
      const newEmail = faker.internet.email()

      const updatedUser = await userRepository.edit(createdUser.id, {
        name: 'Nome Atualizado',
        email: newEmail,
        active: false,
      })

      expect(updatedUser).toBeInstanceOf(User)
      expect(updatedUser?.id).toBe(createdUser.id)
      expect(updatedUser?.name).toBe('Nome Atualizado')
      expect(updatedUser?.email).toBe(newEmail)
      expect(updatedUser?.active).toBe(false)
    })

    it('should return null when editing a non-existent user id', async () => {
      const updatedUser = await userRepository.edit(
        faker.database.mongodbObjectId(),
        { name: 'Qualquer Nome' }
      )

      expect(updatedUser).toBeNull()
    })
  })

  describe('delete', () => {
    it('should delete an existing user and return true', async () => {
      const createdUser = await userRepository.create(buildUserInput())

      const deleted = await userRepository.delete(createdUser.id)

      expect(deleted).toBe(true)

      const userInDb = await userModel.findById(createdUser.id)
      expect(userInDb).toBeNull()
    })

    it('should return false when deleting a non-existent user id', async () => {
      const deleted = await userRepository.delete(faker.database.mongodbObjectId())

      expect(deleted).toBe(false)
    })
  })
})
