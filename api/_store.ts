import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { findPortfolioRecord, initializePortfolioDatabase, insertPortfolioRecord, savePortfolioRecord } from "./_db.js";
import {
  defaultState,
  portfolioStateSchema,
  type PortfolioState,
} from "../src/lib/portfolioSchema.js";

export interface StoredRecord {
  state: PortfolioState;
  passwordSalt: string;
  passwordHash: string;
  sessionSecret: string;
  updatedAt: string;
}

const COOKIE_NAME = "ben_wins_admin_session";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const KV_KEY = "ben-wins-portfolio-record-v1";

const loginAttempts = new Map<string, { count: number; resetAt: number }>();
let memoryRecord: StoredRecord | null = null;

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function createInitialRecord(): StoredRecord {
  const defaultPassword = process.env.ADMIN_DEFAULT_PASSWORD || "@benwins432";
  const passwordSalt = crypto.randomBytes(16).toString("hex");
  const passwordHash = hashPassword(defaultPassword, passwordSalt);
  const sessionSecret =
    process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString("hex");

  return {
    state: structuredClone(defaultState),
    passwordSalt,
    passwordHash,
    sessionSecret,
    updatedAt: new Date().toISOString(),
  };
}

export function mergeStateWithDefaults(raw: unknown): PortfolioState {
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const merged = {
    ...defaultState,
    ...obj,
    profile: { ...defaultState.profile, ...((obj.profile as Record<string, unknown>) || {}) },
    sections: { ...defaultState.sections, ...((obj.sections as Record<string, unknown>) || {}) },
    seo: { ...defaultState.seo, ...((obj.seo as Record<string, unknown>) || {}) },
    settings: { ...defaultState.settings, ...((obj.settings as Record<string, unknown>) || {}) },
    analytics: { ...defaultState.analytics, ...((obj.analytics as Record<string, unknown>) || {}) },
  };
  const parsed = portfolioStateSchema.safeParse(merged);
  return parsed.success ? parsed.data : structuredClone(defaultState);
}

function getKvConfig(): { url: string; token: string } | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return { url, token };
  return null;
}

function getLocalFilePaths(): string[] {
  return [
    path.resolve(process.cwd(), ".data", "portfolio.json"),
    path.resolve("/tmp", "ben-wins-portfolio.json"),
  ];
}

async function readFromDisk(): Promise<StoredRecord | null> {
  for (const filePath of getLocalFilePaths()) {
    try {
      const content = await fs.readFile(filePath, "utf8");
      const parsed = JSON.parse(content) as Partial<StoredRecord>;
      if (parsed && parsed.passwordHash && parsed.passwordSalt && parsed.sessionSecret) {
        return {
          state: mergeStateWithDefaults(parsed.state),
          passwordSalt: parsed.passwordSalt,
          passwordHash: parsed.passwordHash,
          sessionSecret: parsed.sessionSecret,
          updatedAt: parsed.updatedAt || new Date().toISOString(),
        };
      }
    } catch {
      // try next path
    }
  }
  return null;
}

async function writeToDisk(record: StoredRecord): Promise<void> {
  const payload = JSON.stringify(record, null, 2);
  for (const filePath of getLocalFilePaths()) {
    try {
      await fs.mkdir(path.dirname(filePath), { recursive: true });
      await fs.writeFile(filePath, payload, "utf8");
      return;
    } catch {
      // fallback to /tmp if workspace is read-only
    }
  }
}

