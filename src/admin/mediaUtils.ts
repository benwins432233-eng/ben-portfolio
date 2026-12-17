export interface UploadedMedia {
  url: string;
  type: "image" | "document";
  mimeType: string;
  sizeLabel: string;
}

interface CloudinarySignature {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  publicId: string;
  resourceType: "image" | "raw";
}

function formatFileSize(bytes: number): string {
  const sizeKb = Math.max(1, Math.round(bytes / 1024));
  return sizeKb > 1024 ? \`\${(sizeKb / 1024).toFixed(1)} Mo\` : \`\${sizeKb} Ko\`;
}

export async function uploadMediaFile(file: File): Promise<UploadedMedia> {
  const isImage = file.type.startsWith("image/");
  const isPdf = file.type === "application/pdf";

  if (!isImage && !isPdf) {
    throw new Error("Formats acceptés : images et fichiers PDF uniquement.");
  }
  if (isImage && file.size > 10 * 1024 * 1024) {
    throw new Error("Chaque image doit peser 10 Mo maximum.");
  }
  if (isPdf && file.size > 20 * 1024 * 1024) {
    throw new Error("Chaque PDF doit peser 20 Mo maximum.");
  }

  const resourceType = isPdf ? "raw" : "image";
  const signatureResponse = await fetch("/api/cloudinary-signature", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resourceType }),
  });
  const signaturePayload = await signatureResponse.json() as CloudinarySignature & { error?: string };
  if (!signatureResponse.ok) {
    throw new Error(signaturePayload.error || "Impossible d'autoriser le téléversement.");
  }

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", signaturePayload.apiKey);
  form.append("timestamp", String(signaturePayload.timestamp));
  form.append("signature", signaturePayload.signature);
  form.append("folder", signaturePayload.folder);
  form.append("public_id", signaturePayload.publicId);

  const uploadResponse = await fetch(
    \`https://api.cloudinary.com/v1_1/\${signaturePayload.cloudName}/\${signaturePayload.resourceType}/upload\`,
    { method: "POST", body: form }
  );
  const uploaded = await uploadResponse.json() as {
    secure_url?: string;
    bytes?: number;
    error?: { message?: string };
  };

  if (!uploadResponse.ok || !uploaded.secure_url) {
    throw new Error(uploaded.error?.message || "Cloudinary n'a pas pu enregistrer le fichier.");
  }

  return {
    url: uploaded.secure_url,
    type: isPdf ? "document" : "image",
    mimeType: file.type,
    sizeLabel: formatFileSize(uploaded.bytes ?? file.size),
  };
}
