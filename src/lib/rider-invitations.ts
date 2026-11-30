import "server-only";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { z } from "zod";
import { getDatabase } from "./db";
import { refreshDispatch, withDispatch } from "./rider-dispatch";
import { sendRiderInvitation } from "./verification-email.mjs";

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export async function inviteRider(id: string | null, name: string, email: string) {
  if (!id && (!z.email().max(254).safeParse(email).success || name.length < 2 || name.length > 100)) {
    return "Enter the rider’s name and a valid email address.";
  }
  if (!id && email === process.env.OWNER_EMAIL?.trim().toLowerCase()) return "Use a separate email address for the rider.";
  const token = randomBytes(32).toString("base64url");
  const digest = hash(token);
  const rider = await withDispatch(async db => {
    const result = id
      ? await db.query<{email:string}>(`UPDATE dispatch_riders SET invite_hash=$2,
          invite_expires_at=clock_timestamp()+interval '24 hours'
          WHERE id=$1 AND user_id IS NULL AND enabled
            AND NOT EXISTS (SELECT 1 FROM "user" u WHERE lower(u.email)=dispatch_riders.email)
          RETURNING email`, [id,digest])
      : await db.query<{email:string}>(`INSERT INTO dispatch_riders(name,email,invite_hash,invite_expires_at)
          SELECT $1,$2,$3,clock_timestamp()+interval '24 hours'
          WHERE NOT EXISTS (SELECT 1 FROM "user" WHERE lower(email)=$2)
          ON CONFLICT (email) DO NOTHING RETURNING email`, [name,email,digest]);
    return result.rows[0];
  });
  if (!rider) return "This rider can’t be invited. Check the roster and whether the email already has an account.";
  const url = new URL("/rider/invite", process.env.BETTER_AUTH_URL || "http://localhost:3000");
  url.hash = new URLSearchParams({ token }).toString();
  try {
    await sendRiderInvitation(rider.email, url.href);
    return "Invitation sent. It expires in 24 hours.";
  } catch {
    await getDatabase().query("UPDATE dispatch_riders SET invite_hash=NULL,invite_expires_at=NULL WHERE invite_hash=$1", [digest]);
    return "The email couldn’t be sent. Use Resend invite to try again.";
  }
}

export async function disableRider(id: string) {
  await withDispatch(async db => {
    await db.query(`WITH disabled AS (
      UPDATE dispatch_riders SET enabled=false,online=false,invite_hash=NULL,invite_expires_at=NULL
      WHERE id=$1 RETURNING user_id
    ) DELETE FROM "session" WHERE "userId" IN (SELECT user_id FROM disabled)`, [id]);
    await refreshDispatch(db);
  });
}

const inviteLookup = `SELECT id,name,email FROM dispatch_riders
  WHERE invite_hash=$1 AND invite_expires_at > clock_timestamp() AND enabled AND user_id IS NULL`;

export async function activateRider(token: string, password: string) {
  if (!/^[\w-]{43}$/.test(token)) return "This invite is invalid or expired. Ask dispatch for a fresh link.";
  if (password.length < 12 || password.length > 128) return "Use a password with 12 to 128 characters.";
  const digest = hash(token);
  if (!(await getDatabase().query(inviteLookup, [digest])).rowCount) {
    return "This invite is invalid or expired. Ask dispatch for a fresh link.";
  }
  const credential = await hashPassword(password);
  return withDispatch(async db => {
    const {rows:[rider]} = await db.query<{id:string;name:string;email:string}>(inviteLookup,[digest]);
    if (!rider) return "This invite is invalid or expired. Ask dispatch for a fresh link.";
    const id = randomUUID();
    const created = await db.query(`INSERT INTO "user"(id,name,email,"emailVerified","createdAt","updatedAt")
      VALUES ($1,$2,$3,true,clock_timestamp(),clock_timestamp()) ON CONFLICT (email) DO NOTHING`,[id,rider.name,rider.email]);
    if (!created.rowCount) return "This email already has an account. Ask dispatch to check your invitation.";
    await db.query(`INSERT INTO "account"(id,"accountId","providerId","userId",password,"createdAt","updatedAt")
      VALUES ($1,$2,'credential',$2,$3,clock_timestamp(),clock_timestamp())`,[randomUUID(),id,credential]);
    await db.query("UPDATE dispatch_riders SET user_id=$2,invite_hash=NULL,invite_expires_at=NULL WHERE id=$1",[rider.id,id]);
    return "";
  });
}
