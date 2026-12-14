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

async function runSeed() {
  const legalName = process.env.SEED_COMPANY_LEGAL_NAME
  const tradeName = process.env.SEED_COMPANY_TRADE_NAME
  const cnpj = process.env.SEED_COMPANY_CNPJ

  const adminName = process.env.SEED_ADMIN_NAME ?? 'Admin Inicial'
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'admin@empresa.com'
  const adminPassword = process.env.SEED_ADMIN_PASSWORD

  const superAdminName = process.env.SEED_SUPER_ADMIN_NAME ?? 'Super Admin'
  const superAdminEmail = process.env.SEED_SUPER_ADMIN_EMAIL
  const superAdminPassword = process.env.SEED_SUPER_ADMIN_PASSWORD

  if (!legalName || !tradeName || !cnpj) {
    throw new Error(
      'SEED_COMPANY_LEGAL_NAME, SEED_COMPANY_TRADE_NAME e SEED_COMPANY_CNPJ são obrigatórias',
    )
  }

  if (!adminPassword) {
    throw new Error(
      'SEED_ADMIN_PASSWORD é obrigatória para criar o usuário ADMIN inicial',
    )
  }

  if (!superAdminEmail || !superAdminPassword) {
    throw new Error(
      'SEED_SUPER_ADMIN_EMAIL e SEED_SUPER_ADMIN_PASSWORD são obrigatórias para criar o SUPER_ADMIN inicial',
    )
  }

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['log', 'error', 'warn'],
  })

  let companyId: string | undefined
  let adminCreated = false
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
      console.log(`Company já existente reaproveitada: ${company.id} (${cnpj})`)
    }
    companyId = company.id

    currentStep = `verificar/criar ADMIN (${adminEmail})`
    const existingAdmin = await userRepo.findByEmail(adminEmail)
    if (!existingAdmin) {
      const adminPasswordHash = await bcryptjs.hash(adminPassword, 10)
      await userRepo.create({
        name: adminName,
        email: adminEmail,
        passwordHash: adminPasswordHash,
        role: UserRole.ADMIN,
        companyId: company.id,
        active: true,
      })
      adminCreated = true
      console.log(`Usuário ADMIN criado: ${adminEmail}`)
    } else {
      console.log(`Usuário ADMIN já existente mantido: ${adminEmail}`)
    }

    currentStep = `verificar/criar SUPER_ADMIN (${superAdminEmail})`
    const existingSuperAdmin = await userRepo.findByEmail(superAdminEmail)
    if (!existingSuperAdmin) {
      const superAdminPasswordHash = await bcryptjs.hash(superAdminPassword, 10)
      await userRepo.create({
        name: superAdminName,
        email: superAdminEmail,
        passwordHash: superAdminPasswordHash,
        role: UserRole.SUPER_ADMIN,
        companyId: company.id,
        active: true,
      })
      superAdminCreated = true
      console.log(`Usuário SUPER_ADMIN criado: ${superAdminEmail}`)
    } else {
      console.log(`Usuário SUPER_ADMIN já existente mantido: ${superAdminEmail}`)
    }

    console.log(
      `Seed concluída para company (${company.id}), ADMIN (${adminEmail}) e SUPER_ADMIN (${superAdminEmail}).`,
    )
  } catch (error) {
    console.error(`Falha durante a seed na etapa: ${currentStep}`)
    console.error('Resumo do que foi criado nesta execução:', {
      companyId: companyId ?? null,
      adminCreated,
      adminEmail,
      superAdminCreated,
      superAdminEmail,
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