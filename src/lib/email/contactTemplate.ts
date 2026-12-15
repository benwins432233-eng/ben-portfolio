import type { ContactFormData } from "../../types/contact.js";
import { normalizeWhatsApp } from "./normalize.js";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export const buildContactEmail = (data: ContactFormData) => {
  const whatsapp = normalizeWhatsApp(data.whatsapp);
  const whatsappLink = `https://wa.me/${encodeURIComponent(whatsapp)}`;

  return {
    subject: `Nouveau message — ${data.name}`,
    html: `
      <h2>Nouveau message depuis le portfolio</h2>

      <p><strong>Nom :</strong> ${escapeHtml(data.name)}</p>
      <p><strong>Email :</strong> ${escapeHtml(data.email)}</p>
      <p>
        <strong>WhatsApp :</strong>
        <a href="${whatsappLink}" target="_blank" rel="noopener noreferrer">${escapeHtml(data.whatsapp)}</a>
      </p>

      <hr />

      <p>${escapeHtml(data.message).replace(/\n/g, "<br />")}</p>
    `,
  };
};
