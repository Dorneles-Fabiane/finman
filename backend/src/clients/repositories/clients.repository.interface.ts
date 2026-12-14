import { Client } from "../entities/client.entity.js"

export const CLIENT_REPOSITORY = Symbol("CLIENT_REPOSITORY")

export interface IClientRepository {
  create(clientData: Omit<Client, 'id' | 'createdAt'>): Promise<Client>
  findById(id: string): Promise<Client | null>
  findAllByCompany(companyId: string): Promise<Client[]>
  edit(
    id: string,
    clientData: Partial<Omit<Client, 'id' | 'createdAt' | 'companyId'>>
  ): Promise<Client | null>
  delete(id: string): Promise<boolean>
}