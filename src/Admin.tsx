import { useEffect, useState } from "react";
import {
  BarChart3, BriefcaseBusiness, ChevronRight, Eye, FolderKanban, Home,
  LockKeyhole, LogOut, Mail, Menu, Palette, Search, Settings, ShieldCheck,
  Sparkles, Upload, UserRound, X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  getPortfolioState,
  resetPortfolioState,
  savePortfolioState,
  type PortfolioState,
  type Project,
  type Skill,
  type Experience,
  type Service,
} from "@/lib/portfolioStore";

const navItems = [
  { id: "dashboard", label: "Tableau de bord", icon: Home },
  { id: "projects", label: "Projets", icon: FolderKanban },
  { id: "skills", label: "Compétences", icon: Sparkles },
  { id: "profile", label: "Profil professionnel", icon: UserRound },
  { id: "journey", label: "Parcours professionnel", icon: BriefcaseBusiness },
  { id: "services", label: "Services", icon: Palette },
  { id: "messages", label: "Messages & demandes", icon: Mail },
  { id: "media", label: "Médiathèque", icon: Upload },
  { id: "seo", label: "Référencement & SEO", icon: Search },
  { id: "stats", label: "Statistiques", icon: BarChart3 },
  { id: "settings", label: "Paramètres du site", icon: Settings },
  { id: "security", label: "Sécurité", icon: ShieldCheck },
];

