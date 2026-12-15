import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Award,
  BriefcaseBusiness,
  Crown,
  Eye,
  EyeOff,
  FolderKanban,
  GraduationCap,
  Layers,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { getIconComponent, ICON_OPTIONS } from "@/lib/iconMap";
import {
  slugify,
  type Experience,
  type MediaItem,
  type PortfolioState,
  type Project,
  type Service,
  type Skill,
  type SkillCategory,
} from "@/lib/portfolioStore";
import { ConfirmDialog } from "./ConfirmDialog";
import { MediaPickerButton } from "./MediaPickerModal";

export interface AdminSectionProps {
  state: PortfolioState;
  onUpdate: (updater: (prev: PortfolioState) => PortfolioState) => void;
}

function moveItemByOrder<T extends { id: string; order: number }>(
  items: T[],
  id: string,
  direction: -1 | 1
): T[] {
  const sorted = [...items].sort((a, b) => a.order - b.order);
  const index = sorted.findIndex((item) => item.id === id);
  const targetIndex = index + direction;
  if (index < 0 || targetIndex < 0 || targetIndex >= sorted.length) return items;
  const copy = [...sorted];
  const [moved] = copy.splice(index, 1);
  copy.splice(targetIndex, 0, moved);
  return copy.map((item, idx) => ({ ...item, order: idx + 1 }));
}

