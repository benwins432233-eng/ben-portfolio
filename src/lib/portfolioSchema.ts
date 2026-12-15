import { z } from "zod";

export const projectStatusSchema = z.enum(["published", "draft", "in_progress"]);
export type ProjectStatus = z.infer<typeof projectStatusSchema>;

export const projectSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1, "Le titre du projet est requis").max(160),
  slug: z.string().trim().max(160).default(""),
  description: z.string().trim().min(1, "La description courte est requise").max(600),
  details: z.string().max(12000).default(""),
  image: z.string().max(2_000_000).default(""),
  gallery: z.array(z.string().max(2_000_000)).default([]),
  tags: z.array(z.string().trim().min(1).max(60)).default([]),
  demoUrl: z.string().max(500).default(""),
  githubUrl: z.string().max(500).default(""),
  status: projectStatusSchema.default("draft"),
  featured: z.boolean().default(false),
  order: z.number().int().min(1).default(1),
  progress: z.number().int().min(0).max(100).default(100),
  client: z.string().max(120).default(""),
  year: z.string().max(20).default(""),
  role: z.string().max(120).default(""),
  category: z.string().max(80).default("Application Web"),
  seoTitle: z.string().max(160).default(""),
  seoDescription: z.string().max(320).default(""),
  ogImage: z.string().max(2_000_000).default(""),
});
export type Project = z.infer<typeof projectSchema>;

export const skillCategorySchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1, "Le nom de catégorie est requis").max(80),
  description: z.string().max(300).default(""),
  icon: z.string().max(60).default("Code2"),
  order: z.number().int().min(1).default(1),
});
export type SkillCategory = z.infer<typeof skillCategorySchema>;

export const skillLevelSchema = z.enum(["Maîtrisé", "Intermédiaire", "En apprentissage"]);
export type SkillLevel = z.infer<typeof skillLevelSchema>;

export const skillSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1, "Le nom de la compétence est requis").max(120),
  category: z.string().trim().min(1, "La catégorie est requise").max(80),
  level: skillLevelSchema.default("Maîtrisé"),
  icon: z.string().max(60).default("Code2"),
  logoUrl: z.string().max(2_000_000).default(""),
  description: z.string().max(500).default(""),
  tags: z.array(z.string().trim().min(1).max(60)).default([]),
  order: z.number().int().min(1).default(1),
});
export type Skill = z.infer<typeof skillSchema>;

export const experienceTypeSchema = z.enum(["Expérience", "Formation"]);
export type ExperienceType = z.infer<typeof experienceTypeSchema>;

export const experienceSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1, "Le titre est requis").max(160),
  organization: z.string().trim().min(1, "L'organisation est requise").max(160),
  location: z.string().max(120).default(""),
  period: z.string().max(80).default(""),
  current: z.boolean().default(false),
  description: z.string().max(2000).default(""),
  highlights: z.array(z.string().trim().min(1).max(200)).default([]),
  type: experienceTypeSchema.default("Expérience"),
  order: z.number().int().min(1).default(1),
});
export type Experience = z.infer<typeof experienceSchema>;

export const serviceSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1, "Le titre du service est requis").max(160),
  description: z.string().max(1000).default(""),
  features: z.array(z.string().trim().min(1).max(160)).default([]),
  icon: z.string().max(60).default("Code2"),
  visible: z.boolean().default(true),
  main: z.boolean().default(false),
  order: z.number().int().min(1).default(1),
});
export type Service = z.infer<typeof serviceSchema>;

export const articleSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1, "Le titre de l'article est requis").max(180),
  slug: z.string().trim().max(180).default(""),
  excerpt: z.string().max(500).default(""),
  content: z.string().max(30000).default(""),
  coverImage: z.string().max(2_000_000).default(""),
  tags: z.array(z.string().trim().min(1).max(60)).default([]),
  publishedAt: z.string().max(40).default(""),
  readTime: z.string().max(40).default("5 min"),
  status: z.enum(["published", "draft"]).default("draft"),
  order: z.number().int().min(1).default(1),
});
export type Article = z.infer<typeof articleSchema>;

