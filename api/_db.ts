import mysql, { type Pool } from "mysql2/promise";
import type { StoredRecord } from "./_store.js";

let pool: Pool | null = null;
let schemaReady: Promise<void> | null = null;

function getPool(): Pool {
  if (pool) return pool;

  const connectionString = process.env.TIDB_DATABASE_URL;
  if (!connectionString) {
    throw new Error("TIDB_DATABASE_URL n'est pas configuré.");
  }

  const url = new URL(connectionString);
  const database = decodeURIComponent(url.pathname.replace(/^\/+/, ""));
  if (!url.hostname || !url.username || !database) {
    throw new Error("TIDB_DATABASE_URL doit contenir l'hôte, l'utilisateur et la base de données.");
  }

  pool = mysql.createPool({
    host: url.hostname,
    port: Number(url.port || 4000),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database,
    ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true },
    waitForConnections: true,
    connectionLimit: 3,
    queueLimit: 0,
    connectTimeout: 10000,
    enableKeepAlive: true,
  });

  return pool;
}

export async function initializePortfolioDatabase(): Promise<void> {
  if (!schemaReady) {
    schemaReady = getPool()
      .query(\`CREATE TABLE IF NOT EXISTS portfolio_records (
        id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
        state JSON NOT NULL,
        password_salt VARCHAR(64) NOT NULL,
        password_hash VARCHAR(128) NOT NULL,
        session_secret VARCHAR(128) NOT NULL,
        updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
          ON UPDATE CURRENT_TIMESTAMP(3)
      )\`)
      .then(() => undefined)
      .catch((error) => {
        schemaReady = null;
        throw error;
      });
  }

  await schemaReady;
}

export async function findPortfolioRecord(): Promise<StoredRecord | null> {
  const [rows] = await getPool().query(
    "SELECT state, password_salt, password_hash, session_secret, updated_at FROM portfolio_records WHERE id = 1 LIMIT 1"
  );
  const row = (rows as Array<Record<string, unknown>>)[0];
  if (!row) return null;

  const rawState = row.state;
  const state = typeof rawState === "string" ? JSON.parse(rawState) : rawState;

  return {
    state: state as StoredRecord["state"],
    passwordSalt: String(row.password_salt),
    passwordHash: String(row.password_hash),
    sessionSecret: String(row.session_secret),
    updatedAt: row.updated_at instanceof Date
      ? row.updated_at.toISOString()
      : String(row.updated_at || new Date().toISOString()),
  };
}

export async function insertPortfolioRecord(record: StoredRecord): Promise<void> {
  await getPool().execute(
    \`INSERT IGNORE INTO portfolio_records
      (id, state, password_salt, password_hash, session_secret)
     VALUES (1, CAST(? AS JSON), ?, ?, ?)\`,
    [
      JSON.stringify(record.state),
      record.passwordSalt,
      record.passwordHash,
      record.sessionSecret,
    ]
  );
}

export async function savePortfolioRecord(record: StoredRecord): Promise<void> {
  const [result] = await getPool().execute(
    \`UPDATE portfolio_records
       SET state = CAST(? AS JSON),
           password_salt = ?,
           password_hash = ?,
           session_secret = ?
     WHERE id = 1\`,
    [
      JSON.stringify(record.state),
      record.passwordSalt,
      record.passwordHash,
      record.sessionSecret,
    ]
  );

  if ((result as { affectedRows?: number }).affectedRows === 0) {
    await insertPortfolioRecord(record);
  }
}
