import { z } from "zod";
import { messageStatusSchema } from "../src/lib/portfolioSchema.js";
import {
  type ApiRequest,
  type ApiResponse,
  isRequestAuthenticated,
  loadStoredRecord,
  readJsonBody,
  saveStoredRecord,
} from "./_store.js";

const updateMessageSchema = z.object({
  id: z.string().min(1),
  status: messageStatusSchema,
});

const deleteMessageSchema = z.object({
  id: z.string().min(1),
});

export default async function handler(req: ApiRequest, res: ApiResponse) {
  try {
    const record = await loadStoredRecord();
    if (!isRequestAuthenticated(req, record)) {
      return res.status(401).json({ error: "Accès non autorisé." });
    }

    if (req.method === "PATCH") {
      const body = await readJsonBody(req);
      const parsed = updateMessageSchema.safeParse(body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Données invalides." });
      }
      const nextMessages = record.state.messages.map((msg) =>
        msg.id === parsed.data.id ? { ...msg, status: parsed.data.status } : msg
      );
      const nextState = { ...record.state, messages: nextMessages };
      await saveStoredRecord({ ...record, state: nextState });
      return res.status(200).json({ messages: nextMessages });
    }

    if (req.method === "DELETE") {
      const body = await readJsonBody(req);
      const parsed = deleteMessageSchema.safeParse(body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Identifiant requis." });
      }
      const nextMessages = record.state.messages.filter((msg) => msg.id !== parsed.data.id);
      const nextState = { ...record.state, messages: nextMessages };
      await saveStoredRecord({ ...record, state: nextState });
      return res.status(200).json({ messages: nextMessages });
    }

    return res.status(405).json({ error: "Method Not Allowed" });
  } catch (error) {
    console.error("Messages API error:", error);
    return res.status(500).json({ error: "Erreur serveur." });
  }
}
