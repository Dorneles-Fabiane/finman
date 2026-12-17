import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { ClientDocument, ClientModel } from "../models/client.model.js";
import { IClientRepository } from "./clients.repository.interface.js";
import { Client } from "../entities/client.entity.js";

@Injectable()
export class ClientsRepository implements IClientRepository {
  constructor(
    @InjectModel(ClientModel.name)
    private readonly clientModel: Model<ClientModel>
  ) {}

  async create(clientData: Omit<Client, 'id' | 'createdAt'>): Promise<Client> {
    const created = new this.clientModel(clientData)
    const saved = await created.save()
    return this.toDomain(saved)
  }

  async findById(id: string): Promise<Client | null> {
    const doc = await this.clientModel.findById(id).exec()

    if (!doc) {
      return null
    }

    return this.toDomain(doc)
  }

  async findAllByCompany(companyId: string): Promise<Client[]> {
    const docs = await this.clientModel.find({companyId}).exec()

    return docs.map((doc) => this.toDomain(doc))
  }

  async edit(
    id: string,
    clientData: Partial<Omit<Client, "id" | "createdAt" | "updatedAt" | "companyId">>
  ): Promise<Client | null> {
    const { address, ...fields } = clientData
    const update: Record<string, unknown> = { ...fields }

    if (address) {
      Object.entries(address).forEach(([key, value]) => {
        if (value !== undefined) update[`address.${key}`] = value
      })
    }

    const updatedClient = await this.clientModel
      .findOneAndUpdate({ _id: id }, { $set: update }, { new: true })
      .exec()

    return updatedClient ? this.toDomain(updatedClient) : null
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.clientModel.deleteOne({ _id: id }).exec()
    return result.deletedCount > 0
  }

  private toDomain(doc: ClientDocument): Client {
    return new Client({
      id: doc._id.toString(),
      name: doc.name,
      address: doc.address
        ? {
            zipCode: doc.address.zipCode ?? undefined,
            street: doc.address.street ?? undefined,
            number: doc.address.number ?? undefined,
            complement: doc.address.complement ?? undefined,
            neighborhood: doc.address.neighborhood ?? undefined,
            city: doc.address.city ?? undefined,
            state: doc.address.state ?? undefined
          }
        : undefined,
      phone: doc.phone ?? undefined,
      email: doc.email ?? undefined,
      isLead: doc.isLead,
      companyId: doc.companyId,
      notes: doc.notes ?? undefined,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt
    })
  }
}