export type ProjectStatus = "published" | "draft";

export interface Project {
  id: string;
  title: string;
  description: string;
  image: string;
  tags: string[];
  demoUrl: string;
  githubUrl: string;
  status: ProjectStatus;
  featured: boolean;
  order: number;
  slug: string;
  details: string;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  level: "Maîtrisé" | "Intermédiaire" | "En apprentissage";
  icon: string;
  order: number;
}

export interface Experience {
  id: string;
  title: string;
  organization: string;
  period: string;
  description: string;
  type: "Expérience" | "Formation";
}

export interface Service {
  id: string;
  title: string;
  description: string;
  visible: boolean;
  main: boolean;
  order: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  message: string;
  status: "non lu" | "lu" | "traité" | "archivé";
  createdAt: string;
}

export interface MediaItem {
  id: string;
  name: string;
  url: string;
  type: string;
  createdAt: string;
}

export interface PortfolioState {
  profile: {
    name: string;
    title: string;
    bio: string;
    avatar: string;
    cvUrl: string;
    available: boolean;
    github: string;
    linkedin: string;
    facebook: string;
    whatsapp: string;
  };
  projects: Project[];
  skills: Skill[];
  experiences: Experience[];
  services: Service[];
  messages: ContactMessage[];
  media: MediaItem[];
  seo: {
    title: string;
    description: string;
    ogImage: string;
    canonicalUrl: string;
  };
  settings: {
    siteName: string;
    language: string;
    theme: "light" | "dark" | "system";
    primaryColor: string;
    recipientEmail: string;
  };
  password: string;
}

const STORE_KEY = "ben-wins-portfolio-admin";

const defaultProjects: Project[] = [
  { id: "vannys", title: "E-Shop Premium", description: "Plateforme e-commerce moderne avec panier dynamique, commandes flexibles et rapides, et tableau de bord administrateur.", image: "/images/vannys.png", tags: ["Next.js", "Mobile Money", "React", "MySql"], demoUrl: "https://vannystouch.vercel.app", githubUrl: "https://github.com/benwins432233-eng/vannys-frontend", status: "published", featured: true, order: 1, slug: "e-shop-premium", details: "Application e-commerce complète comprenant le catalogue, le panier, les commandes, les paiements Mobile Money et un espace administrateur." },
  { id: "esam", title: "ESAM", description: "Site institutionnel de l'École des Arts et de la Mode avec prise de contact et présentation des réalisations.", image: "/images/esam.png", tags: ["React", "Node.js", "Resend", "TailwindCSS"], demoUrl: "https://esam.one", githubUrl: "https://github.com/benwins432233-eng/esam-v1", status: "published", featured: true, order: 2, slug: "esam", details: "Refonte du site institutionnel, espace de présentation des formations et formulaire de contact relié à l'administration." },
  { id: "jecosda", title: "Jecosda", description: "Site professionnel de nettoyage avec réservation client simple et rapide.", image: "/images/jecosda.png", tags: ["TypeScript", "MySql", "Resend", "TailwindCSS"], demoUrl: "https://jecosda.vercel.app", githubUrl: "https://github.com/benwins432233-eng/Jecosda-1.0.1", status: "published", featured: false, order: 3, slug: "jecosda", details: "Présentation des prestations de nettoyage, réservation en ligne, gestion des demandes et suivi administratif." },
  { id: "dynamikbox", title: "Dynamikbox", description: "Bibliothèque numérique avec lecteur intégré, paiements sécurisés et tableaux de bord.", image: "/images/dynamikbox.png", tags: ["React", "MySql", "FastAPI", "TailwindCSS", "Next.js"], demoUrl: "https://dynamikbox.space", githubUrl: "https://github.com/benwins432233-eng/Dynamikbox", status: "published", featured: false, order: 4, slug: "dynamikbox", details: "Plateforme numérique permettant la consultation, l'achat et l'administration de contenus." },
  { id: "truth", title: "Truth Of News", description: "Architecture moderne pour un site d'actualité migré de Firebase vers Node.js et une base relationnelle.", image: "/images/truth.png", tags: ["TypeScript", "MySql", "Node.js", "TailwindCSS", "Next.js"], demoUrl: "https://truthofnews.vercel.app", githubUrl: "#", status: "published", featured: false, order: 5, slug: "truth-of-news", details: "Migration complète de l'infrastructure, sécurisation du backend et optimisation de l'affichage des actualités." },
  { id: "afrinova", title: "AfriNova", description: "Site vitrine destiné à mettre en avant une entreprise technologique spécialisée dans la digitalisation.", image: "/images/afrinova.png", tags: ["Resend", "TypeScript", "Node.js", "TailwindCSS", "Next.js"], demoUrl: "https://afrinova-tech.vercel.app", githubUrl: "#", status: "published", featured: false, order: 6, slug: "afrinova", details: "Site vitrine responsive présentant les services, les offres et les possibilités de collaboration." },
];