export const testimonialSchema = z.object({
  id: z.string().min(1),
  author: z.string().trim().min(1, "Le nom est requis").max(120),
  role: z.string().max(120).default(""),
  company: z.string().max(120).default(""),
  avatar: z.string().max(2_000_000).default(""),
  quote: z.string().trim().min(1, "Le témoignage est requis").max(1500),
  projectTitle: z.string().max(120).default(""),
  visible: z.boolean().default(true),
  order: z.number().int().min(1).default(1),
});
export type Testimonial = z.infer<typeof testimonialSchema>;

export const certificationSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1, "Le titre est requis").max(160),
  issuer: z.string().trim().min(1, "L'organisme est requis").max(160),
  date: z.string().max(60).default(""),
  credentialUrl: z.string().max(500).default(""),
  image: z.string().max(2_000_000).default(""),
  visible: z.boolean().default(true),
  order: z.number().int().min(1).default(1),
});
export type Certification = z.infer<typeof certificationSchema>;

export const messageStatusSchema = z.enum(["non lu", "lu", "traité", "archivé"]);
export type MessageStatus = z.infer<typeof messageStatusSchema>;

export const contactMessageSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(180),
  whatsapp: z.string().trim().max(40),
  message: z.string().trim().min(1).max(5000),
  status: messageStatusSchema.default("non lu"),
  createdAt: z.string(),
});
export type ContactMessage = z.infer<typeof contactMessageSchema>;

export const mediaItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(160),
  url: z.string().min(1).max(2_500_000),
  type: z.enum(["image", "document"]).default("image"),
  mimeType: z.string().max(120).default("image/png"),
  sizeLabel: z.string().max(40).default(""),
  createdAt: z.string(),
});
export type MediaItem = z.infer<typeof mediaItemSchema>;

export const extraLinkSchema = z.object({
  id: z.string().min(1),
  label: z.string().trim().min(1).max(60),
  url: z.string().trim().min(1).max(500),
});
export type ExtraLink = z.infer<typeof extraLinkSchema>;

export const profileSchema = z.object({
  firstName: z.string().max(80).default("Ben"),
  lastName: z.string().max(80).default("WINS"),
  name: z.string().trim().min(1).max(120),
  title: z.string().trim().min(1).max(160),
  tagline: z.string().max(400).default(""),
  bio: z.string().max(3000).default(""),
  aboutParagraphs: z.array(z.string().max(2000)).default([]),
  specialties: z.array(z.string().max(100)).default([]),
  avatar: z.string().max(2_000_000).default("/images/profile.png"),
  cvUrl: z.string().max(2_500_000).default(""),
  available: z.boolean().default(true),
  availabilityText: z.string().max(120).default("Disponible pour de nouveaux projets"),
  yearsExperience: z.string().max(30).default("2+"),
  github: z.string().max(500).default(""),
  linkedin: z.string().max(500).default(""),
  facebook: z.string().max(500).default(""),
  whatsapp: z.string().max(500).default(""),
  website: z.string().max(500).default(""),
  email: z.string().max(180).default(""),
  extraLinks: z.array(extraLinkSchema).default([]),
});
export type Profile = z.infer<typeof profileSchema>;

export const sectionsConfigSchema = z.object({
  about: z.boolean().default(true),
  services: z.boolean().default(true),
  skills: z.boolean().default(true),
  projects: z.boolean().default(true),
  journey: z.boolean().default(true),
  certifications: z.boolean().default(true),
  articles: z.boolean().default(true),
  testimonials: z.boolean().default(true),
  contact: z.boolean().default(true),
});
export type SectionsConfig = z.infer<typeof sectionsConfigSchema>;

export const seoConfigSchema = z.object({
  title: z.string().max(160),
  description: z.string().max(320),
  ogImage: z.string().max(2_000_000).default("/images/profile.png"),
  favicon: z.string().max(2_000_000).default(""),
  canonicalUrl: z.string().max(500).default("https://ben-wins.vercel.app"),
  allowIndexing: z.boolean().default(true),
  keywords: z.string().max(300).default(""),
});
export type SeoConfig = z.infer<typeof seoConfigSchema>;

