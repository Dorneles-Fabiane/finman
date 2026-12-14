import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { ClientModel, ClientSchema } from "./models/client.model.js";
import { ClientsController } from "./clients.controller.js";
import { ClientsService } from "./clients.service.js";
import { CLIENT_REPOSITORY } from "./repositories/clients.repository.interface.js";
import { ClientsRepository } from "./repositories/clients.repository.js";
import { UsersModule } from "../users/users.module.js";
import { AuthModule } from "../auth/auth.module.js";

@Module({
  imports: [
    MongooseModule.forFeature([{ name: ClientModel.name, schema: ClientSchema }]),
    UsersModule,
    AuthModule
  ],
  controllers: [ClientsController],
  providers: [
    ClientsService,
    {
      provide: CLIENT_REPOSITORY,
      useClass: ClientsRepository
    }
  ],
  exports: [ClientsModule]
})

export class ClientsModule {}