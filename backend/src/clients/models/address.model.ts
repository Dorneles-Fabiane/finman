import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose"

@Schema({ _id: false })
export class Address {
  @Prop({ type: String })
  zipCode?: string

  @Prop({ type: String })
  street?: string

  @Prop({ type: String })
  number?: string

  @Prop({ type: String })
  complement?: string

  @Prop({ type: String })
  neighborhood?: string

  @Prop({ type: String })
  city?: string

  @Prop({ type: String })
  state?: string
}

export const AddressSchema = SchemaFactory.createForClass(Address)
