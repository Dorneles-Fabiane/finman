export class Company {
  id: string
  legalName: string
  tradeName?: string
  cnpj: string
  active: boolean
  createdAt: Date

  constructor(partial: Partial<Company>) {
    Object.assign(this, partial)
  }
}