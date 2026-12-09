import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { UserRole } from '../entities/user.entity.js';
import { HydratedDocument } from 'mongoose';
import { CompanyModel } from '../../companies/models/company.model.js';

export type UserDocument = HydratedDocument<UserModel> & {
  createdAt?: Date
  updatedAt?: Date
};

@Schema({ collection: 'users', timestamps: true })
export class UserModel {
  @Prop({ type: String, required: true, trim: true })
  name: string;

  @Prop({ type: String, required: true, unique: true })
  email: string;

  @Prop({ type: String, required: true, select: false })
  passwordHash: string;

  @Prop({
    type: String,
    required: true,
    enum: Object.values(UserRole),
  })
  role: UserRole;

  //Débito técnico - adicionar ref após criação da company
  @Prop({ type: String, required: true })
  companyId: string;

  @Prop({ type: Boolean, required: true, default: true })
  active: boolean;
}

export const UserSchema = SchemaFactory.createForClass(UserModel);