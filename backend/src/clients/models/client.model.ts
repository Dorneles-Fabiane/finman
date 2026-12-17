import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"
import { CompanyModel } from "../../companies/models/company.model.js"
import { HydratedDocument } from "mongoose"
import { Address, AddressSchema } from "./address.model.js"

export type ClientDocument = HydratedDocument<ClientModel> & {
  createdAt?: Date
  updatedAt?: Date
}

@Schema({ collection: "clients", timestamps: true })
export class ClientModel {
  @Prop({ type: String, required: true })
  name: string

  @Prop({ type: AddressSchema })
  address?: Address

  @Prop({ type: String })
  phone?: string

  @Prop({ type: String })
  email?: string

  @Prop({ type: Boolean, default: true })
  isLead: boolean

  @Prop({ type: String, required: true, ref: CompanyModel.name })
  companyId: string

  @Prop({ type: String })
  notes?: string
}

export const ClientSchema = SchemaFactory.createForClass(ClientModel)