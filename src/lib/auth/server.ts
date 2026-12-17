import "server-only";
import { createNeonAuth } from "@neon/auth/next/server";

// Real login accounts (Neon Auth). Secrets are read only from the environment.
export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! },
});
