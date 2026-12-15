export async function fileToOptimizedDataUrl(file: File): Promise<{
  url: string;
  type: "image" | "document";
  sizeLabel: string;
}> {
  const sizeKb = Math.max(1, Math.round(file.size / 1024));
  const sizeLabel = sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} Mo` : `${sizeKb} Ko`;

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Lecture impossible"));
    reader.readAsDataURL(file);
  });

  if (!file.type.startsWith("image/")) {
    return { url: dataUrl, type: "document", sizeLabel };
  }

  if (file.size <= 220 * 1024 || file.type === "image/svg+xml" || file.type === "image/gif") {
    return { url: dataUrl, type: "image", sizeLabel };
  }

  const compressed = await new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1400;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/webp", 0.82));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });

  return { url: compressed, type: "image", sizeLabel };
}
