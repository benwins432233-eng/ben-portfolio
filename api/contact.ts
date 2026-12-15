import crypto from "node:crypto";
import { Resend } from "resend";
import { buildContactEmail } from "../src/lib/email/contactTemplate.js";
import { contactPayloadSchema } from "../src/lib/portfolioSchema.js";
import {
  type ApiRequest,
  type ApiResponse,
  loadStoredRecord,
  readJsonBody,
  saveStoredRecord,
} from "./_store.js";

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const rawBody = await readJsonBody(req);
    const parsed = contactPayloadSchema.safeParse(rawBody);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || "Formulaire invalide.",
      });
    }

    // Honeypot triggered -> pretend success without storing/sending
    if (parsed.data.website && parsed.data.website.length > 0) {
      return res.status(200).json({ success: true });
    }

    const record = await loadStoredRecord();
    if (!record.state.settings.contactEnabled) {
      return res.status(403).json({ error: "Le formulaire de contact est temporairement désactivé." });
    }

    const newMessage = {
      id: crypto.randomUUID(),
      name: parsed.data.name,
      email: parsed.data.email,
      whatsapp: parsed.data.whatsapp,
      message: parsed.data.message,
      status: "non lu" as const,
      createdAt: new Date().toISOString(),
    };

    const nextState = {
      ...record.state,
      messages: [newMessage, ...record.state.messages],
    };
    await saveStoredRecord({ ...record, state: nextState });

    const apiKey = process.env.RESEND_API_KEY;
    if (apiKey) {
      const resend = new Resend(apiKey);
      const email = buildContactEmail(parsed.data);
      const recipient = record.state.settings.recipientEmail || "benoitwinsavi@gmail.com";

      await resend.emails.send({
        from: "Portfolio Support <support@esam.jo3.org>",
        to: recipient,
        replyTo: parsed.data.email,
        subject: email.subject,
        html: email.html,
      });
    }

    return res.status(200).json({ success: true, id: newMessage.id });
  } catch (error) {
    console.error("Contact error:", error);
    return res.status(500).json({ error: "Erreur serveur lors de l'envoi." });
  }
}
