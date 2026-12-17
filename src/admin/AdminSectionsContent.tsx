import { useId, useState } from "react";
import {
  Award,
  Check,
  Copy,
  Eye,
  EyeOff,
  FileText,
  Newspaper,
  Plus,
  Quote,
  Upload,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  slugify,
  type Article,
  type Certification,
  type MediaItem,
  type SectionsConfig,
  type Testimonial,
} from "@/lib/portfolioStore";
import type { AdminSectionProps } from "./AdminCoreSections";
import { ConfirmDialog } from "./ConfirmDialog";
import { MediaPickerButton } from "./MediaPickerModal";
import { uploadMediaFile } from "./mediaUtils";

export function ArticlesAdminSection({ state, onUpdate }: AdminSectionProps) {
  const [editing, setEditing] = useState<Article | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Article | null>(null);
  const addMedia = (item: MediaItem) =>
    onUpdate((prev) => ({ ...prev, media: [item, ...prev.media] }));

  const saveArticle = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    const normalized: Article = {
      ...editing,
      slug: slugify(editing.slug || editing.title) || editing.id.slice(0, 8),
    };
    onUpdate((prev) => ({
      ...prev,
      articles: prev.articles.some((a) => a.id === normalized.id)
        ? prev.articles.map((a) => (a.id === normalized.id ? normalized : a))
        : [...prev.articles, normalized],
    }));
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Articles</h1>
          <p className="text-sm text-muted-foreground">
            Publiez des articles techniques, retours d'expérience ou réflexions.
          </p>
        </div>
        <Button
          onClick={() =>
            setEditing({
              id: crypto.randomUUID(),
              title: "",
              slug: "",
              excerpt: "",
              content: "",
              coverImage: "",
              tags: [],
              publishedAt: new Date().toISOString().slice(0, 10),
              readTime: "5 min",
              status: "draft",
              order: state.articles.length + 1,
            })
          }
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Rédiger un article
        </Button>
      </div>

      {editing && (
        <form onSubmit={saveArticle} className="grid gap-4 rounded-2xl border bg-card p-6 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="art-title">Titre *</Label>
            <Input
              id="art-title"
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="art-slug">Slug</Label>
            <Input
              id="art-slug"
              value={editing.slug}
              onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
              placeholder={slugify(editing.title) || "mon-article"}
            />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="art-excerpt">Résumé</Label>
            <Textarea
              id="art-excerpt"
              rows={2}
              value={editing.excerpt}
              onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
            />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="art-content">Contenu complet</Label>
            <Textarea
              id="art-content"
              rows={7}
              value={editing.content}
              onChange={(e) => setEditing({ ...editing, content: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="art-cover">Image de couverture</Label>
            <div className="flex gap-2">
              <Input
                id="art-cover"
                value={editing.coverImage}
                onChange={(e) => setEditing({ ...editing, coverImage: e.target.value })}
              />
              <MediaPickerButton
                media={state.media}
                currentValue={editing.coverImage}
                onSelect={(url) => setEditing({ ...editing, coverImage: url })}
                onAddMedia={addMedia}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="art-tags">Tags (virgules)</Label>
            <Input
              id="art-tags"
              value={editing.tags.join(", ")}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  tags: e.target.value.split(",").map((t) => t.trim()).filter(Boolean),
                })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="art-date">Date de publication</Label>
            <Input
              id="art-date"
              type="date"
              value={editing.publishedAt}
              onChange={(e) => setEditing({ ...editing, publishedAt: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="art-read">Temps de lecture</Label>
              <Input
                id="art-read"
                value={editing.readTime}
                onChange={(e) => setEditing({ ...editing, readTime: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="art-status">Statut</Label>
              <select
                id="art-status"
                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                value={editing.status}
                onChange={(e) =>
                  setEditing({ ...editing, status: e.target.value as Article["status"] })
                }
              >
                <option value="draft">Brouillon</option>
                <option value="published">Publié</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2 md:col-span-2">
            <Button type="submit">Enregistrer</Button>
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Annuler
            </Button>
          </div>
        </form>
      )}

      {state.articles.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
          <Newspaper className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Aucun article pour le moment. Pensez aussi à activer la section Articles dans « Sections & visibilité ».
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {state.articles.map((article) => (
            <article key={article.id} className="rounded-2xl border bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold">{article.title}</h2>
                  <p className="text-xs text-muted-foreground">
                    {article.publishedAt} · {article.readTime}
                  </p>
                </div>
                <Badge variant={article.status === "published" ? "default" : "secondary"}>
                  {article.status === "published" ? "Publié" : "Brouillon"}
                </Badge>
              </div>
              <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{article.excerpt}</p>
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setEditing(article)}>
                  Modifier
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    onUpdate((prev) => ({
                      ...prev,
                      articles: prev.articles.map((a) =>
                        a.id === article.id
                          ? { ...a, status: a.status === "published" ? "draft" : "published" }
                          : a
                      ),
                    }))
                  }
                >
                  {article.status === "published" ? "Dépublier" : "Publier"}
                </Button>
                <Button size="sm" variant="destructive" onClick={() => setDeleteTarget(article)}>
                  Supprimer
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Supprimer cet article ?"
        description={`L'article « ${deleteTarget?.title || ""} » sera supprimé définitivement.`}
        onConfirm={() => {
          if (!deleteTarget) return;
          onUpdate((prev) => ({
            ...prev,
            articles: prev.articles.filter((a) => a.id !== deleteTarget.id),
          }));
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export function TestimonialsAdminSection({ state, onUpdate }: AdminSectionProps) {
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Testimonial | null>(null);
  const addMedia = (item: MediaItem) =>
    onUpdate((prev) => ({ ...prev, media: [item, ...prev.media] }));

  const saveTestimonial = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    onUpdate((prev) => ({
      ...prev,
      testimonials: prev.testimonials.some((t) => t.id === editing.id)
        ? prev.testimonials.map((t) => (t.id === editing.id ? editing : t))
        : [...prev.testimonials, editing],
    }));
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Témoignages</h1>
          <p className="text-sm text-muted-foreground">
            Ajoutez des avis clients ou recommandations de collaborateurs.
          </p>
        </div>
        <Button
          onClick={() =>
            setEditing({
              id: crypto.randomUUID(),
              author: "",
              role: "",
              company: "",
              avatar: "",
              quote: "",
              projectTitle: "",
              visible: true,
              order: state.testimonials.length + 1,
            })
          }
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Ajouter un témoignage
        </Button>
      </div>

      {editing && (
        <form onSubmit={saveTestimonial} className="grid gap-4 rounded-2xl border bg-card p-6 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="test-author">Nom de l'auteur *</Label>
            <Input
              id="test-author"
              value={editing.author}
              onChange={(e) => setEditing({ ...editing, author: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="test-role">Poste</Label>
            <Input
              id="test-role"
              value={editing.role}
              onChange={(e) => setEditing({ ...editing, role: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="test-company">Entreprise</Label>
            <Input
              id="test-company"
              value={editing.company}
              onChange={(e) => setEditing({ ...editing, company: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="test-project">Projet associé</Label>
            <Input
              id="test-project"
              value={editing.projectTitle}
              onChange={(e) => setEditing({ ...editing, projectTitle: e.target.value })}
            />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="test-avatar">Avatar</Label>
            <div className="flex gap-2">
              <Input
                id="test-avatar"
                value={editing.avatar}
                onChange={(e) => setEditing({ ...editing, avatar: e.target.value })}
              />
              <MediaPickerButton
                media={state.media}
                currentValue={editing.avatar}
                onSelect={(url) => setEditing({ ...editing, avatar: url })}
                onAddMedia={addMedia}
              />
            </div>
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="test-quote">Témoignage *</Label>
            <Textarea
              id="test-quote"
              rows={3}
              value={editing.quote}
              onChange={(e) => setEditing({ ...editing, quote: e.target.value })}
              required
            />
          </div>
          <label className="flex items-center gap-2 text-sm md:col-span-2">
            <Switch
              checked={editing.visible}
              onCheckedChange={(visible) => setEditing({ ...editing, visible })}
            />
            Visible sur le portfolio
          </label>
          <div className="flex gap-2 md:col-span-2">
            <Button type="submit">Enregistrer</Button>
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Annuler
            </Button>
          </div>
        </form>
      )}

      {state.testimonials.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
          <Quote className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Aucun témoignage enregistré pour le moment.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {state.testimonials.map((item) => (
            <div key={item.id} className="rounded-2xl border bg-card p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-semibold">{item.author}</h2>
                  <p className="text-xs text-muted-foreground">
                    {[item.role, item.company].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() =>
                    onUpdate((prev) => ({
                      ...prev,
                      testimonials: prev.testimonials.map((t) =>
                        t.id === item.id ? { ...t, visible: !t.visible } : t
                      ),
                    }))
                  }
                >
                  {item.visible ? <Eye className="h-4 w-4 text-primary" /> : <EyeOff className="h-4 w-4" />}
                </Button>
              </div>
              <p className="mt-3 text-sm italic text-muted-foreground">« {item.quote} »</p>
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setEditing(item)}>
                  Modifier
                </Button>
                <Button size="sm" variant="destructive" onClick={() => setDeleteTarget(item)}>
                  Supprimer
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Supprimer ce témoignage ?"
        description={`Le témoignage de « ${deleteTarget?.author || ""} » sera supprimé définitivement.`}
        onConfirm={() => {
          if (!deleteTarget) return;
          onUpdate((prev) => ({
            ...prev,
            testimonials: prev.testimonials.filter((t) => t.id !== deleteTarget.id),
          }));
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export function CertificationsAdminSection({ state, onUpdate }: AdminSectionProps) {
  const [editing, setEditing] = useState<Certification | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Certification | null>(null);
  const addMedia = (item: MediaItem) =>
    onUpdate((prev) => ({ ...prev, media: [item, ...prev.media] }));

  const saveCert = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    onUpdate((prev) => ({
      ...prev,
      certifications: prev.certifications.some((c) => c.id === editing.id)
        ? prev.certifications.map((c) => (c.id === editing.id ? editing : c))
        : [...prev.certifications, editing],
    }));
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Certifications</h1>
          <p className="text-sm text-muted-foreground">
            Présentez vos certifications, attestations et diplômes vérifiables.
          </p>
        </div>
        <Button
          onClick={() =>
            setEditing({
              id: crypto.randomUUID(),
              title: "",
              issuer: "",
              date: "",
              credentialUrl: "",
              image: "",
              visible: true,
              order: state.certifications.length + 1,
            })
          }
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Ajouter une certification
        </Button>
      </div>

      {editing && (
        <form onSubmit={saveCert} className="grid gap-4 rounded-2xl border bg-card p-6 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="cert-title">Intitulé *</Label>
            <Input
              id="cert-title"
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cert-issuer">Organisme émetteur *</Label>
            <Input
              id="cert-issuer"
              value={editing.issuer}
              onChange={(e) => setEditing({ ...editing, issuer: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cert-date">Date d'obtention</Label>
            <Input
              id="cert-date"
              value={editing.date}
              onChange={(e) => setEditing({ ...editing, date: e.target.value })}
              placeholder="Mars 2026"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cert-url">Lien de vérification</Label>
            <Input
              id="cert-url"
              value={editing.credentialUrl}
              onChange={(e) => setEditing({ ...editing, credentialUrl: e.target.value })}
              placeholder="https://..."
            />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="cert-img">Image / Badge</Label>
            <div className="flex gap-2">
              <Input
                id="cert-img"
                value={editing.image}
                onChange={(e) => setEditing({ ...editing, image: e.target.value })}
              />
              <MediaPickerButton
                media={state.media}
                currentValue={editing.image}
                onSelect={(url) => setEditing({ ...editing, image: url })}
                onAddMedia={addMedia}
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm md:col-span-2">
            <Switch
              checked={editing.visible}
              onCheckedChange={(visible) => setEditing({ ...editing, visible })}
            />
            Visible sur le portfolio
          </label>
          <div className="flex gap-2 md:col-span-2">
            <Button type="submit">Enregistrer</Button>
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Annuler
            </Button>
          </div>
        </form>
      )}

      {state.certifications.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
          <Award className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Aucune certification enregistrée.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {state.certifications.map((cert) => (
            <div key={cert.id} className="rounded-2xl border bg-card p-5">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-semibold">{cert.title}</h2>
                  <p className="text-xs text-muted-foreground">
                    {cert.issuer}
                    {cert.date ? ` · ${cert.date}` : ""}
                  </p>
                </div>
                <Badge variant={cert.visible ? "default" : "secondary"}>
                  {cert.visible ? "Visible" : "Masquée"}
                </Badge>
              </div>
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setEditing(cert)}>
                  Modifier
                </Button>
                <Button size="sm" variant="destructive" onClick={() => setDeleteTarget(cert)}>
                  Supprimer
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Supprimer cette certification ?"
        description={`La certification « ${deleteTarget?.title || ""} » sera supprimée définitivement.`}
        onConfirm={() => {
          if (!deleteTarget) return;
          onUpdate((prev) => ({
            ...prev,
            certifications: prev.certifications.filter((c) => c.id !== deleteTarget.id),
          }));
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export function MediaAdminSection({ state, onUpdate }: AdminSectionProps) {
  const [mediaName, setMediaName] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaType, setMediaType] = useState<"image" | "document">("image");
  const [filter, setFilter] = useState<"all" | "image" | "document">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MediaItem | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputId = useId();

  const addMediaByUrl = (event: React.FormEvent) => {
    event.preventDefault();
    if (!mediaName.trim() || !mediaUrl.trim()) return;
    const item: MediaItem = {
      id: crypto.randomUUID(),
      name: mediaName.trim(),
      url: mediaUrl.trim(),
      type: mediaType,
      mimeType: mediaType === "document" ? "application/pdf" : "image/png",
      sizeLabel: "Externe",
      createdAt: new Date().toISOString(),
    };
    onUpdate((prev) => ({ ...prev, media: [item, ...prev.media] }));
    setMediaName("");
    setMediaUrl("");
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadError("");
    try {
      const created: MediaItem[] = [];
      for (const file of Array.from(files)) {
        const uploaded = await uploadMediaFile(file);
        created.push({
          id: crypto.randomUUID(),
          name: file.name.replace(/\.[^.]+$/, ""),
          url: uploaded.url,
          type: uploaded.type,
          mimeType: uploaded.mimeType,
          sizeLabel: uploaded.sizeLabel,
          createdAt: new Date().toISOString(),
        });
      }
      onUpdate((prev) => ({ ...prev, media: [...created, ...prev.media] }));
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Téléversement impossible.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const copyUrl = async (item: MediaItem) => {
    await navigator.clipboard.writeText(item.url);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const visibleMedia = state.media.filter((m) => (filter === "all" ? true : m.type === filter));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Médiathèque</h1>
          <p className="text-sm text-muted-foreground">
            Centralisez vos images, logos, captures d'écran et CV pour les réutiliser partout.
          </p>
        </div>
        <div>
          <input
            id={fileInputId}
            type="file"
            multiple
            accept="image/*,.pdf,application/pdf"
            className="sr-only"
            onChange={handleFileUpload}
          />
          <Button asChild disabled={uploading}>
            <label htmlFor={fileInputId} className="cursor-pointer">
              <Upload className="mr-1.5 h-4 w-4" />
              {uploading ? "Téléversement..." : "Téléverser des fichiers"}
            </label>
          </Button>
        </div>
      </div>

      {uploadError && <p role="alert" className="text-sm text-destructive">{uploadError}</p>}

      <form
        onSubmit={addMediaByUrl}
        className="grid gap-3 rounded-2xl border bg-card p-5 md:grid-cols-[1fr_1fr_auto_auto]"
      >
        <Input
          placeholder="Nom du média"
          value={mediaName}
          onChange={(e) => setMediaName(e.target.value)}
          aria-label="Nom du média"
        />
        <Input
          placeholder="URL (/images/exemple.png ou https://...)"
          value={mediaUrl}
          onChange={(e) => setMediaUrl(e.target.value)}
          aria-label="URL du média"
        />
        <select
          aria-label="Type de média"
          className="h-10 rounded-md border bg-background px-3 text-sm"
          value={mediaType}
          onChange={(e) => setMediaType(e.target.value as "image" | "document")}
        >
          <option value="image">Image</option>
          <option value="document">Document / CV</option>
        </select>
        <Button type="submit">Ajouter via URL</Button>
      </form>

      <div className="flex gap-2">
        {(
          [
            ["all", `Tous (${state.media.length})`],
            ["image", `Images (${state.media.filter((m) => m.type === "image").length})`],
            ["document", `Documents (${state.media.filter((m) => m.type === "document").length})`],
          ] as const
        ).map(([key, label]) => (
          <Button
            key={key}
            size="sm"
            variant={filter === key ? "default" : "outline"}
            onClick={() => setFilter(key)}
          >
            {label}
          </Button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleMedia.map((item) => (
          <article key={item.id} className="overflow-hidden rounded-2xl border bg-card">
            {item.type === "image" ? (
              <img src={item.url} alt={item.name} className="h-40 w-full object-cover" />
            ) : (
              <div className="flex h-40 items-center justify-center bg-muted">
                <FileText className="h-12 w-12 text-muted-foreground" />
              </div>
            )}
            <div className="p-4">
              <h2 className="truncate font-semibold">{item.name}</h2>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {item.sizeLabel || item.mimeType} · {item.url.startsWith("data:") ? "Fichier importé" : item.url}
              </p>
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => copyUrl(item)}>
                  {copiedId === item.id ? (
                    <>
                      <Check className="mr-1 h-3.5 w-3.5" /> Copié
                    </>
                  ) : (
                    <>
                      <Copy className="mr-1 h-3.5 w-3.5" /> Copier le lien
                    </>
                  )}
                </Button>
                <Button size="sm" variant="destructive" onClick={() => setDeleteTarget(item)}>
                  Retirer
                </Button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Retirer ce média ?"
        description={`Le fichier « ${deleteTarget?.name || ""} » sera retiré de la médiathèque.`}
        onConfirm={() => {
          if (!deleteTarget) return;
          onUpdate((prev) => ({
            ...prev,
            media: prev.media.filter((m) => m.id !== deleteTarget.id),
          }));
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

const SECTION_META: { key: keyof SectionsConfig; label: string; description: string }[] = [
  { key: "about", label: "À propos", description: "Présentation détaillée, approche et indicateurs clés." },
  { key: "services", label: "Services", description: "Prestations proposées avec mise en avant du service principal." },
  { key: "skills", label: "Compétences", description: "Compétences regroupées par catégories et niveaux qualitatifs." },
  { key: "projects", label: "Projets", description: "Réalisations publiées, projets à la une et projets en cours." },
  { key: "journey", label: "Parcours professionnel", description: "Expériences professionnelles et formations." },
  { key: "certifications", label: "Certifications", description: "Attestations, diplômes et badges vérifiables." },
  { key: "articles", label: "Articles", description: "Articles techniques et réflexions publiés." },
  { key: "testimonials", label: "Témoignages", description: "Avis de clients et retours de collaboration." },
  { key: "contact", label: "Contact", description: "Coordonnées directes et formulaire de prise de contact." },
];

export function SectionsVisibilityAdmin({ state, onUpdate }: AdminSectionProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Sections & visibilité</h1>
        <p className="text-sm text-muted-foreground">
          Activez ou désactivez les sections affichées sur le portfolio et dans le menu de navigation.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {SECTION_META.map((sec) => {
          const enabled = state.sections[sec.key];
          return (
            <div
              key={sec.key}
              className="flex items-center justify-between gap-4 rounded-2xl border bg-card p-5"
            >
              <div>
                <h2 className="font-semibold">{sec.label}</h2>
                <p className="mt-1 text-xs text-muted-foreground">{sec.description}</p>
              </div>
              <Switch
                aria-label={`Activer la section ${sec.label}`}
                checked={enabled}
                onCheckedChange={(checked) =>
                  onUpdate((prev) => ({
                    ...prev,
                    sections: { ...prev.sections, [sec.key]: checked },
                  }))
                }
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
