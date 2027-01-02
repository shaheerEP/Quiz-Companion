import { cookies } from "next/headers";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import connectToDatabase from "@/lib/db";

type Identity = { role: string; id?: string; teacherId?: string; name?: string; username?: string };
type Purpose = "session" | "login" | "manners" | "report";
const week = 7 * 86400;
let cachedKey: string | undefined;

// Share a random signing key across deployments and serverless instances.
async function key() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (cachedKey) return cachedKey;
  const db = await connectToDatabase();
  const keys = db.connection.collection<{ _id: string; value: string }>("private_keys");
  const record = await keys.findOneAndUpdate({ _id: "sessions" },
    { $setOnInsert: { value: randomBytes(32).toString("hex") } },
    { upsert: true, returnDocument: "after" });
  if (!record) throw new Error("Session key unavailable");
  cachedKey = record.value;
  return record.value;
}
async function sign(purpose: Purpose, body: string) {
  return createHmac("sha256", await key()).update(purpose + "." + body).digest();
}
export async function issueToken(purpose: Purpose, identity: Identity, seconds = week) {
  const body = Buffer.from(JSON.stringify({ identity, expires: Date.now() + seconds * 1000 })).toString("base64url");
  return body + "." + (await sign(purpose, body)).toString("base64url");
}
export async function verifyToken(purpose: Purpose, token?: string | null): Promise<Identity | null> {
  if (!token || typeof token !== "string" || token.length > 4096) return null;
  const [body, signature, extra] = token.split(".");
  if (!body || !signature || extra !== undefined) return null;
  const supplied = Buffer.from(signature, "base64url");
  if (supplied.length !== 32 || !timingSafeEqual(supplied, await sign(purpose, body))) return null;
  const data = JSON.parse(Buffer.from(body, "base64url").toString());
  return data.expires > Date.now() ? data.identity : null;
}
export async function startSession(identity: Identity) {
  (await cookies()).set("auth_session", await issueToken("session", identity), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: week
  });
}
export async function getSession() {
  return verifyToken("session", (await cookies()).get("auth_session")?.value);
}
export async function getTeacherId(teacherOnly = false) {
  const session = await getSession();
  if (!session || (teacherOnly && session.role !== "teacher")) return null;
  return session.teacherId ?? null;
}
