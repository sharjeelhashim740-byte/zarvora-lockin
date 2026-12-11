// Support tool: give an account Pro for a number of days (e.g. a refund fix or a gift).
//   DB_PATH=./data/lockin.db node server/admin.mjs grant someone@example.com 31
import { createLockinServer } from './app.mjs';

const [command, email, days = '31'] = process.argv.slice(2);
if (command !== 'grant' || !email) {
  console.log('Usage: node server/admin.mjs grant <email> [days]');
  process.exit(1);
}
const { grantPro, db } = createLockinServer({ dbPath: process.env.DB_PATH || 'data/lockin.db' });
const result = grantPro(email, { source: 'manual', days: Number(days) });
console.log(`Pro until ${result.plan.expiresAt} for ${result.email}`);
db.close();
