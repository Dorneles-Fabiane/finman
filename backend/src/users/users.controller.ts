import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { UsersService } from "./users.service.js";
import { type JwtPayload, CurrentUser } from "../auth/decorators/current-user.decorator.js";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard.js";
import { ZodValidationPipe } from "../shared/pipes.js";
import { type CreateUserDto, createUserSchema } from "./schemas/create-user.schema.js";
import { RolesGuard } from "../auth/guards/roles.guard.js";
import { Roles } from "../auth/decorators/roles.decorator.js";
import { UserRole } from "./entities/user.entity.js";
import { type EditUserDto, editUserSchema } from "./schemas/edit-user.schema.js";

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  getMe(@CurrentUser() user: JwtPayload) {
    return this.usersService.findById(user.sub);
  }

  @UseGuards(RolesGuard)
  @Roles([UserRole.ADMIN, UserRole.SUPER_ADMIN])
  @Post()
  async create(@Body(new ZodValidationPipe(createUserSchema)) createUserDto: CreateUserDto, @CurrentUser() user: JwtPayload) {
    return this.usersService.createTeamMember(createUserDto, user.sub)
  }

  @UseGuards(RolesGuard)
  @Roles([UserRole.ADMIN, UserRole.SUPER_ADMIN])
  @Get()
  async getUsers(@CurrentUser() user: JwtPayload) {
    return this.usersService.findAllByCompany(user.sub)
  }

  @UseGuards(RolesGuard)
  @Roles([UserRole.ADMIN, UserRole.SUPER_ADMIN])
  @Patch(':id')
  async patchUser(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(editUserSchema)) editUserDto: EditUserDto,
    @CurrentUser() user: JwtPayload
  ) {
    return this.usersService.edit(id, editUserDto, user.sub)
  }

  @UseGuards(RolesGuard)
  @Roles([UserRole.ADMIN, UserRole.SUPER_ADMIN])
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async deleteUser(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.usersService.delete(id, user.sub)
  }
}