export const settingsConfigSchema = z.object({
  siteName: z.string().trim().min(1).max(120),
  siteUrl: z.string().max(500).default("https://ben-wins.vercel.app"),
  siteDescription: z.string().max(400).default(""),
  language: z.enum(["fr", "en"]).default("fr"),
  theme: z.enum(["light", "dark", "system"]).default("system"),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#635bff"),
  secondaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#9b4dff"),
  recipientEmail: z.string().email().max(180),
  contactEnabled: z.boolean().default(true),
  contactHeadline: z.string().max(160).default("Travaillons ensemble"),
  customDomain: z.string().max(200).default("ben-wins.vercel.app"),
  footerText: z.string().max(200).default("Tous droits réservés."),
  showFloatingBadges: z.boolean().default(true),
  enableAnimations: z.boolean().default(true),
  ga4MeasurementId: z.string().max(40).default(""),
});
export type SettingsConfig = z.infer<typeof settingsConfigSchema>;

export const analyticsSchema = z.object({
  visits: z.number().int().min(0).default(0),
  projectViews: z.record(z.string(), z.number().int().min(0)).default({}),
  githubClicks: z.number().int().min(0).default(0),
  contactClicks: z.number().int().min(0).default(0),
  cvDownloads: z.number().int().min(0).default(0),
  trafficSources: z.record(z.string(), z.number().int().min(0)).default({}),
});
export type AnalyticsData = z.infer<typeof analyticsSchema>;

export const portfolioStateSchema = z.object({
  profile: profileSchema,
  projects: z.array(projectSchema),
  skillCategories: z.array(skillCategorySchema),
  skills: z.array(skillSchema),
  experiences: z.array(experienceSchema),
  services: z.array(serviceSchema),
  articles: z.array(articleSchema),
  testimonials: z.array(testimonialSchema),
  certifications: z.array(certificationSchema),
  sections: sectionsConfigSchema,
  messages: z.array(contactMessageSchema),
  media: z.array(mediaItemSchema),
  seo: seoConfigSchema,
  settings: settingsConfigSchema,
  analytics: analyticsSchema,
});

export type PortfolioState = z.infer<typeof portfolioStateSchema>;

export const contactPayloadSchema = z.object({
  name: z.string().trim().min(2, "Veuillez saisir votre nom complet").max(120),
  whatsapp: z.string().trim().min(6, "Veuillez saisir un numéro WhatsApp valide").max(40),
  email: z.string().trim().email("Adresse email invalide").max(180),
  message: z.string().trim().min(5, "Votre message est trop court").max(5000),
  website: z.string().max(0).optional(), // honeypot
});

