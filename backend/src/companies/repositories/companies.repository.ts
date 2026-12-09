import { Injectable } from "@nestjs/common"
import { CompanyDocument, CompanyModel } from "../models/company.model.js"
import { InjectModel } from "@nestjs/mongoose"
import { ICompanyRepository } from "./companies.repository.interface.js"
import { Model, Types } from "mongoose"
import { Company } from "../entities/company.entity.js"

@Injectable()
export class CompanyRepository implements ICompanyRepository {
  constructor(
    @InjectModel(CompanyModel.name)
    private readonly companyModel: Model<CompanyModel>
  ) {}

  async create(companyData: Omit<Company, 'id' | 'createdAt'>): Promise<Company> {
    const created = new this.companyModel(companyData)
    const saved = await created.save()
    return this.toDomain(saved)
  }

  async findById(id: string): Promise<Company | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null
    }

    const company = await this.companyModel.findOne({ _id: id }).exec()

    if (!company) {
      return null
    }

    return this.toDomain(company)
  }

  async findByCnpj(cnpj: string): Promise<Company | null> {
    const company = await this.companyModel.findOne({ cnpj }).exec()

    if(!company) {
      return null
    }

    return this.toDomain(company)
  }

  async findAll(): Promise<Company[]> {
    const companies = await this.companyModel.find().exec()
    return companies.map((company) => this.toDomain(company))
  }

  private toDomain(doc: CompanyDocument): Company {
    return new Company({
        id: doc._id.toString(),
        legalName: doc.legalName,
        tradeName: doc.tradeName ?? undefined,
        cnpj: doc.cnpj,
        active: doc.active,
        createdAt: doc.createdAt
    })
  }
}