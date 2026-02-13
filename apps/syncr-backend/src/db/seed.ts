/**
 * Main seed script — runs all seeders in order.
 *
 * Usage:
 *   npx tsx apps/syncr-backend/src/db/seed.ts
 *
 * Add new seeders to the `seeders` array below.
 */
import 'dotenv/config';
import { seedAdmin } from './seeders/admin';

const seeders: { name: string; run: () => Promise<void> }[] = [
  { name: 'admin', run: seedAdmin },
  // Add new seeders here, e.g.:
  // { name: 'demo-todos', run: seedDemoTodos },
];

async function main() {
  for (const seeder of seeders) {
    console.log(`[seed] Running "${seeder.name}"...`);
    await seeder.run();
    console.log(`[seed] "${seeder.name}" done.`);
  }
  console.log('[seed] All seeders complete.');
  process.exit(0);
}

main().catch((err) => {
  console.error('[seed] Failed:', err);
  process.exit(1);
});