export const analyticsEventSchema = z.object({
  type: z.enum(["visit", "project_view", "github_click", "contact_click", "cv_download"]),
  projectId: z.string().max(120).optional(),
  source: z.string().max(120).optional(),
});

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export const defaultProjects: Project[] = [
  {
    id: "vannys",
    title: "E-Shop Premium",
    slug: "e-shop-premium",
    description:
      "Plateforme e-commerce moderne avec panier dynamique, commandes flexibles et rapides, et tableau de bord administrateur.",
    details:
      "Application e-commerce complète comprenant le catalogue dynamique, la gestion du panier, les commandes rapides, les paiements Mobile Money et un espace administrateur complet pour suivre les ventes et les stocks.",
    image: "/images/vannys.png",
    gallery: ["/images/vannys.png"],
    tags: ["Next.js", "Mobile Money", "React", "MySQL"],
    demoUrl: "https://vannystouch.vercel.app",
    githubUrl: "https://github.com/benwins432233-eng/vannys-frontend",
    status: "published",
    featured: true,
    order: 1,
    progress: 100,
    client: "Vannys Touch",
    year: "2025",
    role: "Développeur Full-Stack",
    category: "E-Commerce",
    seoTitle: "E-Shop Premium — Projet par Ben WINS",
    seoDescription: "Plateforme e-commerce moderne avec paiement Mobile Money et tableau de bord admin.",
    ogImage: "/images/vannys.png",
  },
  {
    id: "esam",
    title: "ESAM",
    slug: "esam",
    description:
      "Site institutionnel de l'École des Arts et de la Mode avec prise de contact avec l'administration et suivi des réalisations.",
    details:
      "Refonte complète du site institutionnel de l'École Supérieure des Arts et de la Mode : présentation des filières, mise en valeur des créations étudiantes et formulaire de contact relié à l'administration via Resend.",
    image: "/images/esam.png",
    gallery: ["/images/esam.png", "/images/esam-logo.png"],
    tags: ["React", "Node.js", "Resend", "TailwindCSS"],
    demoUrl: "https://esam.one",
    githubUrl: "https://github.com/benwins432233-eng/esam-v1",
    status: "published",
    featured: true,
    order: 2,
    progress: 100,
    client: "ESAM",
    year: "2025",
    role: "Lead Développeur Web",
    category: "Site Institutionnel",
    seoTitle: "ESAM — Site Institutionnel par Ben WINS",
    seoDescription: "Site institutionnel de l'École des Arts et de la Mode.",
    ogImage: "/images/esam.png",
  },
  {
    id: "jecosda",
    title: "Jecosda",
    slug: "jecosda",
    description:
      "Site web professionnel de nettoyage avec réservation client simple et rapide, et tableau de bord administrateur moderne.",
    details:
      "Présentation structurée des prestations de nettoyage professionnel, tunnel de réservation en ligne rapide, notifications email automatisées et espace d'administration pour suivre les demandes clients.",
    image: "/images/jecosda.png",
    gallery: ["/images/jecosda.png"],
    tags: ["TypeScript", "MySQL", "Resend", "TailwindCSS"],
    demoUrl: "https://jecosda.vercel.app",
    githubUrl: "https://github.com/benwins432233-eng/Jecosda-1.0.1",
    status: "published",
    featured: false,
    order: 3,
    progress: 100,
    client: "Jecosda Services",
    year: "2025",
    role: "Développeur Full-Stack",
    category: "Réservation & Services",
    seoTitle: "Jecosda — Plateforme de réservation par Ben WINS",
    seoDescription: "Site professionnel de nettoyage avec réservation en ligne et back-office.",
    ogImage: "/images/jecosda.png",
  },
  {
    id: "dynamikbox",
    title: "Dynamikbox",
    slug: "dynamikbox",
    description:
      "Bibliothèque numérique avec lecteur intégré, paiements sécurisés et rapides, tableaux de bord utilisateur et administrateur.",
    details:
      "Plateforme de diffusion numérique intégrant un lecteur sécurisé, la gestion des abonnements et achats, des tableaux de bord différenciés pour lecteurs et administrateurs ainsi qu'une API FastAPI performante.",
    image: "/images/dynamikbox.png",
    gallery: ["/images/dynamikbox.png"],
    tags: ["React", "MySQL", "FastAPI", "TailwindCSS", "Next.js"],
    demoUrl: "https://dynamikbox.space",
    githubUrl: "https://github.com/benwins432233-eng/Dynamikbox",
    status: "published",
    featured: true,
    order: 4,
    progress: 100,
    client: "Dynamikbox",
    year: "2025",
    role: "Architecte & Développeur Full-Stack",
    category: "Plateforme SaaS",
    seoTitle: "Dynamikbox — Bibliothèque numérique par Ben WINS",
    seoDescription: "Bibliothèque numérique avec lecteur intégré et paiements sécurisés.",
    ogImage: "/images/dynamikbox.png",
  },
  {
    id: "truth",
    title: "Truth Of News",
    slug: "truth-of-news",
    description:
      "Architecture moderne pour un site d'actualité migré de Firebase vers Node.js en TypeScript et une base de données relationnelle.",
    details:
      "Refonte architecturale complète d'un média d'actualités : migration des données et de l'authentification depuis Firebase vers un backend Node.js / TypeScript et une base SQL relationnelle, avec optimisation des performances de lecture.",
    image: "/images/truth.png",
    gallery: ["/images/truth.png"],
    tags: ["TypeScript", "MySQL", "Node.js", "TailwindCSS", "Next.js"],
    demoUrl: "https://truthofnews.vercel.app",
    githubUrl: "#",
    status: "published",
    featured: false,
    order: 5,
    progress: 100,
    client: "Truth Of News",
    year: "2025",
    role: "Développeur Backend & Full-Stack",
    category: "Média & Actualités",
    seoTitle: "Truth Of News — Refonte Node.js & SQL par Ben WINS",
    seoDescription: "Refonte architecturale d'un site d'actualité vers Node.js, TypeScript et SQL.",
    ogImage: "/images/truth.png",
  },
  {
    id: "afrinova",
    title: "AfriNova",
    slug: "afrinova",
    description:
      "Site vitrine destiné à mettre en avant une entreprise technologique visant la digitalisation des business locaux.",
    details:
      "Conception d'une identité digitale dynamique présentant les offres de digitalisation, les cas d'usage PME et un parcours de prise de contact optimisé pour la conversion.",
    image: "/images/afrinova.png",
    gallery: ["/images/afrinova.png"],
    tags: ["Resend", "TypeScript", "Node.js", "TailwindCSS", "Next.js"],
    demoUrl: "https://afrinova-tech.vercel.app",
    githubUrl: "#",
    status: "published",
    featured: false,
    order: 6,
    progress: 100,
    client: "AfriNova Tech",
    year: "2025",
    role: "Développeur Full-Stack",
    category: "Site Vitrine",
    seoTitle: "AfriNova — Digitalisation des entreprises par Ben WINS",
    seoDescription: "Site vitrine d'une entreprise technologique dédiée à la digitalisation locale.",
    ogImage: "/images/afrinova.png",
  },
  {
    id: "synergia",
    title: "Synergia",
    slug: "synergia",
    description:
      "Plateforme de mise en contact clients et PME pour visibilité locale et réseau commercial avancé.",
    details:
      "Projet en cours de développement visant à connecter les PME locales avec leurs clients via des fiches vérifiées, des outils de recommandation et un suivi commercial.",
    image: "/images/project-1.jpg",
    gallery: [],
    tags: ["Next.js", "TypeScript", "PostgreSQL", "TailwindCSS"],
    demoUrl: "",
    githubUrl: "",
    status: "in_progress",
    featured: false,
    order: 7,
    progress: 35,
    client: "Produit interne",
    year: "2026",
    role: "Créateur & Lead Dev",
    category: "Plateforme B2B/B2C",
    seoTitle: "Synergia — Projet en cours par Ben WINS",
    seoDescription: "Plateforme de mise en relation clients et PME.",
    ogImage: "",
  },
  {
    id: "notalys",
    title: "Notalys",
    slug: "notalys",
    description:
      "Application de correction automatisée d'épreuves pour deux publics : enseignants et apprenants.",
    details:
      "Application éducative en développement permettant aux enseignants de corriger et analyser rapidement les évaluations tout en offrant un retour détaillé aux apprenants.",
    image: "/images/project-2.jpg",
    gallery: [],
    tags: ["React", "Python", "FastAPI", "IA"],
    demoUrl: "",
    githubUrl: "",
    status: "in_progress",
    featured: false,
    order: 8,
    progress: 60,
    client: "Produit EdTech",
    year: "2026",
    role: "Concepteur & Développeur Full-Stack",
    category: "EdTech",
    seoTitle: "Notalys — Correction automatisée par Ben WINS",
    seoDescription: "Application EdTech pour enseignants et apprenants.",
    ogImage: "",
  },
];

