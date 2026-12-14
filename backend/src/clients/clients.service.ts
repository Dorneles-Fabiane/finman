import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { type IClientRepository, CLIENT_REPOSITORY } from "./repositories/clients.repository.interface.js";
import { CreateClientDto } from "./schemas/create-client.schema.js";
import { Client } from "./entities/client.entity.js";
import { type IUserRepository, USER_REPOSITORY } from "../users/repositories/users.repository.interface.js";
import { assertSameCompany, resolveUserCompanyId } from "../shared/utils/tenant.helper.js";


@Injectable()
export class ClientsService {
  constructor(
    @Inject(CLIENT_REPOSITORY)
    private readonly clientRepository: IClientRepository,

    @Inject(USER_REPOSITORY)
    private readonly usersRepository: IUserRepository
  ) {}

  async create(dto: CreateClientDto, currentUserId: string): Promise<Client> {
    const companyId = await resolveUserCompanyId(this.usersRepository, currentUserId)

    return this.clientRepository.create({
      ...dto,
      companyId: companyId
    })
  }

  async findById(id: string, currentUserId: string): Promise<Client> {
    const companyId = await resolveUserCompanyId(this.usersRepository, currentUserId)

    const client = await this.clientRepository.findById(id)

    return assertSameCompany(client, companyId, 'Cliente não encontrado')
  }

  async findAll(currentUserId: string): Promise<Client[]> {
    const companyId = await resolveUserCompanyId(this.usersRepository, currentUserId)

    return this.clientRepository.findAllByCompany(companyId)
  }

  async edit(
    id: string,
    clientData: Partial<Omit<Client, 'id' | 'createdAt' | 'companyId'>>,
    currentUserId: string
  ): Promise<Client> {
    const companyId = await resolveUserCompanyId(this.usersRepository, currentUserId)
    const client = await this.clientRepository.findById(id)

    assertSameCompany(client, companyId, 'Cliente não encontrado')

    const updatedClient = await this.clientRepository.edit(id, clientData)

    if (!updatedClient) {
      throw new NotFoundException('Cliente não encontrado')
    }

    return updatedClient
  }

  async delete(id: string, currentUserId: string): Promise<void> {
    const companyId = await resolveUserCompanyId(this.usersRepository, currentUserId)
    const client = await this.clientRepository.findById(id)

    assertSameCompany(client, companyId, 'Cliente não encontrado')

    const result = await this.clientRepository.delete(id)

    if(!result) {
      throw new NotFoundException('Cliente não encontrado')
    }
  }

}