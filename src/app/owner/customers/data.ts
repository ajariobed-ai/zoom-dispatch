import "server-only";
import { getDatabase } from "@/lib/db";

type Customer = { id: string; name: string; email: string };
const clients = `
  FROM "user" u
  WHERE u."accountType" = 'customer'
    AND NOT EXISTS (SELECT 1 FROM vendors v WHERE v.account_user_id = u.id)
    AND NOT EXISTS (SELECT 1 FROM dispatch_owner_access a WHERE a.user_id = u.id)
`;

export async function listCustomers(offset: number) {
  return (await getDatabase().query<Customer>(
    `SELECT u.id, u.name, u.email ${clients} ORDER BY lower(u.name), u.id LIMIT 26 OFFSET $1`, [offset]
  )).rows;
}

export async function findCustomer(id: string) {
  return (await getDatabase().query<Customer>(
    `SELECT u.id, u.name, u.email ${clients} AND u.id = $1`, [id]
  )).rows[0];
}