function Login({ password, onLogin }: { password: string; onLogin: () => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (value === password) {
      sessionStorage.setItem("ben-wins-admin-auth", "true");
      onLogin();
    } else {
      setError("Clé de connexion incorrecte.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(circle_at_top,_hsl(var(--gradient-start)/.18),transparent_45%),hsl(var(--background))] p-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-3xl border bg-card p-8 shadow-2xl">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient text-white">
          <LockKeyhole className="h-7 w-7" />
        </div>
        <h1 className="text-center text-2xl font-bold">Administration</h1>
        <p className="mt-2 mb-6 text-center text-sm text-muted-foreground">Saisissez votre clé pour accéder au tableau de bord.</p>
        <label className="mb-2 block text-sm font-medium">Clé de connexion</label>
        <Input type="password" value={value} onChange={(event) => setValue(event.target.value)} autoFocus />
        {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
        <Button className="mt-5 w-full bg-gradient text-white" type="submit">Se connecter</Button>
      </form>
    </div>
  );
}

function Card({ title, value, detail }: { title: string; value: string | number; detail: string }) {
  return (
    <div className="rounded-2xl border bg-card p-5">
      <p className="text-sm text-muted-foreground">{title}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
    </div>
  );
}

export default function Admin() {
  const [state, setState] = useState<PortfolioState>(() => getPortfolioState());
  const [authenticated, setAuthenticated] = useState(() => sessionStorage.getItem("ben-wins-admin-auth") === "true");
  const [active, setActive] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [editingExperience, setEditingExperience] = useState<Experience | null>(null);
  const [editingService, setEditingService] = useState<Service | null>(null);

  useEffect(() => savePortfolioState(state), [state]);

  const update = (patch: Partial<PortfolioState>) => setState((current) => ({ ...current, ...patch }));

  const unread = state.messages.filter((message) => message.status === "non lu").length;

  if (!authenticated) return <Login password={state.password} onLogin={() => setAuthenticated(true)} />;

  const renderContent = () => {
    if (active === "dashboard") {
      return (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold">Bonjour, Ben</h1>
            <p className="mt-1 text-sm text-muted-foreground">Vue générale de votre portfolio professionnel.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card title="Projets" value={state.projects.length} detail={`${state.projects.filter((item) => item.status === "published").length} publiés`} />
            <Card title="Compétences" value={state.skills.length} detail="Organisées par catégories" />
            <Card title="Messages" value={state.messages.length} detail={`${unread} non lus`} />
            <Card title="Visibilité" value={state.settings.theme === "system" ? "Auto" : state.settings.theme} detail="Paramètre d'affichage" />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border bg-card p-6">
              <h2 className="font-semibold">Projets récents</h2>
              <div className="mt-4 space-y-3">
                {state.projects.slice().sort((a, b) => a.order - b.order).slice(0, 5).map((project) => (
                  <button key={project.id} onClick={() => setActive("projects")} className="flex w-full items-center justify-between rounded-xl border p-3 text-left hover:bg-accent">
                    <span><b>{project.title}</b><small className="block text-muted-foreground">{project.status}</small></span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border bg-card p-6">
              <h2 className="font-semibold">Actions rapides</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Button onClick={() => { setEditingProject({ id: crypto.randomUUID(), title: "", description: "", image: "", tags: [], demoUrl: "", githubUrl: "", status: "draft", featured: false, order: state.projects.length + 1, slug: "", details: "" }); setActive("projects"); }}>Créer un projet</Button>
                <Button variant="outline" onClick={() => setActive("messages")}>Voir les messages</Button>
                <Button variant="outline" onClick={() => setActive("profile")}>Modifier mon profil</Button>
                <Button variant="outline" onClick={() => setActive("seo")}>Gérer le SEO</Button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (active === "projects") {
      const saveProject = (event: React.FormEvent) => {
        event.preventDefault();
        if (!editingProject) return;
        const slug = editingProject.slug || editingProject.title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
        const project = { ...editingProject, slug };
        setState((current) => ({
          ...current,
          projects: current.projects.some((item) => item.id === project.id)
            ? current.projects.map((item) => item.id === project.id ? project : item)
            : [...current.projects, project],
        }));
        setEditingProject(null);
      };

      return (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div><h1 className="text-2xl font-bold">Projets</h1><p className="text-sm text-muted-foreground">Créez, organisez et publiez vos réalisations.</p></div>
            <Button onClick={() => setEditingProject({ id: crypto.randomUUID(), title: "", description: "", image: "", tags: [], demoUrl: "", githubUrl: "", status: "draft", featured: false, order: state.projects.length + 1, slug: "", details: "" })}>Créer un projet</Button>
          </div>
          {editingProject && (
            <form onSubmit={saveProject} className="grid gap-4 rounded-2xl border bg-card p-6 md:grid-cols-2">
              <Input placeholder="Titre" value={editingProject.title} onChange={(event) => setEditingProject({ ...editingProject, title: event.target.value })} required />
              <Input placeholder="Slug (ex: mon-projet)" value={editingProject.slug} onChange={(event) => setEditingProject({ ...editingProject, slug: event.target.value })} />
              <Textarea className="md:col-span-2" placeholder="Description courte" value={editingProject.description} onChange={(event) => setEditingProject({ ...editingProject, description: event.target.value })} required />
              <Textarea className="md:col-span-2" placeholder="Description détaillée..." value={editingProject.details} onChange={(event) => setEditingProject({ ...editingProject, details: event.target.value })} />
              <Input placeholder="URL de l'image" value={editingProject.image} onChange={(event) => setEditingProject({ ...editingProject, image: event.target.value })} />
              <Input placeholder="Technologies séparées par des virgules" value={editingProject.tags.join(", ")} onChange={(event) => setEditingProject({ ...editingProject, tags: event.target.value.split(",").map((tag) => tag.trim()).filter(Boolean) })} />
              <Input placeholder="Lien de démonstration" value={editingProject.demoUrl} onChange={(event) => setEditingProject({ ...editingProject, demoUrl: event.target.value })} />
              <Input placeholder="Lien GitHub" value={editingProject.githubUrl} onChange={(event) => setEditingProject({ ...editingProject, githubUrl: event.target.value })} />
              <Input type="number" min="1" placeholder="Ordre" value={editingProject.order} onChange={(event) => setEditingProject({ ...editingProject, order: Number(event.target.value) })} />
              <select className="h-10 rounded-md border bg-background px-3" value={editingProject.status} onChange={(event) => setEditingProject({ ...editingProject, status: event.target.value as Project["status"] })}>
                <option value="draft">Brouillon</option><option value="published">Publié</option>
              </select>
              <label className="flex items-center gap-3 text-sm"><Switch checked={editingProject.featured} onCheckedChange={(checked) => setEditingProject({ ...editingProject, featured: checked })} /> Projet à la une</label>
              <div className="flex gap-2 md:col-span-2"><Button type="submit">Enregistrer</Button><Button type="button" variant="outline" onClick={() => setEditingProject(null)}>Annuler</Button></div>
            </form>
          )}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {state.projects.slice().sort((a, b) => a.order - b.order).map((project) => (
              <article key={project.id} className="overflow-hidden rounded-2xl border bg-card">
                {project.image && <img src={project.image} alt="" className="h-40 w-full object-cover" />}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3"><div><h2 className="font-semibold">{project.title}</h2><p className="mt-1 text-xs text-muted-foreground">{project.status === "published" ? "Publié" : "Brouillon"} · #{project.order}</p></div><Eye className={`h-4 w-4 ${project.featured ? "text-primary" : "text-muted-foreground"}`} /></div>
                  <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{project.description}</p>
                  <div className="mt-4 flex gap-2"><Button size="sm" variant="outline" onClick={() => setEditingProject(project)}>Modifier</Button><Button size="sm" variant="destructive" onClick={() => { if (confirm(`Supprimer définitivement « ${project.title} » ?`)) setState((current) => ({ ...current, projects: current.projects.filter((item) => item.id !== project.id) })); }}>Supprimer</Button></div>
                </div>
              </article>
            ))}
          </div>
        </div>
      );
    }

    if (active === "skills") {
      const saveSkill = (event: React.FormEvent) => {
        event.preventDefault();
        if (!editingSkill) return;
        setState((current) => ({ ...current, skills: current.skills.some((item) => item.id === editingSkill.id) ? current.skills.map((item) => item.id === editingSkill.id ? editingSkill : item) : [...current.skills, editingSkill] }));
        setEditingSkill(null);
      };
      return (
        <div className="space-y-6">
          <div className="flex justify-between"><div><h1 className="text-2xl font-bold">Compétences</h1><p className="text-sm text-muted-foreground">Gestion des catégories et de l'affichage.</p></div><Button onClick={() => setEditingSkill({ id: crypto.randomUUID(), name: "", category: "", level: "Maîtrisé", icon: "Code2", order: state.skills.length + 1 })}>Ajouter une compétence</Button></div>
          {editingSkill && <form onSubmit={saveSkill} className="grid gap-4 rounded-2xl border bg-card p-6 md:grid-cols-2"><Input placeholder="Nom" value={editingSkill.name} onChange={(event) => setEditingSkill({ ...editingSkill, name: event.target.value })} required /><Input placeholder="Catégorie" value={editingSkill.category} onChange={(event) => setEditingSkill({ ...editingSkill, category: event.target.value })} required /><select className="h-10 rounded-md border bg-background px-3" value={editingSkill.level} onChange={(event) => setEditingSkill({ ...editingSkill, level: event.target.value as Skill["level"] })}><option>Maîtrisé</option><option>Intermédiaire</option><option>En apprentissage</option></select><Input type="number" min="1" value={editingSkill.order} onChange={(event) => setEditingSkill({ ...editingSkill, order: Number(event.target.value) })} /><div className="flex gap-2 md:col-span-2"><Button type="submit">Enregistrer</Button><Button type="button" variant="outline" onClick={() => setEditingSkill(null)}>Annuler</Button></div></form>}
          <div className="grid gap-4 md:grid-cols-2">
            {state.skills.slice().sort((a, b) => a.order - b.order).map((skill) => <div key={skill.id} className="flex items-center justify-between rounded-2xl border bg-card p-5"><div><h2 className="font-semibold">{skill.name}</h2><p className="text-sm text-muted-foreground">{skill.category} · {skill.level}</p></div><div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => setEditingSkill(skill)}>Modifier</Button><Button size="sm" variant="destructive" onClick={() => confirm("Supprimer cette compétence ?") && setState((current) => ({ ...current, skills: current.skills.filter((item) => item.id !== skill.id) }))}>Supprimer</Button></div></div>)}
          </div>
        </div>
      );
    }

    if (active === "profile") {
      const profile = state.profile;
      return (
        <div className="space-y-6">
          <div><h1 className="text-2xl font-bold">Profil professionnel</h1><p className="text-sm text-muted-foreground">Informations affichées sur votre portfolio.</p></div>
          <div className="grid gap-4 rounded-2xl border bg-card p-6 md:grid-cols-2">
            <Input value={profile.name} onChange={(event) => update({ profile: { ...profile, name: event.target.value } })} placeholder="Nom complet" />
            <Input value={profile.title} onChange={(event) => update({ profile: { ...profile, title: event.target.value } })} placeholder="Titre professionnel" />
            <Textarea className="md:col-span-2" value={profile.bio} onChange={(event) => update({ profile: { ...profile, bio: event.target.value } })} placeholder="Présentation" />
            <Input value={profile.avatar} onChange={(event) => update({ profile: { ...profile, avatar: event.target.value } })} placeholder="Photo de profil" />
            <Input value={profile.cvUrl} onChange={(event) => update({ profile: { ...profile, cvUrl: event.target.value } })} placeholder="Lien du CV téléchargeable" />
            <Input value={profile.github} onChange={(event) => update({ profile: { ...profile, github: event.target.value } })} placeholder="GitHub" />
            <Input value={profile.linkedin} onChange={(event) => update({ profile: { ...profile, linkedin: event.target.value } })} placeholder="LinkedIn" />
            <Input value={profile.whatsapp} onChange={(event) => update({ profile: { ...profile, whatsapp: event.target.value } })} placeholder="WhatsApp" />
            <Input value={profile.facebook} onChange={(event) => update({ profile: { ...profile, facebook: event.target.value } })} placeholder="Facebook" />
            <label className="flex items-center gap-3 text-sm md:col-span-2"><Switch checked={profile.available} onCheckedChange={(available) => update({ profile: { ...profile, available } })} /> Disponible pour de nouveaux projets</label>
          </div>
        </div>
      );
    }

    if (active === "journey") {
      const saveExperience = (event: React.FormEvent) => { event.preventDefault(); if (!editingExperience) return; setState((current) => ({ ...current, experiences: current.experiences.some((item) => item.id === editingExperience.id) ? current.experiences.map((item) => item.id === editingExperience.id ? editingExperience : item) : [...current.experiences, editingExperience] })); setEditingExperience(null); };
      return <div className="space-y-6"><div className="flex justify-between"><div><h1 className="text-2xl font-bold">Parcours professionnel</h1><p className="text-sm text-muted-foreground">Expériences et formations.</p></div><Button onClick={() => setEditingExperience({ id: crypto.randomUUID(), title: "", organization: "", period: "", description: "", type: "Expérience" })}>Ajouter une expérience</Button></div>{editingExperience && <form onSubmit={saveExperience} className="grid gap-4 rounded-2xl border bg-card p-6 md:grid-cols-2"><Input required placeholder="Titre" value={editingExperience.title} onChange={(event) => setEditingExperience({ ...editingExperience, title: event.target.value })} /><Input required placeholder="Organisation" value={editingExperience.organization} onChange={(event) => setEditingExperience({ ...editingExperience, organization: event.target.value })} /><Input placeholder="Période" value={editingExperience.period} onChange={(event) => setEditingExperience({ ...editingExperience, period: event.target.value })} /><select className="h-10 rounded-md border bg-background px-3" value={editingExperience.type} onChange={(event) => setEditingExperience({ ...editingExperience, type: event.target.value as Experience["type"] })}><option>Expérience</option><option>Formation</option></select><Textarea className="md:col-span-2" placeholder="Description" value={editingExperience.description} onChange={(event) => setEditingExperience({ ...editingExperience, description: event.target.value })} /><div className="flex gap-2 md:col-span-2"><Button type="submit">Enregistrer</Button><Button type="button" variant="outline" onClick={() => setEditingExperience(null)}>Annuler</Button></div></form>}<div className="space-y-3">{state.experiences.map((item) => <div key={item.id} className="flex items-center justify-between rounded-2xl border bg-card p-5"><div><p className="text-xs text-primary">{item.type} · {item.period}</p><h2 className="font-semibold">{item.title}</h2><p className="text-sm text-muted-foreground">{item.organization}</p></div><div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => setEditingExperience(item)}>Modifier</Button><Button size="sm" variant="destructive" onClick={() => confirm("Supprimer cet élément ?") && setState((current) => ({ ...current, experiences: current.experiences.filter((value) => value.id !== item.id) }))}>Supprimer</Button></div></div>)}</div></div>;
    }

    if (active === "services") {
      const saveService = (event: React.FormEvent) => { event.preventDefault(); if (!editingService) return; setState((current) => ({ ...current, services: current.services.some((item) => item.id === editingService.id) ? current.services.map((item) => item.id === editingService.id ? editingService : item) : [...current.services, editingService] })); setEditingService(null); };
      return <div className="space-y-6"><div className="flex justify-between"><div><h1 className="text-2xl font-bold">Services</h1><p className="text-sm text-muted-foreground">Gérez les prestations proposées.</p></div><Button onClick={() => setEditingService({ id: crypto.randomUUID(), title: "", description: "", visible: true, main: false, order: state.services.length + 1 })}>Créer un service</Button></div>{editingService && <form onSubmit={saveService} className="grid gap-4 rounded-2xl border bg-card p-6 md:grid-cols-2"><Input required placeholder="Titre" value={editingService.title} onChange={(event) => setEditingService({ ...editingService, title: event.target.value })} /><Input type="number" min="1" value={editingService.order} onChange={(event) => setEditingService({ ...editingService, order: Number(event.target.value) })} /><Textarea className="md:col-span-2" placeholder="Description" value={editingService.description} onChange={(event) => setEditingService({ ...editingService, description: event.target.value })} /><label className="flex items-center gap-3 text-sm"><Switch checked={editingService.visible} onCheckedChange={(visible) => setEditingService({ ...editingService, visible })} /> Visible</label><label className="flex items-center gap-3 text-sm"><Switch checked={editingService.main} onCheckedChange={(main) => setEditingService({ ...editingService, main })} /> Service principal</label><div className="flex gap-2 md:col-span-2"><Button type="submit">Enregistrer</Button><Button type="button" variant="outline" onClick={() => setEditingService(null)}>Annuler</Button></div></form>}<div className="grid gap-4 md:grid-cols-2">{state.services.slice().sort((a, b) => a.order - b.order).map((service) => <div key={service.id} className="rounded-2xl border bg-card p-5"><div className="flex justify-between"><div><h2 className="font-semibold">{service.title}</h2><p className="mt-1 text-xs text-muted-foreground">{service.visible ? "Visible" : "Masqué"} · {service.main ? "Principal" : "Standard"}</p></div><BriefcaseBusiness className="h-5 w-5 text-primary" /></div><p className="mt-3 text-sm text-muted-foreground">{service.description}</p><div className="mt-4 flex gap-2"><Button size="sm" variant="outline" onClick={() => setEditingService(service)}>Modifier</Button><Button size="sm" variant="destructive" onClick={() => confirm("Supprimer ce service ?") && setState((current) => ({ ...current, services: current.services.filter((item) => item.id !== service.id) }))}>Supprimer</Button></div></div>)}</div></div>;
    }

    if (active === "messages") {
      return <div className="space-y-6"><div><h1 className="text-2xl font-bold">Messages & demandes</h1><p className="text-sm text-muted-foreground">Aperçu des demandes envoyées depuis le formulaire.</p></div>{state.messages.length === 0 ? <div className="rounded-2xl border bg-card p-10 text-center text-muted-foreground">Aucune demande pour le moment.</div> : <div className="space-y-3">{state.messages.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((message) => <div key={message.id} className="rounded-2xl border bg-card p-5"><div className="flex items-start justify-between gap-4"><div><h2 className="font-semibold">{message.name}</h2><p className="text-xs text-muted-foreground">{message.email} · {message.whatsapp} · {new Date(message.createdAt).toLocaleString("fr-FR")}</p></div><select className="h-9 rounded-md border bg-background px-2 text-xs" value={message.status} onChange={(event) => setState((current) => ({ ...current, messages: current.messages.map((item) => item.id === message.id ? { ...item, status: event.target.value as typeof item.status } : item) }))}><option>non lu</option><option>lu</option><option>traité</option><option>archivé</option></select></div><p className="mt-4 whitespace-pre-wrap text-sm text-muted-foreground">{message.message}</p><Button className="mt-4" size="sm" variant="destructive" onClick={() => confirm("Supprimer cette demande ?") && setState((current) => ({ ...current, messages: current.messages.filter((item) => item.id !== message.id) }))}>Supprimer</Button></div>)}</div>}</div>;
    }

    if (active === "media") {
      const [mediaName, setMediaName] = useState("");
      const [mediaUrl, setMediaUrl] = useState("");
      const addMedia = (event: React.FormEvent) => { event.preventDefault(); if (!mediaName || !mediaUrl) return; setState((current) => ({ ...current, media: [...current.media, { id: crypto.randomUUID(), name: mediaName, url: mediaUrl, type: "image", createdAt: new Date().toISOString() }] })); setMediaName(""); setMediaUrl(""); };
      return <div className="space-y-6"><div><h1 className="text-2xl font-bold">Médiathèque</h1><p className="text-sm text-muted-foreground">Centralisez les liens d'images et fichiers réutilisables.</p></div><form onSubmit={addMedia} className="grid gap-3 rounded-2xl border bg-card p-5 md:grid-cols-[1fr_1fr_auto]"><Input placeholder="Nom du média" value={mediaName} onChange={(event) => setMediaName(event.target.value)} /><Input placeholder="URL /images/exemple.png" value={mediaUrl} onChange={(event) => setMediaUrl(event.target.value)} /><Button type="submit">Ajouter</Button></form><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{state.media.map((item) => <article key={item.id} className="overflow-hidden rounded-2xl border bg-card">{item.url.match(/\.(jpg|jpeg|png|webp|gif)$/i) && <img src={item.url} alt="" className="h-40 w-full object-cover" />}<div className="p-4"><h2 className="truncate font-semibold">{item.name}</h2><p className="mt-1 truncate text-xs text-muted-foreground">{item.url}</p><Button className="mt-3" size="sm" variant="destructive" onClick={() => confirm("Retirer ce média ?") && setState((current) => ({ ...current, media: current.media.filter((value) => value.id !== item.id) }))}>Retirer</Button></div></article>)}</div></div>;
    }

    if (active === "seo") {
      return <div className="space-y-6"><div><h1 className="text-2xl font-bold">Référencement & SEO</h1><p className="text-sm text-muted-foreground">Métadonnées et partage social.</p></div><div className="grid gap-4 rounded-2xl border bg-card p-6"><Input value={state.seo.title} onChange={(event) => update({ seo: { ...state.seo, title: event.target.value } })} placeholder="Titre SEO" /><Textarea value={state.seo.description} onChange={(event) => update({ seo: { ...state.seo, description: event.target.value } })} placeholder="Meta description" /><Input value={state.seo.ogImage} onChange={(event) => update({ seo: { ...state.seo, ogImage: event.target.value } })} placeholder="Image Open Graph" /><Input value={state.seo.canonicalUrl} onChange={(event) => update({ seo: { ...state.seo, canonicalUrl: event.target.value } })} placeholder="URL canonique" /></div></div>;
    }

    if (active === "stats") {
      return <div className="space-y-6"><div><h1 className="text-2xl font-bold">Statistiques</h1><p className="text-sm text-muted-foreground">Indicateurs essentiels et données locales.</p></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Card title="Projets consultés" value="—" detail="À connecter à Analytics" /><Card title="Visites" value="—" detail="À connecter à Analytics" /><Card title="Messages reçus" value={state.messages.length} detail="Depuis le formulaire" /><Card title="Taux de contact" value="—" detail="À connecter à Analytics" /></div><div className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground">Pour des mesures fiables, connectez Google Analytics 4 via les paramètres du site. Évitez un suivi complexe au démarrage.</div></div>;
    }

    if (active === "settings") {
      return <div className="space-y-6"><div><h1 className="text-2xl font-bold">Paramètres du site</h1><p className="text-sm text-muted-foreground">Configuration générale et apparence.</p></div><div className="grid gap-4 rounded-2xl border bg-card p-6 md:grid-cols-2"><Input value={state.settings.siteName} onChange={(event) => update({ settings: { ...state.settings, siteName: event.target.value } })} placeholder="Nom du site" /><select className="h-10 rounded-md border bg-background px-3" value={state.settings.language} onChange={(event) => update({ settings: { ...state.settings, language: event.target.value } })}><option value="fr">Français</option><option value="en">English</option></select><select className="h-10 rounded-md border bg-background px-3" value={state.settings.theme} onChange={(event) => update({ settings: { ...state.settings, theme: event.target.value as "light" | "dark" | "system" } })}><option value="system">Système</option><option value="light">Clair</option><option value="dark">Sombre</option></select><Input type="color" value={state.settings.primaryColor} onChange={(event) => update({ settings: { ...state.settings, primaryColor: event.target.value } })} /><Input className="md:col-span-2" value={state.settings.recipientEmail} onChange={(event) => update({ settings: { ...state.settings, recipientEmail: event.target.value } })} placeholder="Adresse email de réception" /></div></div>;
    }

    if (active === "security") {
      const [newPassword, setNewPassword] = useState("");
      const [confirmation, setConfirmation] = useState("");
      const [securityMessage, setSecurityMessage] = useState("");
      const changePassword = (event: React.FormEvent) => { event.preventDefault(); if (newPassword.length < 8) { setSecurityMessage("Utilisez au moins 8 caractères."); return; } if (newPassword !== confirmation) { setSecurityMessage("Les clés ne correspondent pas."); return; } setState((current) => ({ ...current, password: newPassword })); setNewPassword(""); setConfirmation(""); setSecurityMessage("Clé de connexion modifiée."); };
      return <div className="space-y-6"><div><h1 className="text-2xl font-bold">Sécurité</h1><p className="text-sm text-muted-foreground">Protégez l'accès à l'administration.</p></div><form onSubmit={changePassword} className="max-w-xl space-y-4 rounded-2xl border bg-card p-6"><Input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="Nouvelle clé de connexion" /><Input type="password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder="Confirmer la clé" /><Button type="submit">Modifier la clé</Button>{securityMessage && <p className="text-sm text-muted-foreground">{securityMessage}</p>}</form><Button variant="destructive" onClick={() => { if (confirm("Réinitialiser toutes les données du portfolio ?")) { resetPortfolioState(); setState(getPortfolioState()); } }}>Réinitialiser les données</Button></div>;
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-muted/30 text-foreground">
      {sidebarOpen && <button aria-label="Fermer le menu" className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setSidebarOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r bg-card transition-transform lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-16 items-center justify-between px-5"><div className="text-lg font-bold text-gradient">Ben WINS <span className="block text-[10px] font-normal text-muted-foreground">Administration</span></div><button className="lg:hidden" onClick={() => setSidebarOpen(false)}><X className="h-5 w-5" /></button></div>
        <nav className="flex-1 overflow-y-auto px-3 py-3">
          {navItems.map((item) => { const Icon = item.icon; return <button key={item.id} onClick={() => { setActive(item.id); setSidebarOpen(false); }} className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${active === item.id ? "bg-gradient text-white shadow" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}><Icon className="h-4 w-4" /><span className="flex-1 text-left">{item.label}</span>{item.id === "messages" && unread > 0 && <span className="rounded-full bg-destructive px-2 py-0.5 text-[10px] text-white">{unread}</span>}</button>; })}
        </nav>
        <div className="border-t p-3"><button onClick={() => { sessionStorage.removeItem("ben-wins-admin-auth"); setAuthenticated(false); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-accent"><LogOut className="h-4 w-4" /> Se déconnecter</button></div>
      </aside>
      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-card/90 px-4 backdrop-blur lg:px-8"><button className="lg:hidden" onClick={() => setSidebarOpen(true)}><Menu className="h-5 w-5" /></button><div className="ml-auto flex items-center gap-3"><a href="/" className="text-xs text-muted-foreground hover:text-foreground">Voir le site</a><div className="h-8 w-8 rounded-full bg-gradient" /></div></header>
        <main className="p-4 lg:p-8">{renderContent()}</main>
      </div>
    </div>
  );
}
