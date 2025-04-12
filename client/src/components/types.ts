import { z } from "zod";

export const gameSchema = z
  .object({
    id: z.number().int(),
    name: z.string().max(100, "Name should be less than 100 characters."),
    description: z.string().optional(),
    release_date: z.string().date(),
    price: z.coerce.number().nonnegative("Price should be greater than 0"),
    image: z.any().optional(),
    client_visibility: z.boolean(),
    steam_id: z.number().int().nonnegative(),
  })

export type gameType = z.infer<typeof gameSchema>;