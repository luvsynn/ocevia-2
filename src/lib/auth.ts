import {manual} from "./ocean"
import { cookies } from "next/headers"
import { SignJWT, jwtVerify } from "jose"
import { env, isProd } from "./env"

export const SESSION_COOKIE = "ocevia_session"
const MAX_AGE = 60 * 60 * 8

export type Session = { id: string; name: string; avatar?: string }

const key = () => new TextEncoder().encode(env.authSecret())

export async function createSession(s: Session) {
  const token = await new SignJWT({ adm: true, n: s.name, a: s.avatar })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(s.id)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(key())
  const jar = await cookies()
  jar.set(SESSION_COOKIE, token, { httpOnly: true, secure: isProd, sameSite: "lax", path: "/", maxAge: MAX_AGE })
}

export async function getSession(): Promise<Session | null> {
  if (env.authSecret().length < 32) return null
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] })
    if (payload.adm !== true || !payload.sub) return null
    if(!(await manual(payload.sub)))return null
    return { id: payload.sub, name: String(payload.n ?? "Admin"), avatar: payload.a ? String(payload.a) : undefined }
  } catch {
    return null
  }
}

export async function destroySession() {
  (await cookies()).set(SESSION_COOKIE, "", { httpOnly: true, secure: isProd, sameSite: "lax", path: "/", maxAge: 0 })
}