async function readLegacyKvRecord(): Promise<StoredRecord | null> {
  const kv = getKvConfig();
  if (!kv) return null;

  const res = await fetch(\`\${kv.url}/get/\${encodeURIComponent(KV_KEY)}\`, {
    headers: { Authorization: \`Bearer \${kv.token}\` },
  });
  if (!res.ok) throw new Error(\`Lecture de l'ancien stockage impossible (\${res.status})\`);
  const json = (await res.json()) as { result?: string | null };
  if (!json.result) return null;

  let parsed = JSON.parse(json.result) as StoredRecord | string;
  if (typeof parsed === "string") parsed = JSON.parse(parsed) as StoredRecord;
  if (!parsed.passwordHash || !parsed.passwordSalt || !parsed.sessionSecret) return null;

  return {
    ...parsed,
    state: mergeStateWithDefaults(parsed.state),
    updatedAt: parsed.updatedAt || new Date().toISOString(),
  };
}

export async function loadStoredRecord(): Promise<StoredRecord> {
  if (process.env.TIDB_DATABASE_URL) {
    await initializePortfolioDatabase();

    const existing = await findPortfolioRecord();
    if (existing) {
      return { ...existing, state: mergeStateWithDefaults(existing.state) };
    }

    // One-time migration from the previous Upstash/Vercel KV store or local disk.
    const legacy = (await readLegacyKvRecord()) || (await readFromDisk());
    if (!legacy && process.env.NODE_ENV === "production" && !process.env.ADMIN_DEFAULT_PASSWORD) {
      throw new Error("ADMIN_DEFAULT_PASSWORD doit être configuré avant l'initialisation de TiDB.");
    }

    const initial = legacy || createInitialRecord();
    await insertPortfolioRecord(initial);
    const migrated = await findPortfolioRecord();
    if (!migrated) throw new Error("Initialisation de l'enregistrement TiDB impossible.");
    return { ...migrated, state: mergeStateWithDefaults(migrated.state) };
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("TIDB_DATABASE_URL est requis en production. Configurez TiDB Cloud avant le déploiement.");
  }

  const kv = getKvConfig();
  if (kv) {
    const legacy = await readLegacyKvRecord();
    if (legacy) return legacy;
  } else {
    const disk = await readFromDisk();
    if (disk) {
      memoryRecord = disk;
      return disk;
    }
    if (memoryRecord) return memoryRecord;
  }

  const initial = createInitialRecord();
  await saveStoredRecord(initial);
  return initial;
}
export async function saveStoredRecord(record: StoredRecord): Promise<void> {
  const nextRecord: StoredRecord = {
    ...record,
    updatedAt: new Date().toISOString(),
  };

  if (process.env.TIDB_DATABASE_URL) {
    await initializePortfolioDatabase();
    await savePortfolioRecord(nextRecord);
    return;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("TIDB_DATABASE_URL est requis en production.");
  }

  const kv = getKvConfig();
  if (kv) {
    const res = await fetch(\`\${kv.url}/set/\${encodeURIComponent(KV_KEY)}\`, {
      method: "POST",
      headers: {
        Authorization: \`Bearer \${kv.token}\`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(nextRecord),
    });
    if (!res.ok) throw new Error(\`Écriture KV impossible (\${res.status})\`);
    return;
  }

  memoryRecord = nextRecord;
  await writeToDisk(nextRecord);
}
export function verifyPasswordAgainstRecord(password: string, record: StoredRecord): boolean {
  const candidate = Buffer.from(hashPassword(password, record.passwordSalt), "hex");
  const expected = Buffer.from(record.passwordHash, "hex");
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

export function updateRecordPassword(record: StoredRecord, newPassword: string): StoredRecord {
  const passwordSalt = crypto.randomBytes(16).toString("hex");
  const passwordHash = hashPassword(newPassword, passwordSalt);
  return {
    ...record,
    passwordSalt,
    passwordHash,
    sessionSecret: crypto.randomBytes(32).toString("hex"),
  };
}

function signToken(exp: number, secret: string): string {
  const payload = Buffer.from(JSON.stringify({ exp, nonce: crypto.randomBytes(8).toString("hex") })).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function verifyToken(token: string, secret: string): boolean {
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { exp?: number };
    return typeof decoded.exp === "number" && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (key) result[key] = decodeURIComponent(value);
  }
  return result;
}

export function isRequestAuthenticated(req: { headers?: Record<string, string | string[] | undefined> }, record: StoredRecord): boolean {
  const rawCookie = req.headers?.cookie;
  const cookieHeader = Array.isArray(rawCookie) ? rawCookie.join("; ") : rawCookie;
  const cookies = parseCookies(cookieHeader);
  const token = cookies[COOKIE_NAME];
  if (!token) return false;
  return verifyToken(token, record.sessionSecret);
}

export function buildSessionCookie(req: { headers?: Record<string, string | string[] | undefined> }, secret: string): string {
  const exp = Date.now() + SESSION_TTL_MS;
  const token = signToken(exp, secret);
  const proto = req.headers?.["x-forwarded-proto"];
  const isHttps = proto === "https" || process.env.NODE_ENV === "production";
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ];
  if (isHttps) parts.push("Secure");
  return parts.join("; ");
}

export function buildClearSessionCookie(): string {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export function getClientIp(req: { headers?: Record<string, string | string[] | undefined>; socket?: { remoteAddress?: string } }): string {
  const forwarded = req.headers?.["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "local";
}

export function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= 5) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return;
  }
  entry.count += 1;
}

export function clearFailedLogins(ip: string): void {
  loginAttempts.delete(ip);
}

export interface ApiRequest {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
  body?: unknown;
  [Symbol.asyncIterator](): AsyncIterator<unknown>;
}

export interface ApiResponse {
  status(code: number): ApiResponse;
  json(data: unknown): ApiResponse | void;
  send(body: string | Buffer): ApiResponse | void;
  end(body?: string | Buffer): void;
  setHeader(name: string, value: string): void;
}

export async function readJsonBody(req: ApiRequest): Promise<unknown> {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    return JSON.parse(req.body);
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)));
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}
