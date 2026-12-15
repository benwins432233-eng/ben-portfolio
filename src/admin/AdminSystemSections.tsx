import { useState } from "react";
import {
  BarChart3,
  ExternalLink,
  Eye,
  EyeOff,
  Globe,
  Mail,
  MessageSquare,
  RefreshCcw,
  Search,
  ShieldCheck,
} from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  changeAdminPassword,
  deleteMessageOnServer,
  resetPortfolioOnServer,
  updateMessageStatusOnServer,
  type ContactMessage,
  type MediaItem,
  type MessageStatus,
  type PortfolioState,
} from "@/lib/portfolioStore";
import type { AdminSectionProps } from "./AdminCoreSections";
import { ConfirmDialog } from "./ConfirmDialog";
import { MediaPickerButton } from "./MediaPickerModal";

export function MessagesAdminSection({ state, onUpdate }: AdminSectionProps) {
  const [filter, setFilter] = useState<"all" | MessageStatus>("all");
  const [query, setQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);

  const changeStatus = async (id: string, status: MessageStatus) => {
    onUpdate((prev) => ({
      ...prev,
      messages: prev.messages.map((m) => (m.id === id ? { ...m, status } : m)),
    }));
    const serverMessages = await updateMessageStatusOnServer(id, status);
    if (serverMessages) {
      onUpdate((prev) => ({ ...prev, messages: serverMessages }));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    setDeleteTarget(null);
    const serverMessages = await deleteMessageOnServer(targetId);
    onUpdate((prev) => ({
      ...prev,
      messages: serverMessages || prev.messages.filter((m) => m.id !== targetId),
    }));
  };

  const filtered = [...state.messages]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .filter((m) => (filter === "all" ? true : m.status === filter))
    .filter((m) => {
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
      );
    });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Messages & demandes</h1>
        <p className="text-sm text-muted-foreground">
          Aperçu des demandes envoyées depuis le formulaire de contact (en complément de votre boîte Gmail/Resend).
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["all", "non lu", "lu", "traité", "archivé"] as const).map((status) => (
            <Button
              key={status}
              size="sm"
              variant={filter === status ? "default" : "outline"}
              onClick={() => setFilter(status)}
            >
              {status === "all"
                ? `Tous (${state.messages.length})`
                : `${status} (${state.messages.filter((m) => m.status === status).length})`}
            </Button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Rechercher..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Rechercher dans les messages"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card p-10 text-center">
          <MessageSquare className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Aucune demande correspondante.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((msg) => {
            const waClean = msg.whatsapp.replace(/[^\d]/g, "");
            return (
              <article key={msg.id} className="rounded-2xl border bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-semibold">{msg.name}</h2>
                      <Badge variant={msg.status === "non lu" ? "default" : "secondary"}>
                        {msg.status}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {msg.email} · {msg.whatsapp} · {new Date(msg.createdAt).toLocaleString("fr-FR")}
                    </p>
                  </div>
                  <select
                    aria-label={`Statut du message de ${msg.name}`}
                    className="h-9 rounded-md border bg-background px-2.5 text-xs"
                    value={msg.status}
                    onChange={(e) => changeStatus(msg.id, e.target.value as MessageStatus)}
                  >
                    <option value="non lu">Non lu</option>
                    <option value="lu">Lu</option>
                    <option value="traité">Traité</option>
                    <option value="archivé">Archivé</option>
                  </select>
                </div>
                <p className="mt-4 whitespace-pre-wrap rounded-xl bg-muted/40 p-4 text-sm">
                  {msg.message}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button asChild size="sm" variant="outline">
                    <a href={`mailto:${msg.email}?subject=Re:%20Votre%20demande%20sur%20Ben%20WINS`}>
                      <Mail className="mr-1.5 h-3.5 w-3.5" />
                      Répondre par email
                    </a>
                  </Button>
                  {waClean && (
                    <Button asChild size="sm" variant="outline">
                      <a
                        href={`https://wa.me/${waClean}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                        Ouvrir WhatsApp
                      </a>
                    </Button>
                  )}
                  <Button size="sm" variant="destructive" onClick={() => setDeleteTarget(msg)}>
                    Supprimer
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Supprimer cette demande ?"
        description={`Le message de « ${deleteTarget?.name || ""} » sera supprimé définitivement de la boîte de réception.`}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

export function SeoAdminSection({ state, onUpdate }: AdminSectionProps) {
  const seo = state.seo;
  const setSeo = (patch: Partial<PortfolioState["seo"]>) =>
    onUpdate((prev) => ({ ...prev, seo: { ...prev.seo, ...patch } }));
  const addMedia = (item: MediaItem) =>
    onUpdate((prev) => ({ ...prev, media: [item, ...prev.media] }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Référencement & SEO</h1>
          <p className="text-sm text-muted-foreground">
            Métadonnées d'accueil, Open Graph, favicon, indexation et sitemap dynamique.
          </p>
        </div>
        <Button asChild variant="outline">
          <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer">
            <Globe className="mr-1.5 h-4 w-4" />
            Voir /sitemap.xml
          </a>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 rounded-2xl border bg-card p-6 lg:col-span-2">
          <div className="space-y-1.5">
            <Label htmlFor="seo-title">Titre SEO de la page d'accueil</Label>
            <Input
              id="seo-title"
              value={seo.title}
              onChange={(e) => setSeo({ title: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="seo-desc">Meta description</Label>
            <Textarea
              id="seo-desc"
              rows={3}
              value={seo.description}
              onChange={(e) => setSeo({ description: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">
              {seo.description.length} / 160 caractères recommandés
            </p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="seo-kw">Mots-clés SEO</Label>
            <Input
              id="seo-kw"
              value={seo.keywords}
              onChange={(e) => setSeo({ keywords: e.target.value })}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="seo-og">Image Open Graph (partage social)</Label>
              <div className="flex gap-2">
                <Input
                  id="seo-og"
                  value={seo.ogImage}
                  onChange={(e) => setSeo({ ogImage: e.target.value })}
                />
                <MediaPickerButton
                  media={state.media}
                  currentValue={seo.ogImage}
                  onSelect={(url) => setSeo({ ogImage: url })}
                  onAddMedia={addMedia}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="seo-fav">Favicon</Label>
              <div className="flex gap-2">
                <Input
                  id="seo-fav"
                  value={seo.favicon}
                  onChange={(e) => setSeo({ favicon: e.target.value })}
                  placeholder="/images/profile.png"
                />
                <MediaPickerButton
                  media={state.media}
                  currentValue={seo.favicon}
                  onSelect={(url) => setSeo({ favicon: url })}
                  onAddMedia={addMedia}
                />
              </div>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="seo-canon">URL canonique</Label>
            <Input
              id="seo-canon"
              value={seo.canonicalUrl}
              onChange={(e) => setSeo({ canonicalUrl: e.target.value })}
            />
          </div>
          <div className="flex items-center justify-between rounded-xl border bg-muted/30 p-4">
            <div>
              <Label htmlFor="seo-index">Autoriser l'indexation (moteurs de recherche)</Label>
              <p className="text-xs text-muted-foreground">
                Gère la balise robots et l'inclusion des URLs dans /sitemap.xml.
              </p>
            </div>
            <Switch
              id="seo-index"
              checked={seo.allowIndexing}
              onCheckedChange={(allowIndexing) => setSeo({ allowIndexing })}
            />
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border bg-card p-6">
          <h2 className="font-semibold">Aperçu Google SERP</h2>
          <div className="rounded-xl border bg-background p-4">
            <p className="truncate text-xs text-muted-foreground">{seo.canonicalUrl || "https://ben-wins.vercel.app"}</p>
            <p className="mt-1 line-clamp-1 text-base font-medium text-blue-600 dark:text-blue-400">
              {seo.title || "Ben WINS"}
            </p>
            <p className="mt-1 line-clamp-3 text-xs text-muted-foreground">
              {seo.description || "Ajoutez une meta description..."}
            </p>
          </div>
          {seo.ogImage && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Aperçu Open Graph</p>
              <img
                src={seo.ogImage}
                alt="Aperçu Open Graph"
                className="h-36 w-full rounded-xl border object-cover"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function StatsAdminSection({ state, onUpdate }: AdminSectionProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const analytics = state.analytics;
  const totalProjectViews = Object.values(analytics.projectViews).reduce((sum, v) => sum + v, 0);
  const contactRate =
    analytics.visits > 0
      ? `${((state.messages.length / analytics.visits) * 100).toFixed(2)} %`
      : "0,00 %";

  const projectChartData = state.projects
    .map((p) => ({
      name: p.title.length > 14 ? `${p.title.slice(0, 14)}…` : p.title,
      vues: analytics.projectViews[p.id] || 0,
    }))
    .sort((a, b) => b.vues - a.vues)
    .slice(0, 6);

  const sourceEntries = Object.entries(analytics.trafficSources).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Statistiques</h1>
          <p className="text-sm text-muted-foreground">
            Suivi léger intégré des performances du portfolio + option Google Analytics 4.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setConfirmReset(true)}>
          <RefreshCcw className="mr-1.5 h-4 w-4" />
          Réinitialiser les compteurs
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">Visites</p>
          <p className="mt-2 text-3xl font-bold">{analytics.visits.toLocaleString("fr-FR")}</p>
          <p className="mt-1 text-xs text-muted-foreground">Sessions enregistrées</p>
        </div>
        <div className="rounded-2xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">Projets consultés</p>
          <p className="mt-2 text-3xl font-bold">{totalProjectViews.toLocaleString("fr-FR")}</p>
          <p className="mt-1 text-xs text-muted-foreground">Ouvertures détaillées</p>
        </div>
        <div className="rounded-2xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">Messages reçus</p>
          <p className="mt-2 text-3xl font-bold">{state.messages.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">Via le formulaire</p>
        </div>
        <div className="rounded-2xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">Taux de contact</p>
          <p className="mt-2 text-3xl font-bold">{contactRate}</p>
          <p className="mt-1 text-xs text-muted-foreground">Messages / visites</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">Clics sur GitHub</p>
          <p className="mt-1 text-2xl font-bold">{analytics.githubClicks}</p>
        </div>
        <div className="rounded-2xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">Clics bouton de contact</p>
          <p className="mt-1 text-2xl font-bold">{analytics.contactClicks}</p>
        </div>
        <div className="rounded-2xl border bg-card p-5">
          <p className="text-sm text-muted-foreground">Téléchargements du CV</p>
          <p className="mt-1 text-2xl font-bold">{analytics.cvDownloads}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-6">
          <div className="mb-4 flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Projets les plus consultés</h2>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectChartData}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="vues" fill={state.settings.primaryColor} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border bg-card p-6">
          <h2 className="font-semibold">Sources de trafic</h2>
          {sourceEntries.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Aucune visite enregistrée pour le moment.
            </p>
          ) : (
            <div className="space-y-3">
              {sourceEntries.map(([source, count]) => {
                const pct = analytics.visits > 0 ? Math.round((count / analytics.visits) * 100) : 0;
                return (
                  <div key={source} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{source}</span>
                      <span className="text-muted-foreground">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-gradient"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="rounded-xl border bg-muted/30 p-4 text-xs text-muted-foreground">
            Google Analytics 4 :{" "}
            {state.settings.ga4MeasurementId
              ? `Connecté (${state.settings.ga4MeasurementId})`
              : "Non configuré (renseignez votre ID G-XXXXXXX dans Paramètres du site)."}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title="Réinitialiser les statistiques ?"
        description="Tous les compteurs de visites, clics et vues de projets seront remis à zéro."
        confirmLabel="Réinitialiser"
        onConfirm={() => {
          onUpdate((prev) => ({
            ...prev,
            analytics: {
              visits: 0,
              projectViews: {},
              githubClicks: 0,
              contactClicks: 0,
              cvDownloads: 0,
              trafficSources: {},
            },
          }));
          setConfirmReset(false);
        }}
      />
    </div>
  );
}

export function SettingsAdminSection({ state, onUpdate }: AdminSectionProps) {
  const settings = state.settings;
  const setSettings = (patch: Partial<PortfolioState["settings"]>) =>
    onUpdate((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Paramètres du site</h1>
        <p className="text-sm text-muted-foreground">
          Configuration générale, personnalisation visuelle, réception des contacts et domaine.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border bg-card p-6">
          <h2 className="font-semibold">Paramètres généraux</h2>
          <div className="space-y-1.5">
            <Label htmlFor="set-name">Nom du site</Label>
            <Input
              id="set-name"
              value={settings.siteName}
              onChange={(e) => setSettings({ siteName: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-desc">Description globale</Label>
            <Textarea
              id="set-desc"
              rows={2}
              value={settings.siteDescription}
              onChange={(e) => setSettings({ siteDescription: e.target.value })}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="set-lang">Langue</Label>
              <select
                id="set-lang"
                className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                value={settings.language}
                onChange={(e) => setSettings({ language: e.target.value as "fr" | "en" })}
              >
                <option value="fr">Français</option>
                <option value="en">English</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-footer">Texte pied de page</Label>
              <Input
                id="set-footer"
                value={settings.footerText}
                onChange={(e) => setSettings({ footerText: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border bg-card p-6">
          <h2 className="font-semibold">Personnalisation visuelle</h2>
          <div className="space-y-1.5">
            <Label htmlFor="set-theme">Thème par défaut</Label>
            <select
              id="set-theme"
              className="h-10 w-full rounded-md border bg-background px-3 text-sm"
              value={settings.theme}
              onChange={(e) =>
                setSettings({ theme: e.target.value as "light" | "dark" | "system" })
              }
            >
              <option value="system">Système</option>
              <option value="light">Clair</option>
              <option value="dark">Sombre</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="set-color1">Couleur principale</Label>
              <div className="flex gap-2">
                <Input
                  id="set-color1"
                  type="color"
                  className="h-10 w-14 p-1"
                  value={settings.primaryColor}
                  onChange={(e) => setSettings({ primaryColor: e.target.value })}
                />
                <Input
                  value={settings.primaryColor}
                  onChange={(e) => setSettings({ primaryColor: e.target.value })}
                  aria-label="Code hex couleur principale"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-color2">Couleur secondaire</Label>
              <div className="flex gap-2">
                <Input
                  id="set-color2"
                  type="color"
                  className="h-10 w-14 p-1"
                  value={settings.secondaryColor}
                  onChange={(e) => setSettings({ secondaryColor: e.target.value })}
                />
                <Input
                  value={settings.secondaryColor}
                  onChange={(e) => setSettings({ secondaryColor: e.target.value })}
                  aria-label="Code hex couleur secondaire"
                />
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between pt-2">
            <Label htmlFor="set-badges">Afficher les badges flottants (Hero)</Label>
            <Switch
              id="set-badges"
              checked={settings.showFloatingBadges}
              onCheckedChange={(showFloatingBadges) => setSettings({ showFloatingBadges })}
            />
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border bg-card p-6">
          <h2 className="font-semibold">Configuration des contacts</h2>
          <div className="space-y-1.5">
            <Label htmlFor="set-email">Adresse email de réception</Label>
            <Input
              id="set-email"
              type="email"
              value={settings.recipientEmail}
              onChange={(e) => setSettings({ recipientEmail: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-contact-title">Titre section contact</Label>
            <Input
              id="set-contact-title"
              value={settings.contactHeadline}
              onChange={(e) => setSettings({ contactHeadline: e.target.value })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="set-contact-on">Activer le formulaire de contact</Label>
            <Switch
              id="set-contact-on"
              checked={settings.contactEnabled}
              onCheckedChange={(contactEnabled) => setSettings({ contactEnabled })}
            />
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border bg-card p-6">
          <h2 className="font-semibold">Domaine & Analytique GA4</h2>
          <div className="space-y-1.5">
            <Label htmlFor="set-domain">Domaine personnalisé</Label>
            <Input
              id="set-domain"
              value={settings.customDomain}
              onChange={(e) => setSettings({ customDomain: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-url">URL complète du site</Label>
            <Input
              id="set-url"
              value={settings.siteUrl}
              onChange={(e) => setSettings({ siteUrl: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-ga4">ID de mesure Google Analytics 4 (optionnel)</Label>
            <Input
              id="set-ga4"
              value={settings.ga4MeasurementId}
              onChange={(e) => setSettings({ ga4MeasurementId: e.target.value })}
              placeholder="G-XXXXXXXXXX"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function SecurityAdminSection({
  onResetState,
}: {
  onResetState: (next: PortfolioState) => void;
}) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handlePasswordChange = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatusMessage(null);
    if (newPassword.length < 8) {
      setStatusMessage({ ok: false, text: "Utilisez au moins 8 caractères." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setStatusMessage({ ok: false, text: "Les nouvelles clés ne correspondent pas." });
      return;
    }
    setSubmitting(true);
    const res = await changeAdminPassword(currentPassword, newPassword, confirmPassword);
    setSubmitting(false);
    if (!res.ok) {
      setStatusMessage({ ok: false, text: res.error || "Erreur de mise à jour." });
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setStatusMessage({
      ok: true,
      text: "Clé de connexion modifiée et sécurisée côté serveur.",
    });
  };

  const handleResetAll = async () => {
    const res = await resetPortfolioOnServer();
    setConfirmReset(false);
    if (res.ok && res.state) {
      onResetState(res.state);
      setStatusMessage({ ok: true, text: "Données du portfolio réinitialisées." });
    } else {
      setStatusMessage({ ok: false, text: res.error || "Échec de la réinitialisation." });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Sécurité</h1>
        <p className="text-sm text-muted-foreground">
          Authentification par session serveur HttpOnly, hachage scrypt et protection anti-brute-force.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handlePasswordChange} className="space-y-4 rounded-2xl border bg-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Modifier la clé de connexion</h2>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              aria-pressed={showPasswords}
              onClick={() => setShowPasswords((v) => !v)}
            >
              {showPasswords ? (
                <>
                  <EyeOff className="mr-1.5 h-4 w-4" /> Masquer
                </>
              ) : (
                <>
                  <Eye className="mr-1.5 h-4 w-4" /> Afficher
                </>
              )}
            </Button>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sec-current">Clé actuelle</Label>
            <Input
              id="sec-current"
              type={showPasswords ? "text" : "password"}
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sec-new">Nouvelle clé (8 caractères minimum)</Label>
            <Input
              id="sec-new"
              type={showPasswords ? "text" : "password"}
              autoComplete="new-password"
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sec-confirm">Confirmer la nouvelle clé</Label>
            <Input
              id="sec-confirm"
              type={showPasswords ? "text" : "password"}
              autoComplete="new-password"
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          {statusMessage && (
            <p
              role="status"
              className={`text-sm ${statusMessage.ok ? "text-emerald-600 dark:text-emerald-400" : "text-destructive"}`}
            >
              {statusMessage.text}
            </p>
          )}
          <Button type="submit" disabled={submitting}>
            {submitting ? "Enregistrement..." : "Mettre à jour la clé"}
          </Button>
        </form>

        <div className="space-y-4 rounded-2xl border bg-card p-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Protections actives</h2>
          </div>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• Session signée HMAC-SHA256 dans un cookie HttpOnly SameSite=Lax.</li>
            <li>• Clé d'accès hachée côté serveur (scrypt avec sel aléatoire).</li>
            <li>• Validation Zod stricte côté serveur sur toutes les routes d'écriture.</li>
            <li>• Protection anti-brute-force (blocage temporaire après 5 tentatives).</li>
            <li>• Confirmation obligatoire avant toute suppression définitive.</li>
          </ul>
          <div className="border-t pt-4">
            <Button variant="destructive" onClick={() => setConfirmReset(true)}>
              Réinitialiser toutes les données du portfolio
            </Button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title="Réinitialiser toutes les données ?"
        description="Toutes vos modifications (projets, compétences, profil, services, paramètres) seront restaurées aux valeurs par défaut. Votre clé de connexion actuelle sera conservée."
        confirmLabel="Oui, réinitialiser"
        onConfirm={handleResetAll}
      />
    </div>
  );
}