export const defaultSkillCategories: SkillCategory[] = [
  {
    id: "cat-fullstack",
    name: "Développement Full-Stack",
    description: "Conception d'applications web complètes, du frontend au backend, avec les technologies modernes.",
    icon: "Code2",
    order: 1,
  },
  {
    id: "cat-vibe",
    name: "Vibe Coding & UI",
    description: "Approche intuitive et créative du développement alliant rapidité, esthétique et expérience utilisateur.",
    icon: "Zap",
    order: 2,
  },
  {
    id: "cat-data",
    name: "Data Science & Bases de données",
    description: "Analyse de données, modélisation relationnelle et bases du machine learning.",
    icon: "Database",
    order: 3,
  },
  {
    id: "cat-pm",
    name: "Gestion de Projet & Outils",
    description: "Coordination des équipes, organisation agile et outils de collaboration.",
    icon: "Users",
    order: 4,
  },
];

export const defaultSkills: Skill[] = [
  {
    id: "skill-react-next",
    name: "React & Next.js",
    category: "Développement Full-Stack",
    level: "Maîtrisé",
    icon: "Code2",
    logoUrl: "",
    description: "Interfaces réactives, SSR/SSG, architecture par composants et routage moderne.",
    tags: ["React", "Next.js", "TypeScript"],
    order: 1,
  },
  {
    id: "skill-node-api",
    name: "Node.js & FastAPI",
    category: "Développement Full-Stack",
    level: "Maîtrisé",
    icon: "Server",
    logoUrl: "",
    description: "APIs REST sécurisées, authentification, intégrations tierces et emails transactionnels.",
    tags: ["Node.js", "FastAPI", "Resend"],
    order: 2,
  },
  {
    id: "skill-ui-motion",
    name: "Tailwind CSS, Framer Motion & GSAP",
    category: "Vibe Coding & UI",
    level: "Maîtrisé",
    icon: "Zap",
    logoUrl: "",
    description: "Design systems accessibles, animations fluides et interfaces centrées utilisateur.",
    tags: ["Tailwind CSS", "Framer Motion", "GSAP", "shadcn/ui"],
    order: 3,
  },
  {
    id: "skill-sql",
    name: "SQL & Modélisation Relationnelle",
    category: "Data Science & Bases de données",
    level: "Maîtrisé",
    icon: "Database",
    logoUrl: "",
    description: "Schémas relationnels MySQL/PostgreSQL, optimisation de requêtes et intégrité des données.",
    tags: ["MySQL", "PostgreSQL", "SQL"],
    order: 4,
  },
  {
    id: "skill-python-ml",
    name: "Python, Pandas & TensorFlow",
    category: "Data Science & Bases de données",
    level: "En apprentissage",
    icon: "Cpu",
    logoUrl: "",
    description: "Manipulation de jeux de données, visualisation et initiation au machine learning.",
    tags: ["Python", "Pandas", "TensorFlow"],
    order: 5,
  },
  {
    id: "skill-agile",
    name: "Agile, Scrum, Jira & Notion",
    category: "Gestion de Projet & Outils",
    level: "Intermédiaire",
    icon: "Users",
    logoUrl: "",
    description: "Planification de sprints, suivi produit et documentation technique structurée.",
    tags: ["Agile", "Scrum", "Jira", "Notion"],
    order: 6,
  },
];

