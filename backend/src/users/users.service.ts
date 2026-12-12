import { BadRequestException, ConflictException, ForbiddenException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import * as bcrypt from 'bcryptjs'
import { USER_REPOSITORY, type IUserRepository } from "./repositories/users.repository.interface.js";
import { User, UserRole } from "./entities/user.entity.js";
import { CreateUserDto } from "./schemas/create-user.schema.js";
import { ALLOWED_EDIT_ROLES, EditUserDto, UpdateUserRepositoryData } from "./schemas/edit-user.schema.js";

@Injectable()
export class UsersService {
    constructor(
        @Inject(USER_REPOSITORY)
        private readonly usersRepository: IUserRepository,
    ) {}

    async createTeamMember(dto: CreateUserDto, currentUserId: string): Promise<User> {
        const currentUser = await this.usersRepository.findById(currentUserId);

        if (!currentUser) {
            throw new NotFoundException('Usuário autenticado não encontrado');
        }

        const allowedActorRoles = [UserRole.ADMIN, UserRole.SUPER_ADMIN];

        if (!allowedActorRoles.includes(currentUser.role)) {
            throw new ForbiddenException(
                'Apenas administradores podem cadastrar membros da equipe',
            );
        }

        const allowedRolesForAdmin = [
            UserRole.STORE,
            UserRole.TECHNICIAN,
            UserRole.BILLING,
        ];

        if (!allowedRolesForAdmin.includes(dto.role)) {
            throw new ForbiddenException(
                'Administradores só podem cadastrar Vendedores, Técnicos ou Faturamento',
            );
        }

        const existingUser = await this.usersRepository.findByEmail(dto.email);

        if (existingUser) {
            throw new ConflictException('Email já cadastrado no sistema');
        }

       const passwordHash = await bcrypt.hash(dto.password, 10);

       return this.usersRepository.create({
            name: dto.name,
            email: dto.email,
            passwordHash,
            role: dto.role,
            companyId: currentUser.companyId,
            active: true,
       });
    }

    async findById (id: string): Promise<User | null> {
      return this.usersRepository.findById(id)
    }

    async findByEmail (email: string): Promise<User | null> {
      return this.usersRepository.findByEmail(email)
    }

    async findAllByCompany (id: string): Promise<User[] | null> {
      const user = await this.usersRepository.findById(id)

      if(!user) return null

      return this.usersRepository.findAllByCompany(user.companyId)
    }

    async edit(
    id: string,
    dto: EditUserDto,
    currentUserId: string
  ): Promise<User> {
    const currentUser = await this.usersRepository.findById(currentUserId)

    if (!currentUser) {
      throw new NotFoundException('Usuário autenticado não encontrado')
    }

    const targetUser = await this.usersRepository.findById(id)

    if (!targetUser || targetUser.companyId !== currentUser.companyId) {
      throw new NotFoundException('Usuário não encontrado')
    }

    const allowedRolesForAdmin: readonly UserRole[] = ALLOWED_EDIT_ROLES

    if (dto.role !== undefined && !allowedRolesForAdmin.includes(dto.role)) {
      throw new ForbiddenException(
        'Administradores só podem definir Vendedores, Técnicos ou Faturamento'
      );
    }

    if (dto.email && dto.email !== targetUser.email) {
      const existingUser = await this.usersRepository.findByEmail(dto.email)

      if (existingUser && existingUser.id !== id) {
        throw new ConflictException('Email já cadastrado no sistema')
      }
    }

    const updatePayload: UpdateUserRepositoryData = {}

    if (dto.name !== undefined) {
      updatePayload.name = dto.name
    }

    if (dto.email !== undefined) {
      updatePayload.email = dto.email
    }

    if (dto.role !== undefined) {
      updatePayload.role = dto.role
    }

    if (dto.password) {
      updatePayload.passwordHash = await bcrypt.hash(dto.password, 10);
    }

    const updatedUser = await this.usersRepository.edit(id, updatePayload)

    if (!updatedUser) {
      throw new NotFoundException('Usuário não encontrado')
    }

    return updatedUser
  }

   async delete(id: string, currentUserId: string): Promise<void> {
    if (id === currentUserId) {
      throw new BadRequestException('Você não pode excluir o próprio usuário.')
    }

    const deleted = await this.usersRepository.delete(id)

    if (!deleted) {
      throw new NotFoundException('Usuário não encontrado.')
    }
  }
}