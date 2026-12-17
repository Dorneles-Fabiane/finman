import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js'
import { RolesGuard } from '../auth/guards/roles.guard.js'
import { Roles } from '../auth/decorators/roles.decorator.js'
import { ZodValidationPipe } from '../shared/pipes.js'
import { ClientsService } from './clients.service.js'
import { type JwtPayload, CurrentUser } from '../auth/decorators/current-user.decorator.js'
import { type CreateClientDto, createClientSchema } from './schemas/create-client.schema.js'
import { type EditClientDto, editClientSchema } from './schemas/edit-client.schema.js'
import { UserRole } from '../users/entities/user.entity.js'

@UseGuards(JwtAuthGuard)
@Controller('clients')
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @Post()
  async create(
    @Body(new ZodValidationPipe(createClientSchema))
    dto: CreateClientDto,
    @CurrentUser() user: JwtPayload
  ) {
    return this.clientsService.create(dto, user.sub)
  }

  @Get(':id')
  async findById(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.clientsService.findById(id, user.sub)
  }

  @Get()
  async findAll(@CurrentUser() user: JwtPayload) {
    return this.clientsService.findAll(user.sub)
  }

  @Patch(':id')
  async edit(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(editClientSchema)) editClientDto: EditClientDto,
    @CurrentUser() user: JwtPayload
  ) {
    return this.clientsService.edit(id, editClientDto, user.sub)
  }

  @UseGuards(RolesGuard)
  @Roles([UserRole.ADMIN, UserRole.SUPER_ADMIN])
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async delete(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.clientsService.delete(id, user.sub)
  }
}