export const defaultServices: Service[] = [
  {
    id: "service-1",
    title: "Développement de sites web",
    description: "Création de sites vitrines et institutionnels modernes, rapides, responsive et optimisés pour le SEO.",
    features: ["Design sur mesure", "Responsive mobile", "Optimisation SEO"],
    icon: "Globe",
    visible: true,
    main: false,
    order: 1,
  },
  {
    id: "service-2",
    title: "Développement d'applications web",
    description: "Conception d'applications web complètes, interactives et performantes avec React, Next.js et Node.js.",
    features: ["Architecture moderne", "Authentification sécurisée", "Tableaux de bord"],
    icon: "Code2",
    visible: true,
    main: true,
    order: 2,
  },
  {
    id: "service-3",
    title: "Création de plateformes sur mesure",
    description: "Plateformes métier, e-commerce ou SaaS pensées pour répondre précisément à vos processus.",
    features: ["Base de données relationnelle", "Espace administrateur", "Scalabilité"],
    icon: "Layers",
    visible: true,
    main: false,
    order: 3,
  },
  {
    id: "service-4",
    title: "Intégration d'API",
    description: "Connexion de systèmes de paiement (Mobile Money, Stripe), messagerie, emails et automatisations.",
    features: ["Paiements en ligne", "Webhooks & REST", "Emails transactionnels"],
    icon: "Plug",
    visible: true,
    main: false,
    order: 4,
  },
  {
    id: "service-5",
    title: "Maintenance et amélioration de sites existants",
    description: "Audit, migration technique, correction de bugs, refonte d'interface et optimisation des performances.",
    features: ["Migration de stack", "Sécurité & correctifs", "Suivi évolutif"],
    icon: "Wrench",
    visible: true,
    main: false,
    order: 5,
  },
];

