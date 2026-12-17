
export interface Address {
  zipCode?: string
  street?: string
  number?: string
  complement?: string
  neighborhood?: string
  city?: string
  state?: string
}

export class Client {
  id: string
  name: string
  address?: Address
  phone?: string
  email?: string
  isLead: boolean
  companyId: string
  notes?: string
  createdAt?: Date
  updatedAt?: Date

  constructor(partial: Partial<Client>){
    Object.assign(this, partial)
  }
}