import { useId, useState } from "react";
import { Check, FileText, Image as ImageIcon, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { MediaItem } from "@/lib/portfolioStore";
import { fileToOptimizedDataUrl } from "./mediaUtils";

interface MediaPickerButtonProps {
  media: MediaItem[];
  acceptType?: "image" | "document" | "all";
  currentValue?: string;
  label?: string;
  onSelect: (url: string) => void;
  onAddMedia: (item: MediaItem) => void;
}

export function MediaPickerButton({
  media,
  acceptType = "image",
  currentValue,
  label = "Médiathèque",
  onSelect,
  onAddMedia,
}: MediaPickerButtonProps) {
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const uploadInputId = useId();

  const filtered = media.filter((item) =>
    acceptType === "all" ? true : item.type === acceptType
  );

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const result = await fileToOptimizedDataUrl(file);
      const item: MediaItem = {
        id: crypto.randomUUID(),
        name: file.name.replace(/\.[^.]+$/, ""),
        url: result.url,
        type: result.type,
        mimeType: file.type || "application/octet-stream",
        sizeLabel: result.sizeLabel,
        createdAt: new Date().toISOString(),
      };
      onAddMedia(item);
      onSelect(item.url);
      setOpen(false);
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
        <ImageIcon className="mr-1.5 h-4 w-4" />
        {label}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Choisir depuis la médiathèque</DialogTitle>
            <DialogDescription>
              Réutilisez un fichier existant ou importez un nouveau média depuis votre appareil.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed p-4">
            <div className="text-sm text-muted-foreground">
              Importer un nouveau fichier ({acceptType === "document" ? "PDF, DOCX..." : "PNG, JPG, WebP, SVG"})
            </div>
            <div>
              <input
                id={uploadInputId}
                type="file"
                accept={acceptType === "document" ? ".pdf,.doc,.docx" : acceptType === "image" ? "image/*" : "*"}
                className="sr-only"
                onChange={handleUpload}
              />
              <Button asChild size="sm" disabled={uploading}>
                <label htmlFor={uploadInputId} className="cursor-pointer">
                  <Upload className="mr-1.5 h-4 w-4" />
                  {uploading ? "Import..." : "Importer"}
                </label>
              </Button>
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Aucun média disponible dans cette catégorie.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
              {filtered.map((item) => {
                const selected = currentValue === item.url;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelect(item.url);
                      setOpen(false);
                    }}
                    className={`group relative overflow-hidden rounded-xl border text-left transition hover:border-primary ${
                      selected ? "ring-2 ring-primary" : ""
                    }`}
                  >
                    {item.type === "image" ? (
                      <img src={item.url} alt={item.name} className="h-28 w-full object-cover" />
                    ) : (
                      <div className="flex h-28 items-center justify-center bg-muted">
                        <FileText className="h-10 w-10 text-muted-foreground" />
                      </div>
                    )}
                    <div className="p-2.5">
                      <p className="truncate text-xs font-medium">{item.name}</p>
                      <p className="truncate text-[11px] text-muted-foreground">{item.sizeLabel || item.mimeType}</p>
                    </div>
                    {selected && (
                      <span className="absolute top-2 right-2 rounded-full bg-primary p-1 text-primary-foreground">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