export const defaultExperiences: Experience[] = [
  {
    id: "exp-freelance",
    title: "Développeur Web Full-Stack",
    organization: "Freelance & Projets Clients",
    location: "Bénin / Remote",
    period: "2024 - Présent",
    current: true,
    description: "Conception, développement et déploiement d'applications web complètes, plateformes e-commerce, sites institutionnels et back-offices sur mesure.",
    highlights: ["6+ projets déployés en production", "Intégration Mobile Money & Resend", "Architectures React, Next.js, Node.js & FastAPI"],
    type: "Expérience",
    order: 1,
  },
  {
    id: "exp-migration",
    title: "Développeur Backend & Migration",
    organization: "Truth Of News",
    location: "Remote",
    period: "2025",
    current: false,
    description: "Migration d'une architecture Firebase vers Node.js / TypeScript et MySQL avec sécurisation des routes et optimisation des requêtes.",
    highlights: ["Refonte backend complète", "Modélisation SQL relationnelle"],
    type: "Expérience",
    order: 2,
  },
  {
    id: "edu-datascience",
    title: "Formation continue en Data Science & Gestion de Projet",
    organization: "Auto-formation & Certifications",
    location: "En ligne",
    period: "2024 - Présent",
    current: true,
    description: "Approfondissement de Python, Pandas, SQL, bases du machine learning et méthodologies Agile/Scrum.",
    highlights: ["Analyse de données", "Pilotage produit Agile"],
    type: "Formation",
    order: 3,
  },
];

export const defaultMedia: MediaItem[] = [
  { id: "media-profile", name: "Photo de profil Ben WINS", url: "/images/profile.png", type: "image", mimeType: "image/png", sizeLabel: "Locale", createdAt: "2026-01-01T00:00:00.000Z" },
  { id: "media-vannys", name: "Aperçu E-Shop Premium", url: "/images/vannys.png", type: "image", mimeType: "image/png", sizeLabel: "Locale", createdAt: "2026-01-01T00:00:00.000Z" },
  { id: "media-esam", name: "Aperçu ESAM", url: "/images/esam.png", type: "image", mimeType: "image/png", sizeLabel: "Locale", createdAt: "2026-01-01T00:00:00.000Z" },
  { id: "media-jecosda", name: "Aperçu Jecosda", url: "/images/jecosda.png", type: "image", mimeType: "image/png", sizeLabel: "Locale", createdAt: "2026-01-01T00:00:00.000Z" },
  { id: "media-dynamikbox", name: "Aperçu Dynamikbox", url: "/images/dynamikbox.png", type: "image", mimeType: "image/png", sizeLabel: "Locale", createdAt: "2026-01-01T00:00:00.000Z" },
  { id: "media-truth", name: "Aperçu Truth Of News", url: "/images/truth.png", type: "image", mimeType: "image/png", sizeLabel: "Locale", createdAt: "2026-01-01T00:00:00.000Z" },
  { id: "media-afrinova", name: "Aperçu AfriNova", url: "/images/afrinova.png", type: "image", mimeType: "image/png", sizeLabel: "Locale", createdAt: "2026-01-01T00:00:00.000Z" },
];

