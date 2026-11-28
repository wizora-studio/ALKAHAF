import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { DatabaseSync } from "node:sqlite";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config({ path: path.join(process.cwd(), ".env.local") });
dotenv.config({ path: path.join(process.cwd(), ".env") });

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : "true";
      args[key] = val;
      if (val !== "true") i += 1;
    }
  }
  return args;
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = await new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 }, (err, key) => {
      if (err) reject(err);
      else resolve(key);
    });
  });
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

async function main() {
  const cli = parseArgs(process.argv.slice(2));
  let email = (cli.email || "").trim().toLowerCase();
  let name = (cli.name || "").trim();
  let password = cli.password || "";
  const role = cli.role === "admin" ? "admin" : "super_admin";

  if (!email || !name || !password) {
    const rl = readline.createInterface({ input, output });
    try {
      if (!email) {
        email = (await rl.question("Admin Email: ")).trim().toLowerCase();
      }
      if (!name) {
        name = (await rl.question("Admin Full Name [Al Kahaf Admin]: ")).trim() || "Al Kahaf Admin";
      }
      if (!password) {
        password = (await rl.question("Admin Password (min 8 chars): ")).trim();
      }
    } finally {
      rl.close();
    }
  }

  if (!email || !email.includes("@")) {
    console.error("Valid email is required.");
    process.exit(1);
  }
  if (!password || password.length < 8) {
    console.error("Password must be at least 8 characters.");
    process.exit(1);
  }

  const passwordHash = await hashPassword(password);
  const now = new Date().toISOString();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (supabaseUrl && serviceKey && process.env.ALKAHAF_FORCE_SQLITE !== "1") {
    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: existing, error: fetchErr } = await supabase
      .from("admin_users")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (fetchErr) {
      console.error(
        "Failed querying Supabase admin_users table. Did you run supabase/migrations/001_crm_and_whatsapp.sql?",
        fetchErr.message,
      );
      process.exit(1);
    }

    if (existing) {
      const { error: updErr } = await supabase
        .from("admin_users")
        .update({
          name,
          password_hash: passwordHash,
          role,
          is_active: true,
          updated_at: now,
        })
        .eq("id", existing.id);
      if (updErr) {
        console.error("Failed updating Supabase admin_users row:", updErr.message);
        process.exit(1);
      }
      console.log(`Updated Supabase admin user: ${email} (${role})`);
    } else {
      const { error: insErr } = await supabase.from("admin_users").insert({
        id: crypto.randomUUID(),
        email,
        name,
        password_hash: passwordHash,
        role,
        is_active: true,
        created_at: now,
        updated_at: now,
      });
      if (insErr) {
        console.error("Failed creating Supabase admin_users row:", insErr.message);
        process.exit(1);
      }
      console.log(`Created Supabase admin user: ${email} (${role})`);
    }
    return;
  }

  const dbPath =
    process.env.SQLITE_DB_PATH?.trim() ||
    path.join(process.cwd(), "data", "alkahaf-crm.db");
  const sqlPath = path.join(
    process.cwd(),
    "db",
    "migrations",
    "001_crm_and_whatsapp.sql",
  );

  if (dbPath !== ":memory:") {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA foreign_keys = ON;");
  if (fs.existsSync(sqlPath)) {
    db.exec(fs.readFileSync(sqlPath, "utf8"));
  }

  const existing = db
    .prepare("SELECT id FROM admin_users WHERE email = ?")
    .get(email);

  if (existing) {
    db.prepare(
      `UPDATE admin_users
       SET name = ?, password_hash = ?, role = ?, is_active = 1, updated_at = ?
       WHERE id = ?`,
    ).run(name, passwordHash, role, now, existing.id);
    console.log(`Updated local SQLite admin user: ${email} (${role}) in ${dbPath}`);
  } else {
    db.prepare(
      `INSERT INTO admin_users
       (id, email, name, password_hash, role, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 1, ?, ?)`,
    ).run(crypto.randomUUID(), email, name, passwordHash, role, now, now);
    console.log(`Created local SQLite admin user: ${email} (${role}) in ${dbPath}`);
  }
  db.close();
}

main().catch((err) => {
  console.error("Admin creation failed:", err);
  process.exit(1);
});
