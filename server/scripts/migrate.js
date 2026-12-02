const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

async function runMigrations() {
  if (!process.env.DATABASE_URL) {
    console.log('ℹ️ No DATABASE_URL configured. Skipping PostgreSQL migration (in-memory fallback active).');
    process.exit(0);
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL.includes('neon') ? { rejectUnauthorized: false } : false
  });

  const migrationsDir = path.resolve(__dirname, '../../database/migrations');
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  try {
    for (const file of files) {
      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      console.log(`Running migration: ${file}...`);
      await pool.query(sql);
      console.log(`✅ Completed migration: ${file}`);
    }
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

runMigrations();
