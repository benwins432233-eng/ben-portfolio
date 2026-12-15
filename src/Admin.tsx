import { useEffect, useRef, useState } from "react";
import {
  Award,
  BarChart3,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  FolderKanban,
  Home,
  LayoutGrid,
  LockKeyhole,
  LogOut,
  Mail,
  Menu,
  Newspaper,
  Palette,
  Quote,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  applyPortfolioThemeAndSeo,
  fetchPortfolioFromServer,
  getPortfolioState,
  loginAdmin,
  logoutAdmin,
  savePortfolioToServer,
  type PortfolioState,
} from "@/lib/portfolioStore";
import {
  JourneyAdminSection,
  ProfileAdminSection,
  ProjectsAdminSection,
  ServicesAdminSection,
  SkillsAdminSection,
} from "./admin/AdminCoreSections";
import {
  ArticlesAdminSection,
  CertificationsAdminSection,
  MediaAdminSection,
  SectionsVisibilityAdmin,
  TestimonialsAdminSection,
} from "./admin/AdminSectionsContent";
import {
  MessagesAdminSection,
  SecurityAdminSection,
  SeoAdminSection,
  SettingsAdminSection,
  StatsAdminSection,
} from "./admin/AdminSystemSections";

type AdminTab =
  | "dashboard"
  | "projects"
  | "skills"
  | "profile"
  | "journey"
  | "services"
  | "articles"
  | "testimonials"
  | "certifications"
  | "media"
  | "sections"
  | "messages"
  | "seo"
  | "stats"
  | "settings"
  | "security";

const CONTENT_NAV: { id: AdminTab; label: string; icon: typeof Home }[] = [
  { id: "projects", label: "Projets", icon: FolderKanban },
  { id: "skills", label: "Compétences", icon: Sparkles },
  { id: "profile", label: "Profil professionnel", icon: UserRound },
  { id: "journey", label: "Parcours professionnel", icon: BriefcaseBusiness },
  { id: "services", label: "Services", icon: Palette },
  { id: "articles", label: "Articles", icon: Newspaper },
  { id: "testimonials", label: "Témoignages", icon: Quote },
  { id: "certifications", label: "Certifications", icon: Award },
  { id: "media", label: "Médiathèque", icon: Upload },
];

const ADMIN_NAV: { id: AdminTab; label: string; icon: typeof Home }[] = [
  { id: "dashboard", label: "Tableau de bord", icon: Home },
  { id: "sections", label: "Sections & visibilité", icon: LayoutGrid },
  { id: "messages", label: "Messages & demandes", icon: Mail },
  { id: "seo", label: "Référencement & SEO", icon: Search },
  { id: "stats", label: "Statistiques", icon: BarChart3 },
  { id: "settings", label: "Paramètres du site", icon: Settings },
  { id: "security", label: "Sécurité", icon: ShieldCheck },
];

function LoginScreen({ onSuccess }: { onSuccess: () => void }) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    const res = await loginAdmin(password);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Clé de connexion incorrecte.");
      return;
    }
    onSuccess();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(circle_at_top,_hsl(var(--gradient-start)/.18),transparent_45%),hsl(var(--background))] p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-3xl border bg-card p-8 shadow-2xl"
      >
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient text-white">
          <LockKeyhole className="h-7 w-7" />
        </div>
        <h1 className="text-center text-2xl font-bold">Administration</h1>
        <p className="mt-2 mb-6 text-center text-sm text-muted-foreground">
          Saisissez la clé de connexion pour accéder au tableau de bord de Ben WINS.
        </p>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="admin-password">Clé de connexion</Label>
            <button
              type="button"
              aria-pressed={showPassword}
              onClick={() => setShowPassword((v) => !v)}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showPassword ? "Masquer" : "Afficher"}
            </button>
          </div>
          <Input
            id="admin-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
            required
          />
        </div>

        {error && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {error}
          </p>
        )}

        <Button className="mt-5 w-full bg-gradient text-white" type="submit" disabled={loading}>
          {loading ? "Vérification..." : "Se connecter"}
        </Button>

        <div className="mt-5 text-center">
          <a href="/" className="text-xs text-muted-foreground hover:text-foreground">
            ← Retour au portfolio public
          </a>
        </div>
      </form>
    </div>
  );
}

