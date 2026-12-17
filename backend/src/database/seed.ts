
import { NestFactory } from '@nestjs/core'
import * as bcryptjs from 'bcryptjs'
import { AppModule } from '../app.module.js'
import {
  COMPANY_REPOSITORY,
  ICompanyRepository,
} from '../companies/repositories/companies.repository.interface.js'
import { Company } from '../companies/entities/company.entity.js'
import {
  IUserRepository,
  USER_REPOSITORY,
} from '../users/repositories/users.repository.interface.js'
import { UserRole } from '../users/entities/user.entity.js'

interface SeedAdmin {
  name: string
  email: string
  password: string
}


function parseSeedAdmins(raw: string | undefined): SeedAdmin[] {
  if (!raw) {
    throw new Error('SEED_ADMINS é obrigatória')
  }

  let admins: unknown

  try {
    admins = JSON.parse(raw)
  } catch {
    throw new Error('SEED_ADMINS precisa conter um JSON válido')
  }

  if (!Array.isArray(admins) || admins.length === 0) {
    throw new Error('SEED_ADMINS precisa conter pelo menos um ADMIN')
  }

  const parsedAdmins: SeedAdmin[] = admins.map(
    (admin: unknown, index: number) => {
      if (typeof admin !== 'object' || admin === null || Array.isArray(admin)) {
        throw new Error(`ADMIN na posição ${index + 1} é inválido`)
      }

      const candidate = admin as Record<string, unknown>

      if (
        typeof candidate.name !== 'string' ||
        !candidate.name.trim() ||
        typeof candidate.email !== 'string' ||
        !candidate.email.trim() ||
        typeof candidate.password !== 'string' ||
        !candidate.password
      ) {
        throw new Error(
          `ADMIN na posição ${index + 1} precisa ter name, email e password válidos`,
        )
      }

      return {
        name: candidate.name.trim(),
        email: candidate.email.trim(),
        password: candidate.password,
      }
    },
  )

  const emails = parsedAdmins.map((admin) => admin.email.toLowerCase())

  if (new Set(emails).size !== emails.length) {
    throw new Error('SEED_ADMINS contém e-mails duplicados')
  }

  return parsedAdmins;
}

async function runSeed() {
  const legalName = process.env.SEED_COMPANY_LEGAL_NAME?.trim()
  const tradeName = process.env.SEED_COMPANY_TRADE_NAME?.trim()
  const cnpj = process.env.SEED_COMPANY_CNPJ?.trim()

  const superAdminName =
    process.env.SEED_SUPER_ADMIN_NAME?.trim() || 'Super Admin'
  const superAdminEmail = process.env.SEED_SUPER_ADMIN_EMAIL?.trim()
  const superAdminPassword = process.env.SEED_SUPER_ADMIN_PASSWORD

  const admins = parseSeedAdmins(process.env.SEED_ADMINS)

  if (!legalName || !tradeName || !cnpj) {
    throw new Error(
      'SEED_COMPANY_LEGAL_NAME, SEED_COMPANY_TRADE_NAME e SEED_COMPANY_CNPJ são obrigatórias',
    )
  }

  if (!superAdminEmail || !superAdminPassword) {
    throw new Error(
      'SEED_SUPER_ADMIN_EMAIL e SEED_SUPER_ADMIN_PASSWORD são obrigatórias',
    )
  }

  if (
    admins.some(
      (admin) => admin.email.toLowerCase() === superAdminEmail.toLowerCase(),
    )
  ) {
    throw new Error(
      'O e-mail do SUPER_ADMIN não pode ser igual ao de um ADMIN',
    )
  }

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['log', 'error', 'warn'],
  })

  let companyId: string | undefined
  const createdAdmins: string[] = []
  let superAdminCreated = false
  let currentStep = 'inicialização'

  try {
    currentStep = 'resolver repositórios'

    const companyRepo = app.get<ICompanyRepository>(COMPANY_REPOSITORY)
    const userRepo = app.get<IUserRepository>(USER_REPOSITORY)

    currentStep = 'buscar ou criar company'

    const existingCompanies = await companyRepo.findAll()

    let company = existingCompanies.find((item) => item.cnpj === cnpj)

    if (!company) {
      company = await companyRepo.create(
        new Company({
          legalName,
          tradeName,
          cnpj,
          active: true,
        }),
      )

      console.log(`Company criada: ${company.id} (${cnpj})`)
    } else {
      console.log(
        `Company já existente reaproveitada: ${company.id} (${cnpj})`,
      )
    }

    companyId = company.id

    currentStep = 'verificar/criar ADMINs'

    for (const admin of admins) {
      currentStep = `verificar/criar ADMIN (${admin.email})`

      const existingAdmin = await userRepo.findByEmail(admin.email)

      if (existingAdmin) {
        console.log(`Usuário ADMIN já existente mantido: ${admin.email}`)
        continue
      }

      const passwordHash = await bcryptjs.hash(admin.password, 10)

      await userRepo.create({
        name: admin.name,
        email: admin.email,
        passwordHash,
        role: UserRole.ADMIN,
        companyId: company.id,
        active: true,
      })

      createdAdmins.push(admin.email)

      console.log(`Usuário ADMIN criado: ${admin.email}`)
    }

    currentStep = `verificar/criar SUPER_ADMIN (${superAdminEmail})`

    const existingSuperAdmin = await userRepo.findByEmail(superAdminEmail)

    if (!existingSuperAdmin) {
      const passwordHash = await bcryptjs.hash(superAdminPassword, 10)

      await userRepo.create({
        name: superAdminName,
        email: superAdminEmail,
        passwordHash,
        role: UserRole.SUPER_ADMIN,
        companyId: company.id,
        active: true,
      })

      superAdminCreated = true

      console.log(`Usuário SUPER_ADMIN criado: ${superAdminEmail}`)
    } else {
      console.log(
        `Usuário SUPER_ADMIN já existente mantido: ${superAdminEmail}`,
      )
    }

    console.log('Seed concluída:', {
      companyId: company.id,
      adminsCreated: createdAdmins.length,
      adminsAlreadyExisting: admins.length - createdAdmins.length,
      superAdminCreated,
    })
  } catch (error) {
    console.error(`Falha durante a seed na etapa: ${currentStep}`)

    console.error('Resumo do que foi criado nesta execução:', {
      companyId: companyId ?? null,
      adminsCreated: createdAdmins,
      superAdminCreated,
    })

    throw error
  } finally {
    await app.close()
  }
}

runSeed().catch((error) => {
  console.error('Erro ao executar seed:', error)
  process.exit(1)
})
