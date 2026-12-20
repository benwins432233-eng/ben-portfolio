import {
  defaultState,
  portfolioStateSchema,
  type AnalyticsData,
  type Article,
  type Certification,
  type ContactMessage,
  type Experience,
  type ExperienceType,
  type MediaItem,
  type MessageStatus,
  type PortfolioState,
  type Profile,
  type Project,
  type ProjectStatus,
  type SectionsConfig,
  type SeoConfig,
  type Service,
  type SettingsConfig,
  type Skill,
  type SkillCategory,
  type SkillLevel,
  type Testimonial,
  slugify,
} from "./portfolioSchema";

export type {
  AnalyticsData,
  Article,
  Certification,
  ContactMessage,
  Experience,
  ExperienceType,
  MediaItem,
  MessageStatus,
  PortfolioState,
  Profile,
  Project,
  ProjectStatus,
  SectionsConfig,
  SeoConfig,
  Service,
  SettingsConfig,
  Skill,
  SkillCategory,
  SkillLevel,
  Testimonial,
};
export { defaultState, slugify };

const STORE_KEY = "ben-wins-portfolio-cache-v2";

function mergeClientState(raw: unknown): PortfolioState {
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const merged = {
    ...defaultState,
    ...obj,
    profile: { ...defaultState.profile, ...((obj.profile as Record<string, unknown>) || {}) },
    sections: { ...defaultState.sections, ...((obj.sections as Record<string, unknown>) || {}) },
    seo: { ...defaultState.seo, ...((obj.seo as Record<string, unknown>) || {}) },
    settings: { ...defaultState.settings, ...((obj.settings as Record<string, unknown>) || {}) },
    analytics: { ...defaultState.analytics, ...((obj.analytics as Record<string, unknown>) || {}) },
  };
  const parsed = portfolioStateSchema.safeParse(merged);
  return parsed.success ? parsed.data : defaultState;
}

export function getPortfolioState(): PortfolioState {
  if (typeof window === "undefined") return defaultState;
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (!saved) return defaultState;
    return mergeClientState(JSON.parse(saved));
  } catch {
    return defaultState;
  }
}

export function savePortfolioStateLocal(state: PortfolioState): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event("portfolio-updated"));
}

export async function fetchPortfolioFromServer(): Promise<{
  authenticated: boolean;
  state: PortfolioState;
}> {
  try {
    const res = await fetch("/api/portfolio", {
      method: "GET",
      credentials: "include",
    });
    if (!res.ok) {
      return { authenticated: false, state: getPortfolioState() };
    }
    const json = (await res.json()) as { authenticated?: boolean; state?: unknown };
    const nextState = mergeClientState(json.state);
    savePortfolioStateLocal(nextState);
    return {
      authenticated: Boolean(json.authenticated),
      state: nextState,
    };
  } catch {
    return { authenticated: false, state: getPortfolioState() };
  }
}

export async function savePortfolioToServer(
  state: PortfolioState
): Promise<{ ok: boolean; error?: string; unauthorized?: boolean; state?: PortfolioState }> {
  try {
    const res = await fetch("/api/portfolio", {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state),
    });
    const json = (await res.json().catch(() => ({}))) as {
      error?: string;
      issues?: { path: string; message: string }[];
      state?: unknown;
    };
    if (res.status === 401) {
      return { ok: false, unauthorized: true, error: json.error || "Session expirée." };
    }
    if (!res.ok) {
      const detail = json.issues?.[0]?.message;
      return { ok: false, error: detail || json.error || "Erreur lors de l'enregistrement." };
    }
    const nextState = mergeClientState(json.state || state);
    savePortfolioStateLocal(nextState);
    return { ok: true, state: nextState };
  } catch {
    return { ok: false, error: "Impossible de contacter le serveur." };
  }
}

export async function resetPortfolioOnServer(): Promise<{
  ok: boolean;
  state?: PortfolioState;
  error?: string;
}> {
  try {
    const res = await fetch("/api/portfolio", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset" }),
    });
    const json = (await res.json().catch(() => ({}))) as { state?: unknown; error?: string };
    if (!res.ok) return { ok: false, error: json.error || "Erreur de réinitialisation." };
    const nextState = mergeClientState(json.state);
    savePortfolioStateLocal(nextState);
    return { ok: true, state: nextState };
  } catch {
    return { ok: false, error: "Impossible de contacter le serveur." };
  }
}

export async function checkAdminAuth(): Promise<boolean> {
  try {
    const res = await fetch("/api/auth", { method: "GET", credentials: "include" });
    if (!res.ok) return false;
    const json = (await res.json()) as { authenticated?: boolean };
    return Boolean(json.authenticated);
  } catch {
    return false;
  }
}

