import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { env } from "@/lib/env";

// Instanța Better Auth folosită pe server (route handler, Server Components, Server Actions).
export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,

  // Better Auth își ține user-ii, sesiunile și conturile OAuth în Postgres, prin Drizzle.
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),

  // Login doar cu GitHub (fără email + parolă).
  socialProviders: {
    github: {
      clientId: env.GITHUB_CLIENT_ID,
      clientSecret: env.GITHUB_CLIENT_SECRET,
    },
  },

  // Permite ca Server Actions să seteze cookie-ul de sesiune. Trebuie să fie ULTIMUL plugin.
  plugins: [nextCookies()],
});
