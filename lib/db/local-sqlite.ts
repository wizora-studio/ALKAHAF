import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { runSqliteMigrations } from "./migrate";

const globalForSqlite = globalThis as unknown as {
  __alkahafSqliteDb?: DatabaseSync;
  __alkahafSqliteDbPath?: string;
};

export function resolveSqliteDbPath(): string {
  const custom = process.env.SQLITE_DB_PATH?.trim();
  if (custom) {
    return custom;
  }
  return path.join(process.cwd(), "data", "alkahaf-crm.db");
}

export function getSqliteDb(): DatabaseSync {
  if (
    !process.env.SQLITE_DB_PATH?.trim() &&
    (process.env.VERCEL === "1" || process.cwd().startsWith("/var/task"))
  ) {
    throw new Error(
      "Supabase database is not configured on Vercel. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables and run supabase/migrations/001_crm_and_whatsapp.sql.",
    );
  }

  const targetPath = resolveSqliteDbPath();

  if (
    globalForSqlite.__alkahafSqliteDb &&
    globalForSqlite.__alkahafSqliteDbPath === targetPath
  ) {
    return globalForSqlite.__alkahafSqliteDb;
  }

  if (globalForSqlite.__alkahafSqliteDb) {
    try {
      globalForSqlite.__alkahafSqliteDb.close();
    } catch {
      // Ignore already closed handles during test resets.
    }
  }

  if (targetPath !== ":memory:") {
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new DatabaseSync(targetPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA synchronous = NORMAL;");
  db.exec("PRAGMA busy_timeout = 5000;");
  db.exec("PRAGMA temp_store = MEMORY;");
  db.exec("PRAGMA cache_size = -16000;");
  db.exec("PRAGMA foreign_keys = ON;");
  runSqliteMigrations(db);

  globalForSqlite.__alkahafSqliteDb = db;
  globalForSqlite.__alkahafSqliteDbPath = targetPath;
  return db;
}

export function closeSqliteDb(): void {
  if (globalForSqlite.__alkahafSqliteDb) {
    try {
      globalForSqlite.__alkahafSqliteDb.close();
    } catch {
      // ignore
    }
    globalForSqlite.__alkahafSqliteDb = undefined;
    globalForSqlite.__alkahafSqliteDbPath = undefined;
  }
}
