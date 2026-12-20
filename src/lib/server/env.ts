import { z } from "zod";

// Server-only environment validation.
// Values come from website/.env or from environment variables set by the host.
// Keep secrets non-`NEXT_PUBLIC_` so they are never exposed to the browser.
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  // Base URL for the existing Express backend.
  API_BASE_URL: z.string().url(),

  // httpOnly cookie names for refresh/access tokens.
  AUTH_REFRESH_TOKEN_COOKIE_NAME: z.string().min(1),
  AUTH_ACCESS_TOKEN_COOKIE_NAME: z.string().min(1),
  AUTH_REMEMBER_ME_COOKIE_NAME: z.string().min(1),

  // Cookie policy.
  COOKIE_SAMESITE: z.enum(["lax", "strict", "none"]),
});

export type Env = z.infer<typeof envSchema>;

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  throw new Error(
    `Invalid website environment configuration. Set the required variables in website/.env. ${details}`,
  );
}

export const env: Env = parsed.data;

export const cookieSecurity = {
  // `secure` must be `true` on production; browsers reject `SameSite=None` cookies without `Secure`.
  secure: env.NODE_ENV === "production",
};
