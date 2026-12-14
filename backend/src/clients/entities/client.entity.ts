
export class Client {
  id: string
  name: string
  address?: string
  phone?: string
  email?: string
  isLead: boolean
  companyId: string
  notes?: string
  createdAt: Date

  constructor(partial: Partial<Client>){
    Object.assign(this, partial)
  }
}