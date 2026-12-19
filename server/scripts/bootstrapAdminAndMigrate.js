/**
 * One-time / idempotent CLI script to bootstrap the initial Administrator account
 * and migrate any legacy SavedReports (without userId) to that administrator.
 *
 * Usage (environment variables or CLI flags):
 *   ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=StrongPassword123 ADMIN_NAME="Kubera Admin" node server/scripts/bootstrapAdminAndMigrate.js
 *   OR:
 *   node server/scripts/bootstrapAdminAndMigrate.js --email admin@example.com --password StrongPassword123 --name "Kubera Admin"
 */

import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import {
  ensureAdminAccount,
  migrateLegacyReportsToAdmin,
} from '../src/services/migrationService.js';

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--email' && argv[i + 1]) args.email = argv[++i];
    else if (token === '--password' && argv[i + 1]) args.password = argv[++i];
    else if (token === '--name' && argv[i + 1]) args.name = argv[++i];
  }
  return args;
}

async function main() {
  const cli = parseArgs(process.argv.slice(2));
  let email = cli.email || process.env.ADMIN_EMAIL;
  let name = cli.name || process.env.ADMIN_NAME;
  let password = cli.password || process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    if (!input.isTTY) {
      console.error(
        'Missing admin credentials. Provide ADMIN_EMAIL and ADMIN_PASSWORD env vars or --email / --password flags.'
      );
      process.exit(1);
    }
    const rl = readline.createInterface({ input, output });
    try {
      if (!name) name = (await rl.question('Administrator Full Name [Kubera Administrator]: ')) || 'Kubera Administrator';
      if (!email) email = await rl.question('Administrator Email: ');
      if (!password) password = await rl.question('Administrator Password (min 8 chars): ');
    } finally {
      rl.close();
    }
  }

  const connected = await connectDatabase();
  if (!connected) {
    console.error('Could not connect to MongoDB Atlas. Check MONGODB_URI in .env.');
    process.exit(1);
  }

  try {
    const adminResult = await ensureAdminAccount({ name, email, password });
    console.log(
      `[Bootstrap] Admin account ${adminResult.created ? 'created' : 'verified'}: ${adminResult.user.email} (role=${adminResult.user.role}, id=${adminResult.user.id})`
    );

    const migration = await migrateLegacyReportsToAdmin(adminResult.user.id);
    console.log(
      `[Migration] Legacy reports found=${migration.legacyFound}, assigned=${migration.modifiedCount}, remainingUnassigned=${migration.remainingUnassigned}`
    );
  } finally {
    await disconnectDatabase();
  }
}

main().catch((err) => {
  console.error('[Bootstrap Error]', err.message);
  process.exit(1);
});
