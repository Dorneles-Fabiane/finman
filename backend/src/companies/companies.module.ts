import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { CompanyModel, CompanySchema } from "./models/company.model.js";
import { COMPANY_REPOSITORY } from "./repositories/companies.repository.interface.js";
import { CompanyRepository } from "./repositories/companies.repository.js";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CompanyModel.name, schema: CompanySchema }
    ])
  ],
  providers: [
    {
      provide: COMPANY_REPOSITORY,
      useClass: CompanyRepository
    }
  ],
  exports: [COMPANY_REPOSITORY]
})

export class CompaniesModule {}