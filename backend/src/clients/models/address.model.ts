import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"

@Schema({ _id: false })
export class Address {
  @Prop({ type: String, default: null })
  zipCode: string | null

  @Prop({ type: String, default: null })
  street: string | null

  @Prop({ type: String, default: null })
  number: string | null

  @Prop({ type: String, default: null })
  complement: string | null

  @Prop({ type: String, default: null })
  neighborhood: string | null

  @Prop({ type: String, default: null })
  city: string | null

  @Prop({ type: String, default: null })
  state: string | null
}

export const AddressSchema = SchemaFactory.createForClass(Address)
