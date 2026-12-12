import { User, UserAuthCredentials } from "../entities/user.entity.js"

export const USER_REPOSITORY = Symbol("USER_REPOSITORY")

export interface IUserRepository {
    create(user: Omit<User, 'id' | 'createdAt'> & { passwordHash: string }): Promise<User>
    findByEmail(email: string): Promise<User | null>;
    findById(id: string): Promise<User | null>;
    findAllByCompany(companyId: string): Promise<User[]>;
    delete(id: string): Promise<boolean>
    edit(
      id: string,
      userData: Partial<Omit<User, 'id' | 'createdAt'>>,
    ): Promise<User | null>
}

export const USER_AUTH_REPOSITORY = Symbol("USER_AUTH_REPOSITORY")

export interface IUserAuthRepository {
  getPasswordHash(id: string): Promise<UserAuthCredentials | null>;
}