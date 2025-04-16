import { z } from "zod";

export const gameSchema = z
  .object({
    id: z.number().int(),
    name: z.string().max(100, "Name should be less than 100 characters.").min(1, "Game name should not empty."),
    description: z.string().optional(),
    release_date: z.string().date(),
    price: z.coerce.number().nonnegative("Price should be positive."),
    image: z.any().optional(),
    client_visibility: z.boolean(),
    steam_id: z.number().int().nonnegative().nullish(),
  })

export type gameType = z.infer<typeof gameSchema>;

export const developerSchema = z
  .object({
    id: z.number().int(),
    developer_name: z.string().max(50, "Name should be less than 50 characters.").min(1, "Developer name should not empty."),
    description: z.string().optional(),
    country_established: z.string().max(50, "Name should be less than 50 characters.").min(1, "Developer name should not empty.").optional(),
    established_at: z.string().date(),
  })

export type developerType = z.infer<typeof developerSchema>;