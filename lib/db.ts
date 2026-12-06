import { createClient, type Client } from "@libsql/client";
import {
  DEFAULT_CHRISTMAS_CONFIG,
  mergeWithDefaultConfig,
} from "./defaultConfig";
import type { ChristmasConfig, VisitorReply, VisitorWish } from "./types";

let clientInstance: Client | null = null;
let initPromise: Promise<void> | null = null;

function getDbClient(): Client {
  if (clientInstance) return clientInstance;

  const url = process.env.TURSO_DATABASE_URL?.trim() || "file:local.db";
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim() || undefined;

  clientInstance = createClient({
    url,
    authToken,
  });

  return clientInstance;
}

async function initializeDatabase(): Promise<void> {
  const db = getDbClient();

  await db.execute(`
    CREATE TABLE IF NOT EXISTS site_config (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      config_json TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS admin_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      password_hash TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS replies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      visitor_name TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS visitor_wishes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      visitor_name TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      wish_text TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `);

  await db.execute({
    sql: `INSERT OR IGNORE INTO site_config (id, config_json, updated_at) VALUES (1, ?, datetime('now'))`,
    args: [JSON.stringify(DEFAULT_CHRISTMAS_CONFIG)],
  });

  await db.execute(
    `INSERT OR IGNORE INTO admin_settings (id, password_hash, updated_at) VALUES (1, NULL, datetime('now'))`
  );
}

/**
 * Ensures database schema and default rows exist before querying.
 */
export async function ensureDb(): Promise<Client> {
  if (!initPromise) {
    initPromise = initializeDatabase().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
  return getDbClient();
}

/**
 * Reads the current ChristmasConfig from Turso/LibSQL and merges defaults.
 */
export async function getConfig(): Promise<ChristmasConfig> {
  const db = await ensureDb();
  const result = await db.execute(
    `SELECT config_json FROM site_config WHERE id = 1 LIMIT 1`
  );
  const rawJson = result.rows[0]?.config_json;

  if (typeof rawJson !== "string") {
    return mergeWithDefaultConfig(DEFAULT_CHRISTMAS_CONFIG);
  }

  try {
    const parsed = JSON.parse(rawJson) as Partial<ChristmasConfig>;
    return mergeWithDefaultConfig(parsed);
  } catch {
    return mergeWithDefaultConfig(DEFAULT_CHRISTMAS_CONFIG);
  }
}

/**
 * Persists an updated ChristmasConfig to Turso/LibSQL.
 */
export async function saveConfig(
  incoming: Partial<ChristmasConfig>
): Promise<ChristmasConfig> {
  const db = await ensureDb();
  const normalized = mergeWithDefaultConfig(incoming);

  await db.execute({
    sql: `
      INSERT INTO site_config (id, config_json, updated_at)
      VALUES (1, ?, datetime('now'))
      ON CONFLICT(id) DO UPDATE SET
        config_json = excluded.config_json,
        updated_at = datetime('now')
    `,
    args: [JSON.stringify(normalized)],
  });

  return normalized;
}

/**
 * Resets the stored site configuration back to DEFAULT_CHRISTMAS_CONFIG.
 */
export async function resetConfig(): Promise<ChristmasConfig> {
  return saveConfig(DEFAULT_CHRISTMAS_CONFIG);
}

/**
 * Retrieves the custom hashed admin password if set in the database.
 */
export async function getAdminPasswordHash(): Promise<string | null> {
  const db = await ensureDb();
  const result = await db.execute(
    `SELECT password_hash FROM admin_settings WHERE id = 1 LIMIT 1`
  );
  const hash = result.rows[0]?.password_hash;
  return typeof hash === "string" && hash.length > 0 ? hash : null;
}

/**
 * Stores a salted scrypt password hash in admin_settings.
 */
export async function setAdminPasswordHash(hash: string): Promise<void> {
  const db = await ensureDb();
  await db.execute({
    sql: `
      INSERT INTO admin_settings (id, password_hash, updated_at)
      VALUES (1, ?, datetime('now'))
      ON CONFLICT(id) DO UPDATE SET
        password_hash = excluded.password_hash,
        updated_at = datetime('now')
    `,
    args: [hash],
  });
}

/**
 * Inserts a visitor reply into the replies table.
 */
export async function createReply(
  visitorName: string,
  senderName: string,
  message: string
): Promise<VisitorReply> {
  const db = await ensureDb();
  const createdAt = new Date().toISOString();

  const result = await db.execute({
    sql: `
      INSERT INTO replies (visitor_name, sender_name, message, created_at)
      VALUES (?, ?, ?, ?)
    `,
    args: [visitorName, senderName, message, createdAt],
  });

  return {
    id: Number(result.lastInsertRowid ?? 0),
    visitorName,
    senderName,
    message,
    createdAt,
  };
}

/**
 * Fetches all visitor replies ordered newest-first.
 */
export async function getReplies(): Promise<VisitorReply[]> {
  const db = await ensureDb();
  const result = await db.execute(
    `SELECT id, visitor_name, sender_name, message, created_at FROM replies ORDER BY id DESC`
  );

  return result.rows.map((row) => ({
    id: Number(row.id),
    visitorName: String(row.visitor_name ?? ""),
    senderName: String(row.sender_name ?? ""),
    message: String(row.message ?? ""),
    createdAt: String(row.created_at ?? ""),
  }));
}

/**
 * Deletes a single reply by its ID.
 */
export async function deleteReplyById(id: number): Promise<void> {
  const db = await ensureDb();
  await db.execute({
    sql: `DELETE FROM replies WHERE id = ?`,
    args: [id],
  });
}

/**
 * Clears all replies from the database.
 */
export async function deleteAllReplies(): Promise<void> {
  const db = await ensureDb();
  await db.execute(`DELETE FROM replies`);
}

/**
 * Inserts a visitor wish into the visitor_wishes table.
 */
export async function createVisitorWish(
  visitorName: string,
  senderName: string,
  wishText: string
): Promise<VisitorWish> {
  const db = await ensureDb();
  const createdAt = new Date().toISOString();

  const result = await db.execute({
    sql: `
      INSERT INTO visitor_wishes (visitor_name, sender_name, wish_text, created_at)
      VALUES (?, ?, ?, ?)
    `,
    args: [visitorName, senderName, wishText, createdAt],
  });

  return {
    id: Number(result.lastInsertRowid ?? 0),
    visitorName,
    senderName,
    wishText,
    createdAt,
  };
}

/**
 * Fetches all visitor wishes ordered newest-first.
 */
export async function getVisitorWishes(): Promise<VisitorWish[]> {
  const db = await ensureDb();
  const result = await db.execute(
    `SELECT id, visitor_name, sender_name, wish_text, created_at FROM visitor_wishes ORDER BY id DESC`
  );

  return result.rows.map((row) => ({
    id: Number(row.id),
    visitorName: String(row.visitor_name ?? ""),
    senderName: String(row.sender_name ?? ""),
    wishText: String(row.wish_text ?? ""),
    createdAt: String(row.created_at ?? ""),
  }));
}

/**
 * Deletes a single visitor wish by its ID.
 */
export async function deleteVisitorWishById(id: number): Promise<void> {
  const db = await ensureDb();
  await db.execute({
    sql: `DELETE FROM visitor_wishes WHERE id = ?`,
    args: [id],
  });
}

/**
 * Clears all visitor wishes from the database.
 */
export async function deleteAllVisitorWishes(): Promise<void> {
  const db = await ensureDb();
  await db.execute(`DELETE FROM visitor_wishes`);
}
