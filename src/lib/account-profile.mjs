export async function getAccountProfile(database, userId) {
  const { rows } = await database.query(`
    SELECT CASE
      WHEN EXISTS (SELECT 1 FROM dispatch_riders r WHERE r.user_id=u.id)
        THEN (SELECT CASE WHEN r.enabled THEN 'rider' ELSE 'rider-disabled' END FROM dispatch_riders r WHERE r.user_id=u.id)
      WHEN lower(u.email) = $2 AND EXISTS (SELECT 1 FROM dispatch_owner_access WHERE user_id=u.id) THEN 'admin'
      WHEN u."accountType" = 'customer' AND NOT EXISTS (SELECT 1 FROM vendors WHERE account_user_id=u.id) THEN 'client'
      ELSE 'vendor'
    END AS profile
    FROM "user" u WHERE u.id=$1
  `, [userId, process.env.OWNER_EMAIL?.trim().toLowerCase() || null]);
  return rows[0]?.profile ?? null;
}