const defaultState: PortfolioState = {
  profile: {
    name: "Ben WINS",
    title: "Développeur Web Full-Stack",
    bio: "Développeur web full-stack passionné, spécialisé dans la conception et le développement d’applications web modernes, performantes et orientées utilisateur.",
    avatar: "/images/profile.png",
    cvUrl: "",
    available: true,
    github: "https://github.com/benwins432233-eng",
    linkedin: "https://linkedin.com/in/bénoît-winsavi-8132393a0",
    facebook: "https://www.facebook.com/profile.php?id=61582823141359",
    whatsapp: "https://wa.me/2290163312019",
  },
  projects: defaultProjects,
  skills: [
    { id: "fullstack", name: "React / Next.js / Node.js", category: "Développement Full-Stack", level: "Maîtrisé", icon: "Code2", order: 1 },
    { id: "creative", name: "Tailwind CSS / Framer Motion", category: "Vibe Coding", level: "Maîtrisé", icon: "Zap", order: 2 },
    { id: "data", name: "Python / Pandas / SQL", category: "Data Science", level: "En apprentissage", icon: "Database", order: 3 },
    { id: "project", name: "Agile / Scrum / Notion", category: "Gestion de Projet", level: "Intermédiaire", icon: "Users", order: 4 },
  ],
  experiences: [
    { id: "exp-1", title: "Développeur Web Full-Stack", organization: "Freelance", period: "Depuis 2023", description: "Conception et développement d'applications web sur mesure.", type: "Expérience" },
  ],
  services: [
    { id: "service-1", title: "Développement de sites web", description: "Création de sites modernes, responsive et performants.", visible: true, main: true, order: 1 },
    { id: "service-2", title: "Applications web sur mesure", description: "Conception de plateformes adaptées à vos besoins métier.", visible: true, main: false, order: 2 },
    { id: "service-3", title: "Intégration d’API", description: "Connexion de services, paiements et automatisations.", visible: true, main: false, order: 3 },
    { id: "service-4", title: "Maintenance de sites", description: "Amélioration, correction et évolution de vos applications.", visible: true, main: false, order: 4 },
  ],
  messages: [],
  media: [
    { id: "media-profile", name: "Photo de profil", url: "/images/profile.png", type: "image/png", createdAt: "2026-01-01" },
  ],
  seo: {
    title: "Ben WINS — Développeur Web Full-Stack",
    description: "Portfolio de Ben WINS, développeur web full-stack.",
    ogImage: "/images/profile.png",
    canonicalUrl: "https://ben-wins.vercel.app",
  },
  settings: {
    siteName: "Ben WINS",
    language: "fr",
    theme: "system",
    primaryColor: "#635bff",
    recipientEmail: "benoitwinsavi@gmail.com",
  },
  password: "@benwins432",
};

export function getPortfolioState(): PortfolioState {
  if (typeof window === "undefined") return defaultState;
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (!saved) return defaultState;
    return { ...defaultState, ...JSON.parse(saved) };
  } catch {
    return defaultState;
  }
}

export function savePortfolioState(state: PortfolioState) {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
  window.dispatchEvent(new Event("portfolio-updated"));
}

export function resetPortfolioState() {
  localStorage.removeItem(STORE_KEY);
  window.dispatchEvent(new Event("portfolio-updated"));
}
