import type { User } from "../drizzle/schema";

export const ADMIN_GOOGLE_EMAIL = "mememood@gmail.com";

export function isAuthorizedAdmin(user: Pick<User, "email"> | null | undefined) {
  return user?.email?.trim().toLowerCase() === ADMIN_GOOGLE_EMAIL;
}