export function ProjectsAdminSection({ state, onUpdate }: AdminSectionProps) {
  const [editing, setEditing] = useState<Project | null>(null);
  const [filter, setFilter] = useState<"all" | "published" | "draft" | "in_progress" | "featured">("all");
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const addMedia = (item: MediaItem) =>
    onUpdate((prev) => ({ ...prev, media: [item, ...prev.media] }));

  const startCreate = () => {
    setEditing({
      id: crypto.randomUUID(),
      title: "",
      slug: "",
      description: "",
      details: "",
      image: "",
      gallery: [],
      tags: [],
      demoUrl: "",
      githubUrl: "",
      status: "draft",
      featured: false,
      order: state.projects.length + 1,
      progress: 100,
      client: "",
      year: String(new Date().getFullYear()),
      role: "Développeur Full-Stack",
      category: "Application Web",
      seoTitle: "",
      seoDescription: "",
      ogImage: "",
    });
  };

  const saveProject = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    const slug = slugify(editing.slug || editing.title) || editing.id.slice(0, 8);
    const normalized: Project = {
      ...editing,
      slug,
      progress: editing.status === "in_progress" ? Math.min(99, Math.max(0, editing.progress)) : 100,
    };
    onUpdate((prev) => ({
      ...prev,
      projects: prev.projects.some((p) => p.id === normalized.id)
        ? prev.projects.map((p) => (p.id === normalized.id ? normalized : p))
        : [...prev.projects, normalized],
    }));
    setEditing(null);
  };

  const sortedProjects = [...state.projects].sort((a, b) => a.order - b.order);
  const visibleProjects = sortedProjects.filter((p) => {
    if (filter === "featured") return p.featured;
    if (filter === "all") return true;
    return p.status === filter;
  });

  const statusLabels: Record<Project["status"], string> = {
    published: "Publié",
    draft: "Brouillon",
    in_progress: "En cours",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Projets</h1>
          <p className="text-sm text-muted-foreground">
            Créez, modifiez, publiez, organisez et mettez en avant vos réalisations.
          </p>
        </div>
        <Button onClick={startCreate}>
          <Plus className="mr-1.5 h-4 w-4" />
          Créer un projet
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", `Tous (${state.projects.length})`],
            ["published", `Publiés (${state.projects.filter((p) => p.status === "published").length})`],
            ["draft", `Brouillons (${state.projects.filter((p) => p.status === "draft").length})`],
            ["in_progress", `En cours (${state.projects.filter((p) => p.status === "in_progress").length})`],
            ["featured", `À la une (${state.projects.filter((p) => p.featured).length})`],
          ] as const
        ).map(([key, label]) => (
          <Button
            key={key}
            type="button"
            size="sm"
            variant={filter === key ? "default" : "outline"}
            onClick={() => setFilter(key)}
          >
            {label}
          </Button>
        ))}
      </div>

      {editing && (
        <form onSubmit={saveProject} className="space-y-5 rounded-2xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between border-b pb-3">
            <h2 className="text-lg font-semibold">
              {state.projects.some((p) => p.id === editing.id) ? "Modifier un projet" : "Créer un projet"}
            </h2>
            <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(null)}>
              Fermer
            </Button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="proj-title">Titre du projet *</Label>
              <Input
                id="proj-title"
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="Ex: Kampus"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="proj-slug">
                Slug URL (aperçu : /projects/{slugify(editing.slug || editing.title || "mon-projet")})
              </Label>
              <Input
                id="proj-slug"
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                placeholder="ex: kampus"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="proj-desc">Description courte (carte portfolio) *</Label>
              <Textarea
                id="proj-desc"
                rows={2}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                required
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="proj-details">Description détaillée (fenêtre flottante)</Label>
              <Textarea
                id="proj-details"
                rows={5}
                value={editing.details}
                onChange={(e) => setEditing({ ...editing, details: e.target.value })}
                placeholder="Contexte, défis techniques, architecture, résultats..."
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="proj-image">Image principale</Label>
              <div className="flex gap-2">
                <Input
                  id="proj-image"
                  value={editing.image}
                  onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                  placeholder="/images/projet.png"
                />
                <MediaPickerButton
                  media={state.media}
                  currentValue={editing.image}
                  onSelect={(url) => setEditing({ ...editing, image: url })}
                  onAddMedia={addMedia}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="proj-tags">Technologies (séparées par des virgules)</Label>
              <Input
                id="proj-tags"
                value={editing.tags.join(", ")}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    tags: e.target.value
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="React, TypeScript, Node.js, MySQL"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="proj-demo">Lien de démonstration</Label>
              <Input
                id="proj-demo"
                value={editing.demoUrl}
                onChange={(e) => setEditing({ ...editing, demoUrl: e.target.value })}
                placeholder="https://..."
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="proj-github">Lien GitHub</Label>
              <Input
                id="proj-github"
                value={editing.githubUrl}
                onChange={(e) => setEditing({ ...editing, githubUrl: e.target.value })}
                placeholder="https://github.com/..."
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="proj-client">Client / Contexte</Label>
              <Input
                id="proj-client"
                value={editing.client}
                onChange={(e) => setEditing({ ...editing, client: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="proj-year">Année</Label>
                <Input
                  id="proj-year"
                  value={editing.year}
                  onChange={(e) => setEditing({ ...editing, year: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="proj-cat">Catégorie</Label>
                <Input
                  id="proj-cat"
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="proj-role">Rôle</Label>
              <Input
                id="proj-role"
                value={editing.role}
                onChange={(e) => setEditing({ ...editing, role: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="proj-status">Statut de publication</Label>
                <select
                  id="proj-status"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as Project["status"] })
                  }
                >
                  <option value="published">Publié</option>
                  <option value="draft">Brouillon</option>
                  <option value="in_progress">En cours</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="proj-order">Ordre d'affichage</Label>
                <Input
                  id="proj-order"
                  type="number"
                  min={1}
                  value={editing.order}
                  onChange={(e) => setEditing({ ...editing, order: Math.max(1, Number(e.target.value)) })}
                />
              </div>
            </div>

            {editing.status === "in_progress" && (
              <div className="space-y-1.5">
                <Label htmlFor="proj-progress">Avancement ({editing.progress}%)</Label>
                <Input
                  id="proj-progress"
                  type="range"
                  min={0}
                  max={99}
                  value={editing.progress}
                  onChange={(e) => setEditing({ ...editing, progress: Number(e.target.value) })}
                />
              </div>
            )}

            <div className="flex items-center gap-3 pt-2 md:col-span-2">
              <Switch
                id="proj-featured"
                checked={editing.featured}
                onCheckedChange={(featured) => setEditing({ ...editing, featured })}
              />
              <Label htmlFor="proj-featured">Mettre ce projet à la une sur l'accueil</Label>
            </div>

            <div className="space-y-3 rounded-xl border bg-muted/30 p-4 md:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Métadonnées SEO du projet
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="proj-seo-title">Titre SEO</Label>
                  <Input
                    id="proj-seo-title"
                    value={editing.seoTitle}
                    onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })}
                    placeholder={`${editing.title || "Projet"} — Ben WINS`}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="proj-og">Image Open Graph</Label>
                  <div className="flex gap-2">
                    <Input
                      id="proj-og"
                      value={editing.ogImage}
                      onChange={(e) => setEditing({ ...editing, ogImage: e.target.value })}
                      placeholder={editing.image || "/images/..."}
                    />
                    <MediaPickerButton
                      media={state.media}
                      currentValue={editing.ogImage}
                      onSelect={(url) => setEditing({ ...editing, ogImage: url })}
                      onAddMedia={addMedia}
                    />
                  </div>
                </div>
                <div className="space-y-1 md:col-span-2">
                  <Label htmlFor="proj-seo-desc">Meta description</Label>
                  <Textarea
                    id="proj-seo-desc"
                    rows={2}
                    value={editing.seoDescription}
                    onChange={(e) => setEditing({ ...editing, seoDescription: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button type="submit">Enregistrer le projet</Button>
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Annuler
            </Button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visibleProjects.map((project, index) => (
          <article key={project.id} className="flex flex-col overflow-hidden rounded-2xl border bg-card">
            {project.image ? (
              <img src={project.image} alt={project.title} className="h-40 w-full object-cover" />
            ) : (
              <div className="flex h-40 items-center justify-center bg-muted">
                <FolderKanban className="h-10 w-10 text-muted-foreground" />
              </div>
            )}
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-semibold">{project.title}</h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    /{project.slug || slugify(project.title)} · Ordre #{project.order}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Badge variant={project.status === "published" ? "default" : "secondary"}>
                    {statusLabels[project.status]}
                  </Badge>
                </div>
              </div>
              <p className="mt-3 line-clamp-2 flex-1 text-sm text-muted-foreground">
                {project.description}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                <div className="flex gap-1">
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={`Monter ${project.title}`}
                    disabled={index === 0 || filter !== "all"}
                    onClick={() =>
                      onUpdate((prev) => ({
                        ...prev,
                        projects: moveItemByOrder(prev.projects, project.id, -1),
                      }))
                    }
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={`Descendre ${project.title}`}
                    disabled={index === visibleProjects.length - 1 || filter !== "all"}
                    onClick={() =>
                      onUpdate((prev) => ({
                        ...prev,
                        projects: moveItemByOrder(prev.projects, project.id, 1),
                      }))
                    }
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant={project.featured ? "default" : "ghost"}
                    aria-label={project.featured ? "Retirer de la une" : "Mettre à la une"}
                    onClick={() =>
                      onUpdate((prev) => ({
                        ...prev,
                        projects: prev.projects.map((p) =>
                          p.id === project.id ? { ...p, featured: !p.featured } : p
                        ),
                      }))
                    }
                  >
                    <Star className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={project.status === "published" ? "Dépublier" : "Publier"}
                    onClick={() =>
                      onUpdate((prev) => ({
                        ...prev,
                        projects: prev.projects.map((p) =>
                          p.id === project.id
                            ? { ...p, status: p.status === "published" ? "draft" : "published" }
                            : p
                        ),
                      }))
                    }
                  >
                    {project.status === "published" ? (
                      <Eye className="h-4 w-4 text-primary" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setEditing(project)}>
                    Modifier
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => setDeleteTarget(project)}
                  >
                    Supprimer
                  </Button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Supprimer ce projet ?"
        description={`Le projet « ${deleteTarget?.title || ""} » sera retiré définitivement du portfolio.`}
        onConfirm={() => {
          if (!deleteTarget) return;
          onUpdate((prev) => ({
            ...prev,
            projects: prev.projects.filter((p) => p.id !== deleteTarget.id),
          }));
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export function SkillsAdminSection({ state, onUpdate }: AdminSectionProps) {
  const [tab, setTab] = useState<"skills" | "categories">("skills");
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [editingCat, setEditingCat] = useState<SkillCategory | null>(null);
  const [deleteSkill, setDeleteSkill] = useState<Skill | null>(null);
  const [deleteCat, setDeleteCat] = useState<SkillCategory | null>(null);

  const addMedia = (item: MediaItem) =>
    onUpdate((prev) => ({ ...prev, media: [item, ...prev.media] }));

  const sortedCategories = [...state.skillCategories].sort((a, b) => a.order - b.order);

  const saveSkill = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingSkill) return;
    onUpdate((prev) => ({
      ...prev,
      skills: prev.skills.some((s) => s.id === editingSkill.id)
        ? prev.skills.map((s) => (s.id === editingSkill.id ? editingSkill : s))
        : [...prev.skills, editingSkill],
    }));
    setEditingSkill(null);
  };

  const saveCategory = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingCat) return;
    onUpdate((prev) => ({
      ...prev,
      skillCategories: prev.skillCategories.some((c) => c.id === editingCat.id)
        ? prev.skillCategories.map((c) => (c.id === editingCat.id ? editingCat : c))
        : [...prev.skillCategories, editingCat],
    }));
    setEditingCat(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Compétences</h1>
          <p className="text-sm text-muted-foreground">
            Organisez vos compétences par catégories avec niveaux qualitatifs (sans pourcentages arbitraires).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={tab === "skills" ? "default" : "outline"}
            onClick={() => setTab("skills")}
          >
            Organiser les compétences
          </Button>
          <Button
            variant={tab === "categories" ? "default" : "outline"}
            onClick={() => setTab("categories")}
          >
            Gérer les catégories
          </Button>
          {tab === "skills" ? (
            <Button
              onClick={() =>
                setEditingSkill({
                  id: crypto.randomUUID(),
                  name: "",
                  category: sortedCategories[0]?.name || "Développement Full-Stack",
                  level: "Maîtrisé",
                  icon: "Code2",
                  logoUrl: "",
                  description: "",
                  tags: [],
                  order: state.skills.length + 1,
                })
              }
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Ajouter une compétence
            </Button>
          ) : (
            <Button
              onClick={() =>
                setEditingCat({
                  id: crypto.randomUUID(),
                  name: "",
                  description: "",
                  icon: "Layers",
                  order: state.skillCategories.length + 1,
                })
              }
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Créer une catégorie
            </Button>
          )}
        </div>
      </div>

      {tab === "skills" ? (
        <>
          {editingSkill && (
            <form onSubmit={saveSkill} className="grid gap-4 rounded-2xl border bg-card p-6 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="skill-name">Nom de la compétence *</Label>
                <Input
                  id="skill-name"
                  value={editingSkill.name}
                  onChange={(e) => setEditingSkill({ ...editingSkill, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="skill-category">Catégorie *</Label>
                <Input
                  id="skill-category"
                  list="skill-categories-list"
                  value={editingSkill.category}
                  onChange={(e) => setEditingSkill({ ...editingSkill, category: e.target.value })}
                  required
                />
                <datalist id="skill-categories-list">
                  {sortedCategories.map((cat) => (
                    <option key={cat.id} value={cat.name} />
                  ))}
                </datalist>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="skill-level">Niveau qualitatif</Label>
                <select
                  id="skill-level"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  value={editingSkill.level}
                  onChange={(e) =>
                    setEditingSkill({ ...editingSkill, level: e.target.value as Skill["level"] })
                  }
                >
                  <option value="Maîtrisé">Maîtrisé</option>
                  <option value="Intermédiaire">Intermédiaire</option>
                  <option value="En apprentissage">En apprentissage</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="skill-icon">Icône</Label>
                <select
                  id="skill-icon"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  value={editingSkill.icon}
                  onChange={(e) => setEditingSkill({ ...editingSkill, icon: e.target.value })}
                >
                  {ICON_OPTIONS.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="skill-logo">Logo personnalisé (optionnel)</Label>
                <div className="flex gap-2">
                  <Input
                    id="skill-logo"
                    value={editingSkill.logoUrl}
                    onChange={(e) => setEditingSkill({ ...editingSkill, logoUrl: e.target.value })}
                    placeholder="URL ou image médiathèque"
                  />
                  <MediaPickerButton
                    media={state.media}
                    currentValue={editingSkill.logoUrl}
                    onSelect={(url) => setEditingSkill({ ...editingSkill, logoUrl: url })}
                    onAddMedia={addMedia}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="skill-tags">Technologies associées (virgules)</Label>
                <Input
                  id="skill-tags"
                  value={editingSkill.tags.join(", ")}
                  onChange={(e) =>
                    setEditingSkill({
                      ...editingSkill,
                      tags: e.target.value
                        .split(",")
                        .map((t) => t.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="React, Next.js, TypeScript"
                />
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label htmlFor="skill-desc">Description</Label>
                <Textarea
                  id="skill-desc"
                  rows={2}
                  value={editingSkill.description}
                  onChange={(e) => setEditingSkill({ ...editingSkill, description: e.target.value })}
                />
              </div>
              <div className="flex gap-2 md:col-span-2">
                <Button type="submit">Enregistrer</Button>
                <Button type="button" variant="outline" onClick={() => setEditingSkill(null)}>
                  Annuler
                </Button>
              </div>
            </form>
          )}

          <div className="space-y-6">
            {Array.from(
              new Set([
                ...sortedCategories.map((c) => c.name),
                ...state.skills.map((s) => s.category),
              ])
            ).map((categoryName) => {
              const items = state.skills
                .filter((s) => s.category === categoryName)
                .sort((a, b) => a.order - b.order);
              if (items.length === 0) return null;
              return (
                <section key={categoryName} className="space-y-3">
                  <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                    {categoryName}
                  </h2>
                  <div className="grid gap-3 md:grid-cols-2">
                    {items.map((skill) => {
                      const Icon = getIconComponent(skill.icon);
                      return (
                        <div
                          key={skill.id}
                          className="flex items-start justify-between gap-4 rounded-2xl border bg-card p-5"
                        >
                          <div className="flex items-start gap-3">
                            {skill.logoUrl ? (
                              <img
                                src={skill.logoUrl}
                                alt=""
                                className="h-10 w-10 rounded-xl object-cover"
                              />
                            ) : (
                              <div className="rounded-xl bg-gradient p-2.5 text-white">
                                <Icon className="h-5 w-5" />
                              </div>
                            )}
                            <div>
                              <h3 className="font-semibold">{skill.name}</h3>
                              <p className="text-xs text-muted-foreground">
                                {skill.level} · #{skill.order}
                              </p>
                              {skill.description && (
                                <p className="mt-1.5 text-xs text-muted-foreground">
                                  {skill.description}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex shrink-0 flex-col items-end gap-2">
                            <div className="flex gap-1">
                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                aria-label="Monter"
                                onClick={() =>
                                  onUpdate((prev) => ({
                                    ...prev,
                                    skills: moveItemByOrder(prev.skills, skill.id, -1),
                                  }))
                                }
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                aria-label="Descendre"
                                onClick={() =>
                                  onUpdate((prev) => ({
                                    ...prev,
                                    skills: moveItemByOrder(prev.skills, skill.id, 1),
                                  }))
                                }
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setEditingSkill(skill)}
                              >
                                Modifier
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => setDeleteSkill(skill)}
                              >
                                Supprimer
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </>
      ) : (
        <div className="space-y-4">
          {editingCat && (
            <form onSubmit={saveCategory} className="grid gap-4 rounded-2xl border bg-card p-6 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cat-name">Nom de la catégorie *</Label>
                <Input
                  id="cat-name"
                  value={editingCat.name}
                  onChange={(e) => setEditingCat({ ...editingCat, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cat-icon">Icône</Label>
                <select
                  id="cat-icon"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  value={editingCat.icon}
                  onChange={(e) => setEditingCat({ ...editingCat, icon: e.target.value })}
                >
                  {ICON_OPTIONS.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label htmlFor="cat-desc">Description</Label>
                <Textarea
                  id="cat-desc"
                  rows={2}
                  value={editingCat.description}
                  onChange={(e) => setEditingCat({ ...editingCat, description: e.target.value })}
                />
              </div>
              <div className="flex gap-2 md:col-span-2">
                <Button type="submit">Enregistrer</Button>
                <Button type="button" variant="outline" onClick={() => setEditingCat(null)}>
                  Annuler
                </Button>
              </div>
            </form>
          )}
          <div className="grid gap-4 md:grid-cols-2">
            {sortedCategories.map((cat, idx) => {
              const Icon = getIconComponent(cat.icon);
              return (
                <div key={cat.id} className="flex items-start justify-between rounded-2xl border bg-card p-5">
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-gradient p-2.5 text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="font-semibold">{cat.name}</h2>
                      <p className="mt-1 text-xs text-muted-foreground">{cat.description}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        disabled={idx === 0}
                        onClick={() =>
                          onUpdate((prev) => ({
                            ...prev,
                            skillCategories: moveItemByOrder(prev.skillCategories, cat.id, -1),
                          }))
                        }
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        disabled={idx === sortedCategories.length - 1}
                        onClick={() =>
                          onUpdate((prev) => ({
                            ...prev,
                            skillCategories: moveItemByOrder(prev.skillCategories, cat.id, 1),
                          }))
                        }
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => setEditingCat(cat)}>
                        Modifier
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => setDeleteCat(cat)}>
                        Supprimer
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteSkill)}
        onOpenChange={(open) => !open && setDeleteSkill(null)}
        title="Supprimer cette compétence ?"
        description={`La compétence « ${deleteSkill?.name || ""} » sera supprimée définitivement.`}
        onConfirm={() => {
          if (!deleteSkill) return;
          onUpdate((prev) => ({
            ...prev,
            skills: prev.skills.filter((s) => s.id !== deleteSkill.id),
          }));
          setDeleteSkill(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteCat)}
        onOpenChange={(open) => !open && setDeleteCat(null)}
        title="Supprimer cette catégorie ?"
        description={`La catégorie « ${deleteCat?.name || ""} » sera retirée.`}
        onConfirm={() => {
          if (!deleteCat) return;
          onUpdate((prev) => ({
            ...prev,
            skillCategories: prev.skillCategories.filter((c) => c.id !== deleteCat.id),
          }));
          setDeleteCat(null);
        }}
      />
    </div>
  );
}

export function ProfileAdminSection({ state, onUpdate }: AdminSectionProps) {
  const profile = state.profile;
  const setProfile = (patch: Partial<PortfolioState["profile"]>) =>
    onUpdate((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
  const addMedia = (item: MediaItem) =>
    onUpdate((prev) => ({ ...prev, media: [item, ...prev.media] }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Profil professionnel</h1>
        <p className="text-sm text-muted-foreground">
          Identité, positionnement, CV téléchargeable, disponibilité et liens professionnels.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 rounded-2xl border bg-card p-6 lg:col-span-2">
          <h2 className="font-semibold">Identité & Présentation</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="prof-first">Prénom</Label>
              <Input
                id="prof-first"
                value={profile.firstName}
                onChange={(e) => setProfile({ firstName: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-last">Nom</Label>
              <Input
                id="prof-last"
                value={profile.lastName}
                onChange={(e) => setProfile({ lastName: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-name">Nom affiché</Label>
              <Input
                id="prof-name"
                value={profile.name}
                onChange={(e) => setProfile({ name: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-title">Titre professionnel</Label>
              <Input
                id="prof-title"
                value={profile.title}
                onChange={(e) => setProfile({ title: e.target.value })}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="prof-tagline">Présentation courte (Hero)</Label>
              <Textarea
                id="prof-tagline"
                rows={2}
                value={profile.tagline}
                onChange={(e) => setProfile({ tagline: e.target.value })}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="prof-bio">Biographie complète (À propos — 1 paragraphe par ligne)</Label>
              <Textarea
                id="prof-bio"
                rows={5}
                value={profile.aboutParagraphs.join("\n\n")}
                onChange={(e) =>
                  setProfile({
                    aboutParagraphs: e.target.value
                      .split(/\n{2,}/)
                      .map((p) => p.trim())
                      .filter(Boolean),
                    bio: e.target.value.split(/\n{2,}/)[0]?.trim() || profile.bio,
                  })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-spec">Spécialités (séparées par des virgules)</Label>
              <Input
                id="prof-spec"
                value={profile.specialties.join(", ")}
                onChange={(e) =>
                  setProfile({
                    specialties: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-exp">Années d'expérience affichées</Label>
              <Input
                id="prof-exp"
                value={profile.yearsExperience}
                onChange={(e) => setProfile({ yearsExperience: e.target.value })}
                placeholder="2+"
              />
            </div>
          </div>
        </div>

        <div className="space-y-5 rounded-2xl border bg-card p-6">
          <h2 className="font-semibold">Photo, CV & Statut</h2>
          <div className="flex flex-col items-center gap-3">
            <img
              src={profile.avatar || "/images/profile.png"}
              alt={profile.name}
              className="h-28 w-28 rounded-full border object-cover"
            />
            <div className="flex w-full gap-2">
              <Input
                value={profile.avatar}
                onChange={(e) => setProfile({ avatar: e.target.value })}
                placeholder="/images/profile.png"
                aria-label="URL photo de profil"
              />
              <MediaPickerButton
                media={state.media}
                currentValue={profile.avatar}
                onSelect={(url) => setProfile({ avatar: url })}
                onAddMedia={addMedia}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prof-cv">CV téléchargeable (PDF ou lien)</Label>
            <div className="flex gap-2">
              <Input
                id="prof-cv"
                value={profile.cvUrl}
                onChange={(e) => setProfile({ cvUrl: e.target.value })}
                placeholder="/cv-ben-wins.pdf"
              />
              <MediaPickerButton
                media={state.media}
                acceptType="document"
                currentValue={profile.cvUrl}
                label="CV"
                onSelect={(url) => setProfile({ cvUrl: url })}
                onAddMedia={addMedia}
              />
            </div>
          </div>

          <div className="space-y-3 rounded-xl border bg-muted/30 p-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="prof-available">Disponible pour de nouveaux projets</Label>
              <Switch
                id="prof-available"
                checked={profile.available}
                onCheckedChange={(available) => setProfile({ available })}
              />
            </div>
            <Input
              value={profile.availabilityText}
              onChange={(e) => setProfile({ availabilityText: e.target.value })}
              placeholder="Disponible pour de nouveaux projets"
              aria-label="Texte du badge de disponibilité"
            />
          </div>
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border bg-card p-6">
        <h2 className="font-semibold">Réseaux & Liens professionnels</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="prof-email">Email professionnel</Label>
            <Input
              id="prof-email"
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ email: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-web">Site web</Label>
            <Input
              id="prof-web"
              value={profile.website}
              onChange={(e) => setProfile({ website: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-github">GitHub</Label>
            <Input
              id="prof-github"
              value={profile.github}
              onChange={(e) => setProfile({ github: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-linkedin">LinkedIn</Label>
            <Input
              id="prof-linkedin"
              value={profile.linkedin}
              onChange={(e) => setProfile({ linkedin: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-wa">WhatsApp professionnel</Label>
            <Input
              id="prof-wa"
              value={profile.whatsapp}
              onChange={(e) => setProfile({ whatsapp: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-fb">Facebook</Label>
            <Input
              id="prof-fb"
              value={profile.facebook}
              onChange={(e) => setProfile({ facebook: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-3 border-t pt-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Autres liens externes</span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                setProfile({
                  extraLinks: [
                    ...profile.extraLinks,
                    { id: crypto.randomUUID(), label: "", url: "" },
                  ],
                })
              }
            >
              <Plus className="mr-1 h-3.5 w-3.5" /> Ajouter un lien
            </Button>
          </div>
          {profile.extraLinks.map((link) => (
            <div key={link.id} className="flex gap-2">
              <Input
                placeholder="Libellé (ex: X / Malt)"
                value={link.label}
                onChange={(e) =>
                  setProfile({
                    extraLinks: profile.extraLinks.map((l) =>
                      l.id === link.id ? { ...l, label: e.target.value } : l
                    ),
                  })
                }
              />
              <Input
                placeholder="https://..."
                value={link.url}
                onChange={(e) =>
                  setProfile({
                    extraLinks: profile.extraLinks.map((l) =>
                      l.id === link.id ? { ...l, url: e.target.value } : l
                    ),
                  })
                }
              />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label="Retirer ce lien"
                onClick={() =>
                  setProfile({
                    extraLinks: profile.extraLinks.filter((l) => l.id !== link.id),
                  })
                }
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function JourneyAdminSection({ state, onUpdate }: AdminSectionProps) {
  const [editing, setEditing] = useState<Experience | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Experience | null>(null);

  const saveExperience = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    onUpdate((prev) => ({
      ...prev,
      experiences: prev.experiences.some((item) => item.id === editing.id)
        ? prev.experiences.map((item) => (item.id === editing.id ? editing : item))
        : [...prev.experiences, editing],
    }));
    setEditing(null);
  };

  const sorted = [...state.experiences].sort((a, b) => a.order - b.order);
  const experiences = sorted.filter((e) => e.type === "Expérience");
  const formations = sorted.filter((e) => e.type === "Formation");

  const renderGroup = (title: string, icon: React.ReactNode, items: Experience[]) => (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        {icon}
        <h2 className="text-lg font-semibold">{title} ({items.length})</h2>
      </div>
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
          Aucun élément dans cette catégorie.
        </p>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border bg-card p-5"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{item.period || "Période non précisée"}</Badge>
                  {item.current && <Badge>En cours</Badge>}
                </div>
                <h3 className="font-semibold">{item.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {item.organization}
                  {item.location ? ` · ${item.location}` : ""}
                </p>
                {item.description && (
                  <p className="pt-1 text-sm text-muted-foreground">{item.description}</p>
                )}
              </div>
              <div className="flex items-center gap-1">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() =>
                    onUpdate((prev) => ({
                      ...prev,
                      experiences: moveItemByOrder(prev.experiences, item.id, -1),
                    }))
                  }
                >
                  <ArrowUp className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() =>
                    onUpdate((prev) => ({
                      ...prev,
                      experiences: moveItemByOrder(prev.experiences, item.id, 1),
                    }))
                  }
                >
                  <ArrowDown className="h-4 w-4" />
                </Button>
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
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Parcours professionnel</h1>
          <p className="text-sm text-muted-foreground">
            Gérez vos expériences professionnelles, missions et formations par ordre chronologique.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() =>
              setEditing({
                id: crypto.randomUUID(),
                title: "",
                organization: "",
                location: "",
                period: "",
                current: false,
                description: "",
                highlights: [],
                type: "Expérience",
                order: state.experiences.length + 1,
              })
            }
          >
            <Plus className="mr-1.5 h-4 w-4" />
            Ajouter une expérience
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              setEditing({
                id: crypto.randomUUID(),
                title: "",
                organization: "",
                location: "",
                period: "",
                current: false,
                description: "",
                highlights: [],
                type: "Formation",
                order: state.experiences.length + 1,
              })
            }
          >
            <GraduationCap className="mr-1.5 h-4 w-4" />
            Ajouter une formation
          </Button>
        </div>
      </div>

      {editing && (
        <form onSubmit={saveExperience} className="grid gap-4 rounded-2xl border bg-card p-6 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="exp-title">Intitulé / Diplôme *</Label>
            <Input
              id="exp-title"
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="exp-org">Entreprise / École *</Label>
            <Input
              id="exp-org"
              value={editing.organization}
              onChange={(e) => setEditing({ ...editing, organization: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="exp-period">Période</Label>
            <Input
              id="exp-period"
              value={editing.period}
              onChange={(e) => setEditing({ ...editing, period: e.target.value })}
              placeholder="2024 - Présent"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="exp-loc">Lieu</Label>
            <Input
              id="exp-loc"
              value={editing.location}
              onChange={(e) => setEditing({ ...editing, location: e.target.value })}
              placeholder="Cotonou / Remote"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="exp-type">Sous-section</Label>
            <select
              id="exp-type"
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
              value={editing.type}
              onChange={(e) =>
                setEditing({ ...editing, type: e.target.value as Experience["type"] })
              }
            >
              <option value="Expérience">Expérience</option>
              <option value="Formation">Formation</option>
            </select>
          </div>
          <div className="flex items-center gap-3 pt-6">
            <Switch
              id="exp-current"
              checked={editing.current}
              onCheckedChange={(current) => setEditing({ ...editing, current })}
            />
            <Label htmlFor="exp-current">En cours actuellement</Label>
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="exp-desc">Description</Label>
            <Textarea
              id="exp-desc"
              rows={3}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="exp-highlights">Points clés (séparés par des virgules)</Label>
            <Input
              id="exp-highlights"
              value={editing.highlights.join(", ")}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  highlights: e.target.value
                    .split(",")
                    .map((v) => v.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>
          <div className="flex gap-2 md:col-span-2">
            <Button type="submit">Enregistrer</Button>
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Annuler
            </Button>
          </div>
        </form>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        {renderGroup("Expériences", <BriefcaseBusiness className="h-5 w-5 text-primary" />, experiences)}
        {renderGroup("Formations", <Award className="h-5 w-5 text-primary" />, formations)}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Supprimer cet élément du parcours ?"
        description={`« ${deleteTarget?.title || ""} » sera retiré définitivement.`}
        onConfirm={() => {
          if (!deleteTarget) return;
          onUpdate((prev) => ({
            ...prev,
            experiences: prev.experiences.filter((e) => e.id !== deleteTarget.id),
          }));
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}

export function ServicesAdminSection({ state, onUpdate }: AdminSectionProps) {
  const [editing, setEditing] = useState<Service | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);

  const saveService = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    onUpdate((prev) => {
      const updated = prev.services.some((s) => s.id === editing.id)
        ? prev.services.map((s) => (s.id === editing.id ? editing : s))
        : [...prev.services, editing];
      return { ...prev, services: updated };
    });
    setEditing(null);
  };

  const sorted = [...state.services].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Services</h1>
          <p className="text-sm text-muted-foreground">
            Gérez vos prestations, leur visibilité, leur ordre et le service principal.
          </p>
        </div>
        <Button
          onClick={() =>
            setEditing({
              id: crypto.randomUUID(),
              title: "",
              description: "",
              features: [],
              icon: "Layers",
              visible: true,
              main: false,
              order: state.services.length + 1,
            })
          }
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Créer un service
        </Button>
      </div>

      {editing && (
        <form onSubmit={saveService} className="grid gap-4 rounded-2xl border bg-card p-6 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="srv-title">Titre du service *</Label>
            <Input
              id="srv-title"
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="srv-icon">Icône</Label>
            <select
              id="srv-icon"
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
              value={editing.icon}
              onChange={(e) => setEditing({ ...editing, icon: e.target.value })}
            >
              {ICON_OPTIONS.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="srv-desc">Description</Label>
            <Textarea
              id="srv-desc"
              rows={3}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="srv-features">Points inclus (séparés par des virgules)</Label>
            <Input
              id="srv-features"
              value={editing.features.join(", ")}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  features: e.target.value
                    .split(",")
                    .map((f) => f.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>
          <div className="flex flex-wrap items-center gap-6 md:col-span-2">
            <label className="flex items-center gap-2 text-sm">
              <Switch
                checked={editing.visible}
                onCheckedChange={(visible) => setEditing({ ...editing, visible })}
              />
              Visible sur le portfolio
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Switch
                checked={editing.main}
                onCheckedChange={(main) => setEditing({ ...editing, main })}
              />
              Définir comme service principal
            </label>
          </div>
          <div className="flex gap-2 md:col-span-2">
            <Button type="submit">Enregistrer</Button>
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Annuler
            </Button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {sorted.map((service, idx) => {
          const Icon = getIconComponent(service.icon);
          return (
            <div key={service.id} className="flex flex-col rounded-2xl border bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-gradient p-2.5 text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-semibold">{service.title}</h2>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      <Badge variant={service.visible ? "default" : "secondary"}>
                        {service.visible ? "Visible" : "Masqué"}
                      </Badge>
                      {service.main && (
                        <Badge variant="outline" className="border-primary text-primary">
                          Service principal
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <Layers className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="mt-3 flex-1 text-sm text-muted-foreground">{service.description}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                <div className="flex gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    disabled={idx === 0}
                    onClick={() =>
                      onUpdate((prev) => ({
                        ...prev,
                        services: moveItemByOrder(prev.services, service.id, -1),
                      }))
                    }
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    disabled={idx === sorted.length - 1}
                    onClick={() =>
                      onUpdate((prev) => ({
                        ...prev,
                        services: moveItemByOrder(prev.services, service.id, 1),
                      }))
                    }
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={service.visible ? "Masquer" : "Afficher"}
                    onClick={() =>
                      onUpdate((prev) => ({
                        ...prev,
                        services: prev.services.map((s) =>
                          s.id === service.id ? { ...s, visible: !s.visible } : s
                        ),
                      }))
                    }
                  >
                    {service.visible ? (
                      <Eye className="h-4 w-4 text-primary" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                  <Button
                    size="icon"
                    variant={service.main ? "default" : "ghost"}
                    aria-label="Service principal"
                    onClick={() =>
                      onUpdate((prev) => ({
                        ...prev,
                        services: prev.services.map((s) =>
                          s.id === service.id ? { ...s, main: !s.main } : s
                        ),
                      }))
                    }
                  >
                    <Crown className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setEditing(service)}>
                    Modifier
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => setDeleteTarget(service)}
                  >
                    Supprimer
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Supprimer ce service ?"
        description={`Le service « ${deleteTarget?.title || ""} » sera supprimé définitivement.`}
        onConfirm={() => {
          if (!deleteTarget) return;
          onUpdate((prev) => ({
            ...prev,
            services: prev.services.filter((s) => s.id !== deleteTarget.id),
          }));
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
