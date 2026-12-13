import "server-only";
import { z } from "zod";

// Schema = "contractul" pentru variabilele de mediu de care are nevoie aplicația.
const envSchema = z.object({
  DATABASE_URL: z
    .string()
    .regex(/^postgres(ql)?:\/\//, "trebuie să înceapă cu postgresql://"),

  // --- T3: Better Auth ---
  // Cheia cu care Better Auth semnează/criptează cookie-urile de sesiune.
  BETTER_AUTH_SECRET: z.string().min(32, "minim 32 de caractere (generează-l cu crypto.randomBytes)"),
  // URL-ul de bază al aplicației: http://localhost:3000 local, URL-ul Vercel în prod.
  BETTER_AUTH_URL: z.url("trebuie să fie un URL complet, ex. http://localhost:3000"),
  // Din GitHub → Settings → Developer settings → OAuth Apps.
  GITHUB_CLIENT_ID: z.string().min(1, "lipsește"),
  GITHUB_CLIENT_SECRET: z.string().min(1, "lipsește"),
});

// safeParse nu aruncă eroare; ne întoarce { success, data } sau { success, error }.
const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const problems = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");
  throw new Error(`❌ Variabile de mediu invalide:\n${problems}\nVerifică .env.local (sau setările Vercel).`);
}

// De aici încolo folosim `env.DATABASE_URL`, nu `process.env.DATABASE_URL`.
export const env = parsed.data;