export async function loginAdmin(password: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch("/api/auth", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const json = (await res.json().catch(() => ({}))) as { authenticated?: boolean; error?: string };
    if (!res.ok || !json.authenticated) {
      return { ok: false, error: json.error || "Clé de connexion incorrecte." };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Erreur réseau lors de l'authentification." };
  }
}

export async function logoutAdmin(): Promise<void> {
  try {
    await fetch("/api/auth", { method: "DELETE", credentials: "include" });
  } catch {
    // ignore
  }
}

export async function changeAdminPassword(
  currentPassword: string,
  newPassword: string,
  confirmPassword: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch("/api/auth", {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
    });
    const json = (await res.json().catch(() => ({}))) as { success?: boolean; error?: string };
    if (!res.ok || !json.success) {
      return { ok: false, error: json.error || "Impossible de modifier la clé." };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Impossible de contacter le serveur." };
  }
}

export async function updateMessageStatusOnServer(
  id: string,
  status: MessageStatus
): Promise<ContactMessage[] | null> {
  try {
    const res = await fetch("/api/messages", {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { messages?: ContactMessage[] };
    return json.messages || null;
  } catch {
    return null;
  }
}

export async function deleteMessageOnServer(id: string): Promise<ContactMessage[] | null> {
  try {
    const res = await fetch("/api/messages", {
      method: "DELETE",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { messages?: ContactMessage[] };
    return json.messages || null;
  } catch {
    return null;
  }
}

export function detectTrafficSource(): string {
  if (typeof document === "undefined") return "Direct";
  const ref = document.referrer;
  if (!ref) return "Direct";
  try {
    const host = new URL(ref).hostname.toLowerCase();
    if (host.includes("google.")) return "Google";
    if (host.includes("github.com")) return "GitHub";
    if (host.includes("linkedin.com")) return "LinkedIn";
    if (host.includes("facebook.com") || host.includes("fb.com")) return "Facebook";
    if (host.includes(window.location.hostname)) return "Interne";
    return host;
  } catch {
    return "Autre";
  }
}

export function trackPortfolioEvent(payload: {
  type: "visit" | "project_view" | "github_click" | "contact_click" | "cv_download";
  projectId?: string;
  source?: string;
}): void {
  if (typeof window === "undefined") return;

  // Analytics are non-critical: keep their database round-trip away from the
  // initial render and other user-facing network requests.
  const send = () => {
    void fetch("/api/portfolio", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {
      // Analytics must never affect the public experience.
    });
  };

  const idleWindow = window as Window & {
    requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
  };

  if (idleWindow.requestIdleCallback) {
    idleWindow.requestIdleCallback(send, { timeout: 2500 });
  } else {
    window.setTimeout(send, 900);
  }
}

function hexToHslString(hex: string): string | null {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

function setMetaTag(attrName: "name" | "property", attrValue: string, content: string): void {
  if (!content) return;
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setLinkTag(rel: string, href: string): void {
  if (!href) return;
  let el = document.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

export function applyPortfolioThemeAndSeo(
  state: PortfolioState,
  activeProject?: Project | null
): void {
  if (typeof document === "undefined") return;

  const root = document.documentElement;
  root.lang = state.settings.language || "fr";

  const startHsl = hexToHslString(state.settings.primaryColor);
  const endHsl = hexToHslString(state.settings.secondaryColor);
  if (startHsl) root.style.setProperty("--gradient-start", startHsl);
  if (endHsl) root.style.setProperty("--gradient-end", endHsl);

  const title = activeProject
    ? activeProject.seoTitle || `${activeProject.title} — ${state.settings.siteName}`
    : state.seo.title || state.settings.siteName;
  const description = activeProject
    ? activeProject.seoDescription || activeProject.description
    : state.seo.description || state.settings.siteDescription;
  const ogImage = activeProject
    ? activeProject.ogImage || activeProject.image || state.seo.ogImage
    : state.seo.ogImage;

  document.title = title;
  setMetaTag("name", "description", description);
  setMetaTag("name", "keywords", state.seo.keywords);
  setMetaTag("name", "robots", state.seo.allowIndexing ? "index, follow" : "noindex, nofollow");
  setMetaTag("property", "og:title", title);
  setMetaTag("property", "og:description", description);
  setMetaTag("property", "og:image", ogImage);
  setMetaTag("property", "og:type", "website");

  const canonicalBase = (state.seo.canonicalUrl || state.settings.siteUrl || "").replace(/\/+$/, "");
  if (canonicalBase) {
    const canonicalHref = activeProject
      ? `${canonicalBase}/projects/${activeProject.slug || slugify(activeProject.title)}`
      : canonicalBase;
    setLinkTag("canonical", canonicalHref);
  }
  if (state.seo.favicon) {
    setLinkTag("icon", state.seo.favicon);
  }

  const gaId = state.settings.ga4MeasurementId?.trim();
  if (gaId && /^G-[A-Z0-9]+$/i.test(gaId) && !document.getElementById("ga4-script")) {
    const script = document.createElement("script");
    script.id = "ga4-script";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);

    const inline = document.createElement("script");
    inline.id = "ga4-inline";
    inline.textContent = `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`;
    document.head.appendChild(inline);
  }
}
