import { ForbiddenException, NotFoundException } from '@nestjs/common'
import { type IUserRepository } from '../../users/repositories/users.repository.interface.js'

export async function resolveUserCompanyId(
  usersRepository: IUserRepository,
  currentUserId: string
): Promise<string> {
  const user = await usersRepository.findById(currentUserId)

  if (!user || !user.companyId) {
    throw new ForbiddenException('Usuário não vinculado a uma empresa')
  }

  return user.companyId
}

export function assertSameCompany<T extends { companyId: string }>(
  entity: T | null,
  companyId: string,
  notFoundMessage = 'Registro não encontrado'
): T {
  if (!entity || entity.companyId !== companyId) {
    throw new NotFoundException(notFoundMessage)
  }

  return entity
}