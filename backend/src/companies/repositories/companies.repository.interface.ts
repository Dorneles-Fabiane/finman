import { DeleteResult } from "mongoose"
import { Company } from "../entities/company.entity.js"

export const COMPANY_REPOSITORY = Symbol("COMPANY_REPOSITORY")

export interface ICompanyRepository {
  create(company: Omit<Company, 'id' | 'createdAt'>): Promise<Company>
  findById(id: string): Promise<Company | null>
  findByCnpj(cnpj: string): Promise<Company | null>
  findAll(): Promise<Company[]>
}