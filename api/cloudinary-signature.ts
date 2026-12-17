import crypto from "node:crypto";
import {
  type ApiRequest,
  type ApiResponse,
  isRequestAuthenticated,
  loadStoredRecord,
  readJsonBody,
} from "./_store.js";

const CLOUDINARY_FOLDER = "ben-wins-portfolio";

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const record = await loadStoredRecord();
    if (!isRequestAuthenticated(req, record)) {
      return res.status(401).json({ error: "Authentification requise." });
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) {
      return res.status(503).json({ error: "Cloudinary n'est pas encore configuré sur le serveur." });
    }

    const body = await readJsonBody(req) as { resourceType?: unknown };
    const resourceType = body?.resourceType;
    if (resourceType !== "image" && resourceType !== "raw") {
      return res.status(400).json({ error: "Type de ressource invalide." });
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const publicId = resourceType === "raw" ? `${crypto.randomUUID()}.pdf` : crypto.randomUUID();
    const paramsToSign = [
      \`folder=\${CLOUDINARY_FOLDER}\`,
      \`public_id=\${publicId}\`,
      \`timestamp=\${timestamp}\`,
    ].join("&");
    const signature = crypto
      .createHash("sha1")
      .update(paramsToSign + apiSecret)
      .digest("hex");

    return res.status(200).json({
      cloudName,
      apiKey,
      timestamp,
      signature,
      folder: CLOUDINARY_FOLDER,
      publicId,
      resourceType,
    });
  } catch (error) {
    console.error("Cloudinary signature error:", error);
    return res.status(500).json({ error: "Impossible de préparer le téléversement." });
  }
}
