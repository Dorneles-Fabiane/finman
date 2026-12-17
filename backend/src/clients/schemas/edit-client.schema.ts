import z from "zod";
import { createClientSchema } from "./create-client.schema.js";

export const editClientSchema = createClientSchema.partial()

export type EditClientDto = z.infer<typeof editClientSchema>