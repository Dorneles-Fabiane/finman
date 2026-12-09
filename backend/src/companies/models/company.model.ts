import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type CompanyDocument = HydratedDocument<CompanyModel> & {
  createdAt?: Date;
  updatedAt?: Date;
};

@Schema({ collection: 'companies', timestamps: true })
export class CompanyModel {
  @Prop({ type: String, required: true, trim: true })
  legalName: string;

  @Prop({ type: String, trim: true })
  tradeName?: string;

  @Prop({ type: String, required: true, trim: true, unique: true })
  cnpj: string;

  @Prop({ type: Boolean, required: true, default: true })
  active: boolean;
}

export const CompanySchema = SchemaFactory.createForClass(CompanyModel);