import { z } from "zod";
import {
  type ApiRequest,
  type ApiResponse,
  buildClearSessionCookie,
  buildSessionCookie,
  checkLoginRateLimit,
  clearFailedLogins,
  getClientIp,
  isRequestAuthenticated,
  loadStoredRecord,
  readJsonBody,
  recordFailedLogin,
  saveStoredRecord,
  updateRecordPassword,
  verifyPasswordAgainstRecord,
} from "./_store.js";

const loginSchema = z.object({
  password: z.string().min(1, "La clé de connexion est requise").max(200),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "La clé actuelle est requise").max(200),
  newPassword: z.string().min(8, "Utilisez au moins 8 caractères.").max(200),
  confirmPassword: z.string().min(8).max(200),
});

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    const record = await loadStoredRecord();

    if (req.method === "GET") {
      const authenticated = isRequestAuthenticated(req, record);
      return res.status(200).json({ authenticated });
    }

    if (req.method === "DELETE") {
      res.setHeader("Set-Cookie", buildClearSessionCookie());
      return res.status(200).json({ authenticated: false });
    }

    if (req.method === "POST") {
      const body = await readJsonBody(req);
      if (body && typeof body === "object" && (body as { action?: string }).action === "logout") {
        res.setHeader("Set-Cookie", buildClearSessionCookie());
        return res.status(200).json({ authenticated: false });
      }

      const ip = getClientIp(req);
      const rate = checkLoginRateLimit(ip);
      if (!rate.allowed) {
        return res.status(429).json({
          error: `Trop de tentatives. Réessayez dans ${Math.ceil(rate.retryAfterSec / 60)} min.`,
        });
      }

      const parsed = loginSchema.safeParse(body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues[0]?.message || "Requête invalide." });
      }

      if (!verifyPasswordAgainstRecord(parsed.data.password, record)) {
        recordFailedLogin(ip);
        return res.status(401).json({ error: "Clé de connexion incorrecte." });
      }

      clearFailedLogins(ip);
      res.setHeader("Set-Cookie", buildSessionCookie(req, record.sessionSecret));
      return res.status(200).json({ authenticated: true });
    }

    if (req.method === "PUT") {
      if (!isRequestAuthenticated(req, record)) {
        return res.status(401).json({ error: "Accès non autorisé." });
      }

      const body = await readJsonBody(req);
      const parsed = changePasswordSchema.safeParse(body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.issues[0]?.message || "Données invalides." });
      }

      if (!verifyPasswordAgainstRecord(parsed.data.currentPassword, record)) {
        return res.status(403).json({ error: "La clé actuelle est incorrecte." });
      }

      if (parsed.data.newPassword !== parsed.data.confirmPassword) {
        return res.status(400).json({ error: "Les nouvelles clés ne correspondent pas." });
      }

      const nextRecord = updateRecordPassword(record, parsed.data.newPassword);
      await saveStoredRecord(nextRecord);
      res.setHeader("Set-Cookie", buildSessionCookie(req, nextRecord.sessionSecret));
      return res.status(200).json({ success: true });
    }

    return res.status(405).json({ error: "Method Not Allowed" });
  } catch (error) {
    console.error("Auth error:", error);
    return res.status(500).json({ error: "Erreur serveur." });
  }
}
