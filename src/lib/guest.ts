import { cookies } from "next/headers";

const COOKIE = "guest_id";
const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export async function getGuestId() {
  const id = (await cookies()).get(COOKIE)?.value;
  return id && uuid.test(id) ? id : undefined;
}

/** Only callable from server actions, since it may set the cookie. */
export async function ensureGuestId() {
  const existing = await getGuestId();
  if (existing) return existing;

  const id = crypto.randomUUID();
  (await cookies()).set(COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
  });
  return id;
}
