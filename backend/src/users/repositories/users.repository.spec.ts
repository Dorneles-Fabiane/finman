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
      expect(userCreated.passwordHash).toBe(userInput.passwordHash)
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
    it('should find users by company id', async () => {
      const companyId = faker.database.mongodbObjectId()
      const otherCompanyId = faker.database.mongodbObjectId()

      await Promise.all([
        userRepository.create(buildUserInput({ companyId })),
        userRepository.create(buildUserInput({ companyId })),
        userRepository.create(buildUserInput({ companyId })),
        userRepository.create(buildUserInput({ companyId: otherCompanyId }))
      ])

      const foundUsers = await userRepository.findAllByCompany(companyId)

      expect(foundUsers).toHaveLength(3)
      expect(foundUsers.every((user) => user instanceof User)).toBe(true)
      expect(foundUsers.every((user) => user.companyId === companyId)).toBe(true)
    })

    it('should return an empty array if no users registered for that company', async () => {
      const foundUsers = await userRepository.findAllByCompany(
        faker.database.mongodbObjectId()
      )

      expect(foundUsers.length).toBe(0)
    })
  })
})