function KpiCard({
  title,
  value,
  detail,
}: {
  title: string;
  value: string | number;
  detail: string;
}) {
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
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [active, setActive] = useState<AdminTab>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "error">("saved");
  const [saveError, setSaveError] = useState("");
  const isHydratedRef = useRef(false);
  const saveTimerRef = useRef<number | null>(null);

  const loadAuthenticatedState = async () => {
    setCheckingAuth(true);
    const res = await fetchPortfolioFromServer();
    setState(res.state);
    setAuthenticated(res.authenticated);
    isHydratedRef.current = res.authenticated;
    setCheckingAuth(false);
  };

  useEffect(() => {
    let activeFlag = true;
    void fetchPortfolioFromServer().then((res) => {
      if (!activeFlag) return;
      setState(res.state);
      setAuthenticated(res.authenticated);
      isHydratedRef.current = res.authenticated;
      setCheckingAuth(false);
    });
    return () => {
      activeFlag = false;
    };
  }, []);

  useEffect(() => {
    applyPortfolioThemeAndSeo(state);
    document.title = `Administration — ${state.settings.siteName}`;
  }, [state]);

  const persistState = async (next: PortfolioState) => {
    setSaveStatus("saving");
    setSaveError("");
    const res = await savePortfolioToServer(next);
    if (res.unauthorized) {
      setAuthenticated(false);
      isHydratedRef.current = false;
      return;
    }
    if (!res.ok) {
      setSaveStatus("error");
      setSaveError(res.error || "Erreur d'enregistrement.");
      return;
    }
    setSaveStatus("saved");
  };

  const handleUpdate = (updater: (prev: PortfolioState) => PortfolioState) => {
    setState((prev) => {
      const next = updater(prev);
      if (isHydratedRef.current) {
        setSaveStatus("saving");
        if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = window.setTimeout(() => {
          void persistState(next);
        }, 350);
      }
      return next;
    });
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-sm text-muted-foreground">
        Vérification de la session administrateur...
      </div>
    );
  }

  if (!authenticated) {
    return <LoginScreen onSuccess={() => void loadAuthenticatedState()} />;
  }

  const unreadCount = state.messages.filter((m) => m.status === "non lu").length;
  const publishedProjectsCount = state.projects.filter((p) => p.status === "published").length;

  const renderNavButton = (item: { id: AdminTab; label: string; icon: typeof Home }) => {
    const Icon = item.icon;
    const isActive = active === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          setActive(item.id);
          setSidebarOpen(false);
        }}
        className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${
          isActive
            ? "bg-gradient text-white shadow"
            : "text-muted-foreground hover:bg-accent hover:text-foreground"
        }`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span className="flex-1 text-left">{item.label}</span>
        {item.id === "messages" && unreadCount > 0 && (
          <span className="rounded-full bg-destructive px-2 py-0.5 text-[10px] font-semibold text-white">
            {unreadCount}
          </span>
        )}
      </button>
    );
  };

  const renderContent = () => {
    switch (active) {
      case "dashboard":
        return (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold">Bonjour, {state.profile.firstName || "Ben"}</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Système de gestion de votre identité professionnelle et de l'administration du portfolio.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <KpiCard
                title="Projets"
                value={state.projects.length}
                detail={`${publishedProjectsCount} publiés · ${state.projects.filter((p) => p.featured).length} à la une`}
              />
              <KpiCard
                title="Compétences"
                value={state.skills.length}
                detail={`${state.skillCategories.length} catégories`}
              />
              <KpiCard
                title="Messages"
                value={state.messages.length}
                detail={`${unreadCount} non lus`}
              />
              <KpiCard
                title="Visites"
                value={state.analytics.visits.toLocaleString("fr-FR")}
                detail={`${Object.values(state.analytics.projectViews).reduce((a, b) => a + b, 0)} projets consultés`}
              />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border bg-card p-6">
                <h2 className="font-semibold">Projets récents</h2>
                <div className="mt-4 space-y-2.5">
                  {state.projects
                    .slice()
                    .sort((a, b) => a.order - b.order)
                    .slice(0, 5)
                    .map((project) => (
                      <button
                        key={project.id}
                        type="button"
                        onClick={() => setActive("projects")}
                        className="flex w-full items-center justify-between rounded-xl border p-3 text-left transition hover:bg-accent"
                      >
                        <span>
                          <strong className="block text-sm">{project.title}</strong>
                          <small className="text-xs text-muted-foreground">
                            {project.status === "published"
                              ? "Publié"
                              : project.status === "in_progress"
                                ? `En cours (${project.progress}%)`
                                : "Brouillon"}
                            {project.featured ? " · À la une" : ""}
                          </small>
                        </span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </button>
                    ))}
                </div>
              </div>

              <div className="rounded-2xl border bg-card p-6">
                <h2 className="font-semibold">Accès rapides</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <Button onClick={() => setActive("projects")}>Gérer les projets</Button>
                  <Button variant="outline" onClick={() => setActive("skills")}>
                    Gérer les compétences
                  </Button>
                  <Button variant="outline" onClick={() => setActive("profile")}>
                    Profil professionnel
                  </Button>
                  <Button variant="outline" onClick={() => setActive("services")}>
                    Gérer les services
                  </Button>
                  <Button variant="outline" onClick={() => setActive("messages")}>
                    Messages & demandes ({unreadCount})
                  </Button>
                  <Button variant="outline" onClick={() => setActive("seo")}>
                    Référencement & SEO
                  </Button>
                </div>
              </div>
            </div>
          </div>
        );
      case "projects":
        return <ProjectsAdminSection state={state} onUpdate={handleUpdate} />;
      case "skills":
        return <SkillsAdminSection state={state} onUpdate={handleUpdate} />;
      case "profile":
        return <ProfileAdminSection state={state} onUpdate={handleUpdate} />;
      case "journey":
        return <JourneyAdminSection state={state} onUpdate={handleUpdate} />;
      case "services":
        return <ServicesAdminSection state={state} onUpdate={handleUpdate} />;
      case "articles":
        return <ArticlesAdminSection state={state} onUpdate={handleUpdate} />;
      case "testimonials":
        return <TestimonialsAdminSection state={state} onUpdate={handleUpdate} />;
      case "certifications":
        return <CertificationsAdminSection state={state} onUpdate={handleUpdate} />;
      case "media":
        return <MediaAdminSection state={state} onUpdate={handleUpdate} />;
      case "sections":
        return <SectionsVisibilityAdmin state={state} onUpdate={handleUpdate} />;
      case "messages":
        return <MessagesAdminSection state={state} onUpdate={handleUpdate} />;
      case "seo":
        return <SeoAdminSection state={state} onUpdate={handleUpdate} />;
      case "stats":
        return <StatsAdminSection state={state} onUpdate={handleUpdate} />;
      case "settings":
        return <SettingsAdminSection state={state} onUpdate={handleUpdate} />;
      case "security":
        return (
          <SecurityAdminSection
            onResetState={(next) => {
              setState(next);
              setSaveStatus("saved");
            }}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-muted/30 text-foreground">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Fermer le menu"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r bg-card transition-transform lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b px-5">
          <div className="text-lg font-bold text-gradient">
            {state.settings.siteName}
            <span className="block text-[10px] font-normal text-muted-foreground">
              Administration
            </span>
          </div>
          <button
            type="button"
            aria-label="Fermer"
            className="lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Menu d'administration" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          <div>
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Administration
            </p>
            {ADMIN_NAV.map(renderNavButton)}
          </div>
          <div>
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Contenu du portfolio
            </p>
            {CONTENT_NAV.map(renderNavButton)}
          </div>
        </nav>

        <div className="border-t p-3">
          <button
            type="button"
            onClick={async () => {
              await logoutAdmin();
              setAuthenticated(false);
              isHydratedRef.current = false;
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition hover:bg-accent hover:text-foreground"
          >
            <LogOut className="h-4 w-4" /> Se déconnecter
          </button>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b bg-card/90 px-4 backdrop-blur lg:px-8">
          <button
            type="button"
            aria-label="Ouvrir le menu"
            className="lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2 text-xs">
            {saveStatus === "saving" && (
              <span className="text-muted-foreground">Enregistrement serveur...</span>
            )}
            {saveStatus === "saved" && (
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" /> Synchronisé
              </span>
            )}
            {saveStatus === "error" && (
              <span role="alert" className="text-destructive">
                {saveError}
              </span>
            )}
          </div>

          <div className="ml-auto flex items-center gap-3">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void persistState(state)}
            >
              <Save className="mr-1.5 h-3.5 w-3.5" />
              Enregistrer
            </Button>
            <a href="/" className="text-xs font-medium text-muted-foreground hover:text-foreground">
              Voir le site ↗
            </a>
          </div>
        </header>

        <main className="p-4 lg:p-8">{renderContent()}</main>
      </div>
    </div>
  );
}
