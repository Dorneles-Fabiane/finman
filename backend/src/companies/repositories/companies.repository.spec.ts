import { Test, TestingModule } from "@nestjs/testing"
import { CompanyRepository } from "./companies.repository.js"
import { Model } from "mongoose"
import { CompanyModel, CompanySchema } from "../models/company.model.js"
import { ICompanyRepository } from "./companies.repository.interface.js"
import { faker } from "@faker-js/faker"
import { getModelToken, MongooseModule } from "@nestjs/mongoose"
import { Company } from "../entities/company.entity.js"


describe('CompaniesRepository', () => {
  let moduleRef: TestingModule
  let companyRepository: CompanyRepository
  let companyModel: Model<CompanyModel>

  const buildCompanyInput = (overrides: Partial<Parameters<ICompanyRepository["create"]>[0]> = {}) => ({
    legalName: faker.company.name(),
    tradeName: faker.company.name(),
    cnpj: faker.string.numeric(14),
    active: true,
    ...overrides
  })

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(process.env.MONGO_TEST_URI!),
        MongooseModule.forFeature([
          { name: CompanyModel.name, schema: CompanySchema }
        ])
      ],
      providers: [CompanyRepository]
    }).compile()

    companyRepository = moduleRef.get<CompanyRepository>(CompanyRepository)
    companyModel = moduleRef.get<Model<CompanyModel>>(getModelToken(CompanyModel.name))

    await companyModel.syncIndexes()
  })

    afterEach(async () => {
    await companyModel.deleteMany({})
  })

  afterAll(async () => {
    await moduleRef.close()
  })

  describe('create', () => {
    it("should create a company and map the saved document to domain entity", async () => {
      const companyInput = buildCompanyInput()

      const companyCreated = await companyRepository.create(companyInput)

      expect(companyCreated).toBeInstanceOf(Company)
      expect(companyCreated.id).toBeDefined()
      expect(companyCreated.legalName).toBeDefined()
      expect(companyCreated.tradeName).toBeDefined()
      expect(companyCreated.cnpj).toBeDefined()
      expect(companyCreated.createdAt).toBeDefined()
      expect(companyCreated.active).toBeDefined()

      const createdCompany = await companyRepository.findById(companyCreated.id)

      expect(createdCompany).not.toBeNull()
      expect(createdCompany?.legalName).toBe(companyInput.legalName)
      expect(createdCompany?.tradeName).toBe(companyInput.tradeName)
      expect(createdCompany?.cnpj).toBe(companyInput.cnpj)
      expect(createdCompany?.active).toBe(companyInput.active)
    })

    it("should default active to true when active is not provided", async () => {
      const { active: _omittedActive, ...companyWithoutActive } = buildCompanyInput()
      const companyCreated = await companyRepository.create(
        companyWithoutActive as Parameters<ICompanyRepository["create"]>[0]
      )

      expect(companyCreated.active).toBe(true)
    })

      it("should throw when creating a company with a duplicated cnpj", async () => {
      const sharedCnpj = faker.string.numeric(14)

      await companyRepository.create(buildCompanyInput({ cnpj: sharedCnpj }))

      await expect(
        companyRepository.create(buildCompanyInput({ cnpj: sharedCnpj }))
      ).rejects.toMatchObject({ code: 11000 })
    })
  })

  describe('findById', () => {
    it("should find company by id", async () => {
      const companyInput = buildCompanyInput()

      const createdCompany = await companyRepository.create(companyInput)

      const companyFound = await companyRepository.findById(createdCompany.id)

      expect(companyFound).toBeInstanceOf(Company)
      expect(companyFound?.id).toBe(createdCompany.id)
      expect(companyFound?.legalName).toBe(createdCompany.legalName)
    })

    it("should return null if company not found", async () => {
      const companyFound = await companyRepository.findById(faker.database.mongodbObjectId())

      expect(companyFound).toBeNull()
    })
  })

  describe('findByCnpj', () => {
    it('should find company by cnpj', async () => {
      const companyInput = buildCompanyInput()

      const createdCompany = await companyRepository.create(companyInput)

      const companyFound = await companyRepository.findByCnpj(createdCompany.cnpj)

      expect(companyFound).toBeInstanceOf(Company)
      expect(companyFound?.id).toBe(createdCompany.id)
      expect(companyFound?.cnpj).toBe(createdCompany.cnpj)
    })

    it("should return null if company not found", async () => {
      const companyFound = await companyRepository.findByCnpj(faker.string.numeric(14))

      expect(companyFound).toBeNull()
    })
  })

  describe('findAll', () => {
    it('should return all companies mapped to domain entities', async () => {
      await Promise.all([
        companyRepository.create(buildCompanyInput()),
        companyRepository.create(buildCompanyInput()),
        companyRepository.create(buildCompanyInput())
      ])

      const foundCompanies = await companyRepository.findAll()

      expect(foundCompanies).toHaveLength(3)
      expect(foundCompanies.every((company) => company instanceof Company)).toBe(true)
    })

    it('should return an empty array when no companies exist', async () => {
      const companies = await companyRepository.findAll()

      expect(companies).toEqual([])
    })
  })
})