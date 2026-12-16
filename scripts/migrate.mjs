import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import dotenv from "dotenv";

dotenv.config({ path: path.join(process.cwd(), ".env.local") });
dotenv.config({ path: path.join(process.cwd(), ".env") });

const dbPath =
  process.env.SQLITE_DB_PATH?.trim() ||
  path.join(process.cwd(), "data", "alkahaf-crm.db");

const migrationsDir = path.join(process.cwd(), "db", "migrations");
if (!fs.existsSync(migrationsDir)) {
  console.error(`Migrations directory not found: ${migrationsDir}`);
  process.exit(1);
}

const sqlFiles = fs
  .readdirSync(migrationsDir)
  .filter((name) => name.endsWith(".sql"))
  .sort();

if (sqlFiles.length === 0) {
  console.error(`No .sql migration files found in: ${migrationsDir}`);
  process.exit(1);
}

if (dbPath !== ":memory:") {
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

const db = new DatabaseSync(dbPath);
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");
for (const file of sqlFiles) {
  const fullPath = path.join(migrationsDir, file);
  db.exec(fs.readFileSync(fullPath, "utf8"));
  console.log(`Applied SQLite migration: ${file}`);
}

const now = new Date().toISOString();
db.prepare(
  `INSERT OR IGNORE INTO crm_settings
   (id, business_name, business_whatsapp_number, notify_in_app, notify_email, notify_owner_whatsapp, updated_at)
   VALUES ('default', 'Al Kahaf Academy', '923222597066', 1, 0, 0, ?)`,
).run(now);

console.log(`SQLite CRM migration completed at: ${dbPath}`);
db.close();
