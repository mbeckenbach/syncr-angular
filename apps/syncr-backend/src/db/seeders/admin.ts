/**
 * Seeds the admin user using SEED_ADMIN_* env vars.
 * Idempotent — safe to run multiple times.
 */
import { eq } from 'drizzle-orm';
import { db } from '../index';
import * as schema from '../schema';
import { auth } from '../../auth/auth';

export async function seedAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL!;
  const password = process.env.SEED_ADMIN_PASSWORD!;
  const name = process.env.SEED_ADMIN_NAME!;

  const [existing] = await db
    .select()
    .from(schema.user)
    .where(eq(schema.user.email, email));

  if (existing) {
    await db
      .update(schema.user)
      .set({ role: 'admin' })
      .where(eq(schema.user.id, existing.id));
    console.log(`  ${email} already exists, ensured admin role.`);
    return;
  }

  const result = await auth.api.signUpEmail({
    body: { name, email, password },
  });

  if (!result?.user) {
    throw new Error(`Failed to create admin user: ${JSON.stringify(result)}`);
  }

  await db
    .update(schema.user)
    .set({ role: 'admin' })
    .where(eq(schema.user.id, result.user.id));

  console.log(`  Created ${email} / ${password}`);
}
