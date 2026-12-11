import { sql } from "drizzle-orm";
import { db } from "@/db";
import { env } from "@/lib/env";

export type BootstrapUser = {
  id: string;
  email: string;
};

type InitialCenter = {
  id: string;
  code: string;
  name: string;
};

export async function ensureInitialOwner(user: BootstrapUser) {
  if (!env.INITIAL_OWNER_EMAIL || user.email.toLowerCase() !== env.INITIAL_OWNER_EMAIL) {
    return null;
  }

  // One PostgreSQL statement is atomic, including on the Neon HTTP driver.
  // An existing center is never a reason to grant or restore privileges.
  const result = await db.execute<InitialCenter>(sql`
    WITH owner_role AS (
      SELECT id FROM app.role WHERE key = 'owner'
    ), new_center AS (
      INSERT INTO app.center (code, name)
      SELECT ${env.INITIAL_CENTER_CODE}, ${env.INITIAL_CENTER_NAME}
      FROM owner_role
      ON CONFLICT (code) DO NOTHING
      RETURNING id, code, name
    ), new_membership AS (
      INSERT INTO app.membership (center_id, user_id, status)
      SELECT id, ${user.id}, 'active' FROM new_center
      RETURNING id
    ), granted_role AS (
      INSERT INTO app.membership_role (membership_id, role_id)
      SELECT new_membership.id, owner_role.id
      FROM new_membership CROSS JOIN owner_role
      RETURNING membership_id
    )
    SELECT new_center.id, new_center.code, new_center.name
    FROM new_center CROSS JOIN granted_role
  `);

  return result.rows[0] ?? null;
}