export const defaultState: PortfolioState = {
  profile: {
    firstName: "Ben",
    lastName: "WINS",
    name: "Ben WINS",
    title: "Développeur Web Full-Stack",
    tagline: "Conception et développement d’applications web modernes, performantes et orientées utilisateur.",
    bio: "Développeur web full-stack passionné, spécialisé dans la conception et le développement d’applications web modernes, performantes et orientées utilisateur.",
    aboutParagraphs: [
      "Je suis Ben WINS, développeur web full-stack, spécialisé dans la conception et le développement d’applications web modernes, performantes et orientées utilisateur. J’interviens sur l’ensemble du cycle de développement, de l’analyse des besoins jusqu’au déploiement.",
      "Mon approche est pragmatique et orientée résultats : chaque décision technique est guidée par l’expérience utilisateur, la scalabilité et la fiabilité. J’utilise les outils d’intelligence artificielle comme leviers de productivité pour accélérer le développement, améliorer la qualité du code et optimiser le rendu final, sans jamais remplacer l’expertise humaine.",
      "En parallèle, je développe mes compétences en science des données et en gestion de projet afin de mieux comprendre les enjeux business. Chaque projet est conçu comme une solution utile, robuste et durable, pensée pour évoluer dans le temps.",
    ],
    specialties: ["Applications Web Full-Stack", "Plateformes SaaS & E-Commerce", "Intégration d'API & Paiements", "UI/UX Moderne & Performance"],
    avatar: "/images/profile.png",
    cvUrl: "",
    available: true,
    availabilityText: "Disponible pour de nouveaux projets",
    yearsExperience: "2+",
    github: "https://github.com/benwins432233-eng",
    linkedin: "https://linkedin.com/in/bénoît-winsavi-8132393a0",
    facebook: "https://www.facebook.com/profile.php?id=61582823141359",
    whatsapp: "https://wa.me/2290163312019",
    website: "https://ben-wins.vercel.app",
    email: "benoitwinsavi@gmail.com",
    extraLinks: [],
  },
  projects: defaultProjects,
  skillCategories: defaultSkillCategories,
  skills: defaultSkills,
  experiences: defaultExperiences,
  services: defaultServices,
  articles: [],
  testimonials: [],
  certifications: [],
  sections: {
    about: true,
    services: true,
    skills: true,
    projects: true,
    journey: true,
    certifications: false,
    articles: false,
    testimonials: false,
    contact: true,
  },
  messages: [],
  media: defaultMedia,
  seo: {
    title: "Ben WINS — Développeur Web Full-Stack",
    description: "Portfolio de Ben WINS, développeur web full-stack spécialisé dans la création d'applications web modernes, performantes et orientées utilisateur.",
    ogImage: "/images/profile.png",
    favicon: "",
    canonicalUrl: "https://ben-wins.vercel.app",
    allowIndexing: true,
    keywords: "Ben WINS, développeur web, full-stack, React, Next.js, Node.js, portfolio",
  },
  settings: {
    siteName: "Ben WINS",
    siteUrl: "https://ben-wins.vercel.app",
    siteDescription: "Portfolio professionnel de Ben WINS — Développeur Web Full-Stack",
    language: "fr",
    theme: "system",
    primaryColor: "#635bff",
    secondaryColor: "#9b4dff",
    recipientEmail: "benoitwinsavi@gmail.com",
    contactEnabled: true,
    contactHeadline: "Travaillons ensemble",
    customDomain: "ben-wins.vercel.app",
    footerText: "Tous droits réservés.",
    showFloatingBadges: true,
    enableAnimations: true,
    ga4MeasurementId: "",
  },
  analytics: {
    visits: 0,
    projectViews: {},
    githubClicks: 0,
    contactClicks: 0,
    cvDownloads: 0,
    trafficSources: {},
  },
};

export function sanitizePublicPortfolio(state: PortfolioState): PortfolioState {
  return {
    ...state,
    messages: [],
    settings: {
      ...state.settings,
      recipientEmail: state.profile.email || "contact@benwins.dev",
    },
  };
}
