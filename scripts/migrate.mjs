import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import dotenv from "dotenv";

dotenv.config({ path: path.join(process.cwd(), ".env.local") });
dotenv.config({ path: path.join(process.cwd(), ".env") });

const dbPath =
  process.env.SQLITE_DB_PATH?.trim() ||
  path.join(process.cwd(), "data", "alkahaf-crm.db");

const sqlPath = path.join(
  process.cwd(),
  "db",
  "migrations",
  "001_crm_and_whatsapp.sql",
);

if (!fs.existsSync(sqlPath)) {
  console.error(`Migration file not found: ${sqlPath}`);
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
db.exec(fs.readFileSync(sqlPath, "utf8"));

const now = new Date().toISOString();
db.prepare(
  `INSERT OR IGNORE INTO crm_settings
   (id, business_name, business_whatsapp_number, notify_in_app, notify_email, notify_owner_whatsapp, updated_at)
   VALUES ('default', 'Al Kahaf Academy', '923222597066', 1, 0, 0, ?)`,
).run(now);

console.log(`SQLite CRM migration completed at: ${dbPath}`);
db.close();
