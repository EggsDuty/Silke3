import { z } from "zod";

export enum Role {
  developer = 0,
  client = 1,
}

export const systemRequirements = z
  .object({
    processor: z.string().nullish(),
    RAM: z.coerce.number().int().nonnegative("RAM should be positive.").nullish(),
    graphics_card: z.string().nullish(),
    storage: z.coerce.number().int().nonnegative("Storage should be positive.").nullish(),
    disk_type: z.string().nullish()
  })

export const genre = z
  .object({
    id: z.number().int(),
    name: z.string().optional(),
  })

export const gameSchema = z
  .object({
    id: z.number().int(),
    name: z.string().max(100, "Name should be less than 100 characters.").min(1, "Game name should not empty."),
    description: z.string().optional(),
    release_date: z.string().date(),
    price: z.coerce.number().nonnegative("Price should be positive."),
    image: z.string().nullish(),
    client_visibility: z.boolean(),
    steam_id: z.number().int().nonnegative().nullish(),
    genres: z.array(genre).optional(),
    genre_ids: z.array(z.number().int()).optional(),
    system_requirements: systemRequirements.optional(),
  })

export type gameType = z.infer<typeof gameSchema>;
export const gamesSchema = z.array(gameSchema);

export const gameListItemSchema = z
  .object({
    id: z.number().int(),
    name: z.string(),
    image: z.any().nullable(),
    price: z.string(),
  });

export const gameListSchema = z.array(gameListItemSchema);
export type gameListItemType = z.infer<typeof gameListItemSchema>;

export const clientSchema = z
  .object({
    steam_code: z.string().max(30, "Steam code should be less than 30 characters.").optional(),
  })

export type clientType = z.infer<typeof clientSchema>;

export const developerSchema = z
  .object({
    developer_name: z.string().max(50, "Name should be less than 50 characters.").min(1, "Developer name should not empty."),
    description: z.string().optional(),
    country_established: z.string().max(50, "Name should be less than 50 characters.").optional(),
    established_at: z.string().date(),
    games: z.array(gameSchema).optional(),
  })

export type developerType = z.infer<typeof developerSchema>;

export const userSchema = z
  .object({
    id: z.number().int(),
    username: z.string().max(20, "Username should be less than 20 characters.").min(1, "Username should not be empty."),
    first_name: z.string().max(50, "First Name should be less than 50 characters.").optional(),
    last_name: z.string().max(50, "Last Name should be less than 50 characters.").optional(),
    email: z.string().email(),
    country: z.string().max(50, "Country should be less than 50 characters.").optional(),
    created_at: z.string().date(),
    address: z.string().max(50, "Address should be less than 50 characters.").optional(),
    post_code: z.string().max(15, "Post Code should be less than 15 characters.").optional(),
    phone_number: z.string().max(15, "Phone Number should be less than 15 characters.").optional(),
    role: z.string(),
    developer: developerSchema.optional(),
    client: clientSchema.optional(),
  })

export type userType = z.infer<typeof userSchema>;

export const userLoginSchema = z
  .object({
    email: z.string().email(),
    password: z.string()
  })

export type userLoginType = z.infer<typeof userLoginSchema>;

export const registerDeveloperSchema = z
  .object({
    ...userSchema.omit({ id: true, created_at: true, developer: true, client: true }).shape,
    password: z.string().min(1, "Password is required."),
    ...developerSchema.omit({ games: true }).shape,
  })

export type registerDeveloperType = z.infer<typeof registerDeveloperSchema>;

export const registerClientSchema = z
  .object({
    ...userSchema.omit({ id: true, created_at: true, developer: true, client: true }).shape,
    password: z.string().min(1, "Password is required."),
    ...clientSchema.shape,
  })

export type registerClientType = z.infer<typeof registerClientSchema>;


export type genreType = z.infer<typeof genre>;
export const genresSchema = z.array(genre);

export const operatingSystemSchema = z
  .object({
    name: z.string(),
    version: z.string()
  })

export type operatingSystemType = z.infer<typeof operatingSystemSchema>;
export const operatingSystemsSchema = z.array(operatingSystemSchema);


export type systemRequirementsType = z.infer<typeof systemRequirements>;

export const steamGameSchema = z
  .object({
    description: z.string(),
    genres: z.array(z.number()),
    image: z.string(),
    name: z.string(),
    price: z.number(),
    rating: z.number(),
    release_date: z.string().date(),
    requirements: z.string()
  })

export type steamGameType = z.infer<typeof steamGameSchema>;
