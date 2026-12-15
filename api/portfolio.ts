import {
  analyticsEventSchema,
  defaultState,
  portfolioStateSchema,
  sanitizePublicPortfolio,
} from "../src/lib/portfolioSchema.js";
import {
  type ApiRequest,
  type ApiResponse,
  isRequestAuthenticated,
  loadStoredRecord,
  readJsonBody,
  saveStoredRecord,
} from "./_store.js";

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    const record = await loadStoredRecord();
    const authenticated = isRequestAuthenticated(req, record);

    if (req.method === "GET") {
      return res.status(200).json({
        authenticated,
        state: authenticated ? record.state : sanitizePublicPortfolio(record.state),
      });
    }

    if (req.method === "POST") {
      const body = await readJsonBody(req);
      if (body && typeof body === "object" && (body as { action?: string }).action === "reset") {
        if (!authenticated) {
          return res.status(401).json({ error: "Accès non autorisé." });
        }
        const resetState = structuredClone(defaultState);
        await saveStoredRecord({ ...record, state: resetState });
        return res.status(200).json({ state: resetState });
      }

      const parsedEvent = analyticsEventSchema.safeParse(body);
      if (!parsedEvent.success) {
        return res.status(400).json({ error: "Événement invalide." });
      }

      const analytics = structuredClone(record.state.analytics);
      const { type, projectId, source } = parsedEvent.data;
      if (type === "visit") {
        analytics.visits += 1;
        const src = (source || "Direct").slice(0, 80);
        analytics.trafficSources[src] = (analytics.trafficSources[src] || 0) + 1;
      } else if (type === "project_view" && projectId) {
        analytics.projectViews[projectId] = (analytics.projectViews[projectId] || 0) + 1;
      } else if (type === "github_click") {
        analytics.githubClicks += 1;
      } else if (type === "contact_click") {
        analytics.contactClicks += 1;
      } else if (type === "cv_download") {
        analytics.cvDownloads += 1;
      }

      const nextState = { ...record.state, analytics };
      await saveStoredRecord({ ...record, state: nextState });
      return res.status(200).json({ ok: true });
    }

    if (req.method === "PUT") {
      if (!authenticated) {
        return res.status(401).json({ error: "Authentification requise." });
      }

      const body = await readJsonBody(req);
      const parsed = portfolioStateSchema.safeParse(body);
      if (!parsed.success) {
        return res.status(400).json({
          error: "Validation côté serveur échouée.",
          issues: parsed.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        });
      }

      await saveStoredRecord({ ...record, state: parsed.data });
      return res.status(200).json({ state: parsed.data });
    }

    return res.status(405).json({ error: "Method Not Allowed" });
  } catch (error) {
    console.error("Portfolio API error:", error);
    return res.status(500).json({ error: "Erreur serveur." });
  }
}
