import { lazy, Suspense, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  BriefcaseBusiness,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Crown,
  Download,
  ExternalLink,
  Facebook,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Moon,
  Newspaper,
  Quote,
  Send,
  Sparkles,
  Star,
  Sun,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useContactForm } from "@/hooks/useContactForm";
import { getIconComponent } from "@/lib/iconMap";
import {
  applyPortfolioThemeAndSeo,
  detectTrafficSource,
  fetchPortfolioFromServer,
  getPortfolioState,
  slugify,
  trackPortfolioEvent,
  type Article,
  type PortfolioState,
  type Project,
} from "@/lib/portfolioStore";
import "./App.css";

const Admin = lazy(() => import("./Admin"));

function normalizeExternalUrl(url: string): string {
  if (!url) return "#";
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("mailto:") || url.startsWith("/")) {
    return url;
  }
  return `https://${url}`;
}

function Navigation({
  portfolio,
  isDark,
  toggleTheme,
}: {
  portfolio: PortfolioState;
  isDark: boolean;
  toggleTheme: () => void;
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("accueil");
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const updateScrollState = () => {
      const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setIsScrolled(window.scrollY > 50);
      setScrollProgress(
        scrollableHeight > 0
          ? Math.min(100, Math.max(0, (window.scrollY / scrollableHeight) * 100))
          : 0
      );
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);

    const sectionElements = navLinks
      .map((link) => document.getElementById(link.href.slice(1)))
      .filter((section): section is HTMLElement => section !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visibleSections[0]) setActiveSection(visibleSections[0].target.id);
      },
      {
        rootMargin: "-20% 0px -60% 0px",
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
      }
    );

    sectionElements.forEach((section) => observer.observe(section));

    return () => {
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
      observer.disconnect();
    };
  }, [portfolio]);

  const { sections } = portfolio;
  const navLinks = [
    { href: "#accueil", label: "Accueil", show: true },
    { href: "#apropos", label: "À propos", show: sections.about },
    {
      href: "#services",
      label: "Services",
      show: sections.services && portfolio.services.some((s) => s.visible),
    },
    { href: "#competences", label: "Compétences", show: sections.skills },
    { href: "#projets", label: "Projets", show: sections.projects },
    {
      href: "#parcours",
      label: "Parcours",
      show: sections.journey && portfolio.experiences.length > 0,
    },
    {
      href: "#articles",
      label: "Articles",
      show: sections.articles && portfolio.articles.some((a) => a.status === "published"),
    },
    {
      href: "#temoignages",
      label: "Témoignages",
      show: portfolio.testimonials.some((t) => t.visible),
    },
    { href: "#contact", label: "Contact", show: sections.contact },
  ].filter((link) => link.show);

  return (
    <>
      <div
        className="fixed left-0 right-0 top-0 z-[60] h-1 bg-foreground/10"
        role="progressbar"
        aria-label="Progression de lecture"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(scrollProgress)}
      >
        <div
          className="bg-gradient h-full origin-left transition-transform duration-100"
          style={{ transform: `scaleX(${scrollProgress / 100})` }}
        />
      </div>
      <motion.nav
      aria-label="Navigation principale"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? "glass shadow-lg" : "bg-transparent"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between md:h-20">
          <motion.a
            href="#accueil"
            className="text-xl font-bold text-gradient md:text-2xl"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {portfolio.settings.siteName || portfolio.profile.name}
          </motion.a>

          <div className="hidden items-center gap-6 md:flex">
            {navLinks.map((link) => (
              <motion.a
                key={link.href}
                href={link.href}
                aria-current={activeSection === link.href.slice(1) ? "location" : undefined}
                onClick={() => setActiveSection(link.href.slice(1))}
                className={`group relative text-sm font-medium transition-colors hover:text-foreground ${
                  activeSection === link.href.slice(1)
                    ? "text-foreground"
                    : "text-foreground/65"
                }`}
                whileHover={{ y: -2 }}
              >
                {link.label}
                <span
                  className={`bg-gradient absolute -bottom-1 left-0 h-0.5 transition-all duration-300 ${
                    activeSection === link.href.slice(1)
                      ? "w-full"
                      : "w-0 group-hover:w-full"
                  }`}
                />
              </motion.a>
            ))}

            <motion.button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Activer le mode clair" : "Activer le mode sombre"}
              className="glass rounded-full p-2 transition-colors hover:bg-white/20 dark:hover:bg-white/10"
              whileHover={{ scale: 1.1, rotate: 180 }}
              whileTap={{ scale: 0.9 }}
              transition={{ duration: 0.3 }}
            >
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </motion.button>
          </div>

          <div className="flex items-center gap-4 md:hidden">
            <motion.button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Activer le mode clair" : "Activer le mode sombre"}
              className="glass rounded-full p-2"
              whileTap={{ scale: 0.9 }}
            >
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </motion.button>
            <motion.button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={isMobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
              className="glass rounded-full p-2"
              whileTap={{ scale: 0.9 }}
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </motion.button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="glass border-t border-border/50 md:hidden"
          >
            <div className="space-y-2 px-4 py-4">
              {navLinks.map((link, index) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={(event) => {
                    event.preventDefault();
                    const targetId = link.href.slice(1);
                    const target = document.getElementById(targetId);

                    setActiveSection(targetId);
                    setIsMobileMenuOpen(false);
                    window.history.pushState(null, "", link.href);

                    // Let the mobile menu start closing before measuring the target.
                    window.setTimeout(() => {
                      if (!target) return;
                      const top = target.getBoundingClientRect().top + window.scrollY - 80;
                      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
                    }, 80);
                  }}
                  aria-current={activeSection === link.href.slice(1) ? "location" : undefined}
                  className={`relative block rounded-lg px-4 py-3 font-medium transition-colors hover:bg-white/10 dark:hover:bg-white/5 ${
                    activeSection === link.href.slice(1)
                      ? "bg-primary/10 text-foreground"
                      : "text-foreground/75"
                  }`}
                >
                  {link.label}
                  {activeSection === link.href.slice(1) && (
                    <span className="bg-gradient absolute bottom-2 left-0 top-2 w-0.5 rounded-full" />
                  )}
                </motion.a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </motion.nav>
    </>
  );
}

function HeroSection({ portfolio }: { portfolio: PortfolioState }) {
  const { profile, settings, projects } = portfolio;
  const publishedCount = projects.filter((p) => p.status === "published").length;

  const socials = [
    { icon: Github, href: profile.github, label: "GitHub", isGithub: true },
    { icon: Linkedin, href: profile.linkedin, label: "LinkedIn", isGithub: false },
    { icon: Facebook, href: profile.facebook, label: "Facebook", isGithub: false },
  ].filter((s) => Boolean(s.href));

  return (
    <section
      id="accueil"
      className="relative flex min-h-screen items-center justify-center overflow-hidden pt-20"
    >
      <div className="absolute inset-0 overflow-hidden">
        <div className="bg-gradient animate-pulse-glow absolute top-1/4 left-1/4 h-96 w-96 rounded-full opacity-30 blur-[120px]" />
        <div
          className="bg-gradient animate-pulse-glow absolute right-1/4 bottom-1/4 h-80 w-80 rounded-full opacity-20 blur-[100px]"
          style={{ animationDelay: "2s" }}
        />
        <div className="bg-gradient absolute top-1/2 left-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-10 blur-[150px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-center lg:text-left"
          >
            {profile.available && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass mb-6 inline-flex items-center gap-2 rounded-full px-4 py-2"
              >
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">
                  {profile.availabilityText || "Disponible pour de nouveaux projets"}
                </span>
              </motion.div>
            )}

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="mb-4 text-4xl font-bold sm:text-5xl lg:text-6xl xl:text-7xl"
            >
              Bonjour, je suis <span className="text-gradient">{profile.name}</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.6 }}
              className="mb-4 text-xl font-semibold text-foreground/90"
            >
              {profile.title}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="mx-auto mb-8 max-w-xl text-lg text-muted-foreground sm:text-xl lg:mx-0"
            >
              {profile.tagline || profile.bio}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="flex flex-col flex-wrap justify-center gap-4 sm:flex-row lg:justify-start"
            >
              <motion.a
                href="#projets"
                className="bg-gradient glow inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 font-semibold text-white shadow-lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Voir mes projets
                <ArrowRight className="h-5 w-5" />
              </motion.a>
              {portfolio.sections.contact && (
                <motion.a
                  href="#contact"
                  onClick={() => trackPortfolioEvent({ type: "contact_click" })}
                  className="glass inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 font-semibold"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Me contacter
                  <Mail className="h-5 w-5" />
                </motion.a>
              )}
              {profile.cvUrl && (
                <motion.a
                  href={profile.cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  onClick={() => trackPortfolioEvent({ type: "cv_download" })}
                  className="glass inline-flex items-center justify-center gap-2 rounded-full px-6 py-4 font-semibold"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Télécharger mon CV
                  <Download className="h-4 w-4" />
                </motion.a>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="mt-10 flex flex-wrap justify-center gap-4 lg:justify-start"
            >
              {socials.map((social, index) => (
                <motion.a
                  key={social.label}
                  href={normalizeExternalUrl(social.href)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (social.isGithub) trackPortfolioEvent({ type: "github_click" });
                  }}
                  className="glass rounded-full p-3 transition-colors hover:bg-white/20 dark:hover:bg-white/10"
                  whileHover={{ scale: 1.15, y: -3 }}
                  whileTap={{ scale: 0.9 }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 + index * 0.1 }}
                  aria-label={social.label}
                >
                  <social.icon className="h-5 w-5" />
                </motion.a>
              ))}
              {profile.extraLinks.map((link) => (
                <motion.a
                  key={link.id}
                  href={normalizeExternalUrl(link.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-colors hover:bg-white/20 dark:hover:bg-white/10"
                  whileHover={{ scale: 1.05, y: -2 }}
                >
                  {link.label}
                  <ExternalLink className="h-3.5 w-3.5" />
                </motion.a>
              ))}
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.3 }}
            className="relative flex justify-center lg:justify-end"
          >
            <div className="relative">
              <div className="bg-gradient animate-pulse-glow absolute inset-0 rounded-full opacity-40 blur-[60px]" />

              <motion.div
                className="relative h-72 w-72 overflow-hidden rounded-full border-4 border-white/20 shadow-2xl sm:h-80 sm:w-80 lg:h-96 lg:w-96 dark:border-white/10"
                animate={{ y: [0, -15, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              >
                <img
                  src={profile.avatar || "/images/profile.png"}
                  alt={profile.name}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </motion.div>

              {settings.showFloatingBadges && (
                <>
                  <motion.div
                    className="glass absolute -top-4 -right-4 rounded-full px-4 py-2 shadow-lg"
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                  >
                    <span className="text-sm font-semibold text-gradient">Full-Stack</span>
                  </motion.div>
                  <motion.div
                    className="glass absolute -bottom-4 -left-4 rounded-full px-4 py-2 shadow-lg"
                    animate={{ y: [0, 8, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  >
                    <span className="text-sm font-semibold text-gradient">
                      {publishedCount}+ Projets
                    </span>
                  </motion.div>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="flex h-10 w-6 justify-center rounded-full border-2 border-foreground/30 pt-2"
        >
          <motion.div
            animate={{ opacity: [1, 0], y: [0, 12] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="h-1.5 w-1.5 rounded-full bg-foreground/50"
          />
        </motion.div>
      </motion.div>
    </section>
  );
}

function AboutSection({ portfolio }: { portfolio: PortfolioState }) {
  const { profile, projects } = portfolio;
  const publishedCount = projects.filter((p) => p.status === "published").length;

  const stats = [
    { value: `${publishedCount}+`, label: "Projets déployés" },
    { value: profile.yearsExperience || "2+", label: "Années d'expérience" },
    { value: "100%", label: "Engagement" },
    { value: "∞", label: "Créativité" },
  ];

  const paragraphs =
    profile.aboutParagraphs.length > 0 ? profile.aboutParagraphs : [profile.bio].filter(Boolean);

  return (
    <section id="apropos" className="relative py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="mb-16 text-center"
        >
          <Badge variant="secondary" className="mb-4 px-4 py-1.5 text-sm">
            À propos de moi
          </Badge>
          <h2 className="mb-6 text-3xl font-bold sm:text-4xl lg:text-5xl">
            Qui suis-je <span className="text-gradient">?</span>
          </h2>
        </motion.div>

        <div className="grid items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            {paragraphs.map((paragraph, index) => (
              <p key={index} className="text-lg leading-relaxed text-muted-foreground">
                {paragraph}
              </p>
            ))}

            {profile.specialties.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {profile.specialties.map((spec) => (
                  <Badge key={spec} variant="outline" className="px-3 py-1">
                    {spec}
                  </Badge>
                ))}
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="grid grid-cols-2 gap-4"
          >
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 + index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
                className="glass-card rounded-2xl p-6 text-center"
              >
                <div className="mb-2 text-3xl font-bold text-gradient sm:text-4xl">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function ServicesSection({ portfolio }: { portfolio: PortfolioState }) {
  const services = portfolio.services
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  if (services.length === 0) return null;

  return (
    <section id="services" className="relative py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="mb-16 text-center"
        >
          <Badge variant="secondary" className="mb-4 px-4 py-1.5 text-sm">
            Services
          </Badge>
          <h2 className="mb-6 text-3xl font-bold sm:text-4xl lg:text-5xl">
            Comment je peux vous <span className="text-gradient">aider</span>
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Des solutions web sur mesure adaptées à vos objectifs et à la croissance de votre activité.
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => {
            const Icon = getIconComponent(service.icon);
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                whileHover={{ y: -6 }}
                className={`glass-card flex flex-col rounded-2xl p-7 ${
                  service.main ? "ring-2 ring-primary/60 shadow-xl" : ""
                }`}
              >
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div className="bg-gradient rounded-xl p-3 text-white">
                    <Icon className="h-6 w-6" />
                  </div>
                  {service.main && (
                    <Badge className="bg-gradient text-white">
                      <Crown className="mr-1 h-3 w-3" /> Service principal
                    </Badge>
                  )}
                </div>
                <h3 className="mb-3 text-xl font-bold">{service.title}</h3>
                <p className="mb-5 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {service.description}
                </p>
                {service.features.length > 0 && (
                  <ul className="mb-6 space-y-2 text-xs text-muted-foreground">
                    {service.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-primary" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <a
                  href="#contact"
                  onClick={() => trackPortfolioEvent({ type: "contact_click" })}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                  Discuter de ce besoin <ArrowRight className="h-4 w-4" />
                </a>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function SkillsSection({ portfolio }: { portfolio: PortfolioState }) {
  const categories = [...portfolio.skillCategories].sort((a, b) => a.order - b.order);
  const categoryNames = Array.from(
    new Set([
      ...categories.map((c) => c.name),
      ...portfolio.skills.map((s) => s.category),
    ])
  );

  return (
    <section id="competences" className="relative overflow-hidden py-24">
      <div className="absolute inset-0">
        <div className="bg-gradient absolute top-0 right-0 h-[500px] w-[500px] rounded-full opacity-10 blur-[150px]" />
        <div className="bg-gradient absolute bottom-0 left-0 h-[400px] w-[400px] rounded-full opacity-10 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="mb-16 text-center"
        >
          <Badge variant="secondary" className="mb-4 px-4 py-1.5 text-sm">
            Mes Compétences
          </Badge>
          <h2 className="mb-6 text-3xl font-bold sm:text-4xl lg:text-5xl">
            Ce que je <span className="text-gradient">maîtrise</span>
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Compétences organisées par pôles techniques et niveau de pratique réel
          </p>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-2">
          {categoryNames.map((catName, catIndex) => {
            const catMeta = categories.find((c) => c.name === catName);
            const skills = portfolio.skills
              .filter((s) => s.category === catName)
              .sort((a, b) => a.order - b.order);
            if (skills.length === 0) return null;
            const CatIcon = getIconComponent(catMeta?.icon);

            return (
              <motion.div
                key={catName}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: catIndex * 0.1 }}
                className="glass-card rounded-2xl p-7"
              >
                <div className="mb-5 flex items-start gap-4">
                  <div className="bg-gradient shrink-0 rounded-xl p-3 text-white">
                    <CatIcon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{catName}</h3>
                    {catMeta?.description && (
                      <p className="mt-1 text-sm text-muted-foreground">{catMeta.description}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  {skills.map((skill) => {
                    const SkillIcon = getIconComponent(skill.icon);
                    return (
                      <div
                        key={skill.id}
                        className="rounded-xl border border-white/20 bg-white/40 p-4 dark:border-white/10 dark:bg-white/5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            {skill.logoUrl ? (
                              <img
                  loading="lazy"
                  decoding="async"
                                src={skill.logoUrl}
                                alt=""
                                className="h-6 w-6 rounded object-cover"
                              />
                            ) : (
                              <SkillIcon className="h-4 w-4 text-primary" />
                            )}
                            <span className="font-semibold">{skill.name}</span>
                          </div>
                          <Badge variant="secondary" className="text-xs">
                            {skill.level}
                          </Badge>
                        </div>
                        {skill.description && (
                          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                            {skill.description}
                          </p>
                        )}
                        {skill.tags.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {skill.tags.map((tech) => (
                              <span
                                key={tech}
                                className="rounded-full bg-white/70 px-2.5 py-0.5 text-xs font-medium dark:bg-white/10"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ProjectsSection({
  portfolio,
  selectedProject,
  onSelectProject,
}: {
  portfolio: PortfolioState;
  selectedProject: Project | null;
  onSelectProject: (project: Project | null) => void;
}) {
  const publishedProjects = portfolio.projects
    .filter((p) => p.status === "published")
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order);

  const inProgressProjects = portfolio.projects
    .filter((p) => p.status === "in_progress")
    .sort((a, b) => a.order - b.order);

  return (
    <section id="projets" className="relative py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="mb-16 text-center"
        >
          <Badge variant="secondary" className="mb-4 px-4 py-1.5 text-sm">
            Mes Projets
          </Badge>
          <h2 className="mb-6 text-3xl font-bold sm:text-4xl lg:text-5xl">
            Réalisations <span className="text-gradient">concrètes</span>
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Cliquez sur un projet pour consulter ses détails complets, son architecture et ses liens.
          </p>
        </motion.div>

        <div className="mb-16 grid gap-8 md:grid-cols-2">
          {publishedProjects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              className="group"
            >
              <div
                className="glass-card flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl"
                onClick={() => onSelectProject(project)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelectProject(project);
                  }
                }}
              >
                <div className="relative h-56 overflow-hidden">
                  <motion.img
                    loading="lazy"
                    decoding="async"
                    src={project.image || "/images/project-1.jpg"}
                    alt={project.title}
                    className="h-full w-full object-cover"
                    whileHover={{ scale: 1.06 }}
                    transition={{ duration: 0.6 }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
                  {project.featured && (
                    <span className="bg-gradient absolute top-3 left-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-white shadow">
                      <Star className="h-3 w-3 fill-current" /> À la une
                    </span>
                  )}
                  <div className="absolute inset-0 flex items-center justify-center gap-3 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`Ouvrir la démo de ${project.title}`}
                        className="rounded-full bg-white p-3 text-black transition-transform hover:scale-110"
                      >
                        <ExternalLink className="h-5 w-5" />
                      </a>
                    )}
                    {project.githubUrl && project.githubUrl !== "#" && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => {
                          e.stopPropagation();
                          trackPortfolioEvent({ type: "github_click" });
                        }}
                        aria-label={`Code source GitHub de ${project.title}`}
                        className="rounded-full bg-white p-3 text-black transition-transform hover:scale-110"
                      >
                        <Github className="h-5 w-5" />
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h3 className="text-xl font-bold transition-colors group-hover:text-gradient">
                      {project.title}
                    </h3>
                    {project.year && (
                      <span className="text-xs text-muted-foreground">{project.year}</span>
                    )}
                  </div>
                  <p className="mb-4 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {project.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-white/50 px-2 py-1 text-xs dark:bg-white/10"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <span className="text-xs font-medium text-primary">Voir les détails →</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {inProgressProjects.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="glass-card rounded-2xl p-8"
          >
            <div className="mb-6 flex items-center gap-3">
              <Cpu className="h-6 w-6 text-primary" />
              <h3 className="text-2xl font-bold">Projets en cours</h3>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {inProgressProjects.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => onSelectProject(project)}
                  className="cursor-pointer space-y-3 rounded-xl border border-white/10 p-4 transition hover:bg-white/5"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold">{project.title}</h4>
                    <span className="text-sm text-muted-foreground">{project.progress}%</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{project.description}</p>
                  <div className="h-2 overflow-hidden rounded-full bg-white/20 dark:bg-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${project.progress}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, delay: 0.3 }}
                      className="bg-gradient h-full rounded-full"
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      <Dialog
        open={Boolean(selectedProject)}
        onOpenChange={(open) => !open && onSelectProject(null)}
      >
        <DialogContent className="max-h-[88vh] max-w-3xl overflow-y-auto p-0">
          {selectedProject && (
            <>
              {selectedProject.image && (
                <img
                  loading="lazy"
                  decoding="async"
                  src={selectedProject.image}
                  alt={selectedProject.title}
                  className="h-64 w-full object-cover sm:h-72"
                />
              )}
              <div className="space-y-5 p-6 sm:p-8">
                <DialogHeader>
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedProject.category && (
                      <Badge variant="secondary">{selectedProject.category}</Badge>
                    )}
                    {selectedProject.featured && (
                      <Badge className="bg-gradient text-white">Projet à la une</Badge>
                    )}
                  </div>
                  <DialogTitle className="pt-2 text-2xl sm:text-3xl">
                    {selectedProject.title}
                  </DialogTitle>
                  <DialogDescription className="text-base leading-relaxed">
                    {selectedProject.description}
                  </DialogDescription>
                </DialogHeader>

                {(selectedProject.client || selectedProject.role || selectedProject.year) && (
                  <div className="grid gap-3 rounded-xl border bg-muted/30 p-4 text-sm sm:grid-cols-3">
                    {selectedProject.client && (
                      <div>
                        <span className="block text-xs text-muted-foreground">Client</span>
                        <strong>{selectedProject.client}</strong>
                      </div>
                    )}
                    {selectedProject.role && (
                      <div>
                        <span className="block text-xs text-muted-foreground">Rôle</span>
                        <strong>{selectedProject.role}</strong>
                      </div>
                    )}
                    {selectedProject.year && (
                      <div>
                        <span className="block text-xs text-muted-foreground">Année</span>
                        <strong>{selectedProject.year}</strong>
                      </div>
                    )}
                  </div>
                )}

                {selectedProject.details && (
                  <div className="space-y-2">
                    <h4 className="font-semibold">Détails du projet</h4>
                    <p className="whitespace-pre-line leading-relaxed text-muted-foreground">
                      {selectedProject.details}
                    </p>
                  </div>
                )}

                {selectedProject.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {selectedProject.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-secondary px-3 py-1 text-xs font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-3 border-t pt-4">
                  {selectedProject.demoUrl && (
                    <a
                      href={selectedProject.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-gradient inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white"
                    >
                      Voir la démonstration
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  {selectedProject.githubUrl && selectedProject.githubUrl !== "#" && (
                    <a
                      href={selectedProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackPortfolioEvent({ type: "github_click" })}
                      className="inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold"
                    >
                      <Github className="h-4 w-4" />
                      Code source
                    </a>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function JourneySection({ portfolio }: { portfolio: PortfolioState }) {
  const sorted = [...portfolio.experiences].sort((a, b) => a.order - b.order);
  const experiences = sorted.filter((e) => e.type === "Expérience");
  const formations = sorted.filter((e) => e.type === "Formation");
  if (sorted.length === 0) return null;

  const renderColumn = (title: string, icon: React.ReactNode, items: typeof sorted) => (
    <div className="space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="bg-gradient rounded-lg p-2 text-white">{icon}</div>
        <h3 className="text-2xl font-bold">{title}</h3>
      </div>
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.id} className="glass-card rounded-2xl p-6">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
                <Calendar className="h-3.5 w-3.5" />
                {item.period}
              </span>
              {item.current && <Badge>En cours</Badge>}
            </div>
            <h4 className="text-lg font-bold">{item.title}</h4>
            <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
              <span>{item.organization}</span>
              {item.location && (
                <span className="inline-flex items-center gap-1">
                  · <MapPin className="h-3.5 w-3.5" /> {item.location}
                </span>
              )}
            </p>
            {item.description && (
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            )}
            {item.highlights.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {item.highlights.map((h) => (
                  <Badge key={h} variant="secondary" className="text-xs">
                    {h}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <section id="parcours" className="relative py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="mb-16 text-center"
        >
          <Badge variant="secondary" className="mb-4 px-4 py-1.5 text-sm">
            Parcours professionnel
          </Badge>
          <h2 className="mb-6 text-3xl font-bold sm:text-4xl lg:text-5xl">
            Expériences & <span className="text-gradient">Formations</span>
          </h2>
        </motion.div>

        <div className="grid gap-10 lg:grid-cols-2">
          {experiences.length > 0 &&
            renderColumn("Expériences", <BriefcaseBusiness className="h-5 w-5" />, experiences)}
          {formations.length > 0 &&
            renderColumn("Formations", <GraduationCap className="h-5 w-5" />, formations)}
        </div>
      </div>
    </section>
  );
}

function CertificationsSection({ portfolio }: { portfolio: PortfolioState }) {
  const certs = portfolio.certifications
    .filter((c) => c.visible)
    .sort((a, b) => a.order - b.order);
  if (certs.length === 0) return null;

  return (
    <section id="certifications" className="py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <Badge variant="secondary" className="mb-4 px-4 py-1.5 text-sm">
            Certifications
          </Badge>
          <h2 className="text-3xl font-bold sm:text-4xl">
            Attestations & <span className="text-gradient">Certifications</span>
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {certs.map((cert) => (
            <div key={cert.id} className="glass-card flex flex-col rounded-2xl p-6">
              {cert.image && (
                <img
                  loading="lazy"
                  decoding="async"
                  src={cert.image}
                  alt={cert.title}
                  className="mb-4 h-36 w-full rounded-xl object-cover"
                />
              )}
              <div className="flex items-start gap-3">
                <Award className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div>
                  <h3 className="font-bold">{cert.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {cert.issuer} {cert.date ? `· ${cert.date}` : ""}
                  </p>
                </div>
              </div>
              {cert.credentialUrl && (
                <a
                  href={normalizeExternalUrl(cert.credentialUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  Vérifier l'attestation <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ArticlesSection({ portfolio }: { portfolio: PortfolioState }) {
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const articles = portfolio.articles
    .filter((a) => a.status === "published")
    .sort((a, b) => a.order - b.order);

  if (articles.length === 0) return null;

  return (
    <section id="articles" className="py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <Badge variant="secondary" className="mb-4 px-4 py-1.5 text-sm">
            Articles & Réflexions
          </Badge>
          <h2 className="text-3xl font-bold sm:text-4xl">
            Publications <span className="text-gradient">techniques</span>
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <button
              key={article.id}
              type="button"
              onClick={() => setSelectedArticle(article)}
              className="glass-card flex flex-col overflow-hidden rounded-2xl text-left transition hover:-translate-y-1"
            >
              {article.coverImage ? (
                <img
                  loading="lazy"
                  decoding="async"
                  src={article.coverImage}
                  alt={article.title}
                  className="h-44 w-full object-cover"
                />
              ) : (
                <div className="flex h-44 w-full items-center justify-center bg-muted">
                  <Newspaper className="h-10 w-10 text-muted-foreground" />
                </div>
              )}
              <div className="flex flex-1 flex-col p-6">
                <span className="text-xs text-muted-foreground">
                  {article.publishedAt} · {article.readTime}
                </span>
                <h3 className="mt-2 text-lg font-bold">{article.title}</h3>
                <p className="mt-2 line-clamp-3 flex-1 text-sm text-muted-foreground">
                  {article.excerpt}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <Dialog open={Boolean(selectedArticle)} onOpenChange={(o) => !o && setSelectedArticle(null)}>
        <DialogContent className="max-h-[85vh] max-w-3xl overflow-y-auto">
          {selectedArticle && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl">{selectedArticle.title}</DialogTitle>
                <DialogDescription>
                  {selectedArticle.publishedAt} · {selectedArticle.readTime}
                </DialogDescription>
              </DialogHeader>
              {selectedArticle.coverImage && (
                <img
                  loading="lazy"
                  decoding="async"
                  src={selectedArticle.coverImage}
                  alt={selectedArticle.title}
                  className="h-60 w-full rounded-xl object-cover"
                />
              )}
              <div className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {selectedArticle.content}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function TestimonialsSection({ portfolio }: { portfolio: PortfolioState }) {
  const testimonials = portfolio.testimonials
    .filter((t) => t.visible)
    .sort((a, b) => a.order - b.order);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex((current) => (testimonials.length ? current % testimonials.length : 0));
  }, [testimonials.length]);

  useEffect(() => {
    if (testimonials.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % testimonials.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [testimonials.length]);

  if (testimonials.length === 0) return null;

  const activeTestimonial = testimonials[activeIndex];
  const showPrevious = () =>
    setActiveIndex((current) => (current - 1 + testimonials.length) % testimonials.length);
  const showNext = () =>
    setActiveIndex((current) => (current + 1) % testimonials.length);

  return (
    <section id="temoignages" className="relative overflow-hidden py-24">
      <div className="absolute inset-0 pointer-events-none">
        <div className="bg-gradient absolute top-1/2 left-1/2 h-[360px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-10 blur-[140px]" />
      </div>
      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <Badge variant="secondary" className="mb-4 px-4 py-1.5 text-sm">
            Témoignages
          </Badge>
          <h2 className="mb-4 text-3xl font-bold sm:text-4xl lg:text-5xl">
            Ce que les gens <span className="text-gradient">disent de moi</span>
          </h2>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            Quelques retours de personnes avec qui j'ai eu le plaisir de collaborer.
          </p>
        </div>

        <div className="glass-card relative overflow-hidden rounded-3xl border border-border/60 bg-card/70 p-7 shadow-xl shadow-black/5 backdrop-blur-xl sm:p-12">
          <Quote className="mb-6 h-9 w-9 text-primary/80" />
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTestimonial.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              aria-live="polite"
            >
              <p className="text-lg leading-relaxed text-foreground sm:text-xl">
                « {activeTestimonial.quote} »
              </p>
              <div className="mt-8 flex items-center gap-4 border-t border-border/70 pt-6">
                {activeTestimonial.avatar ? (
                  <img
                  loading="lazy"
                  decoding="async"
                    src={activeTestimonial.avatar}
                    alt={activeTestimonial.author}
                    className="h-14 w-14 rounded-full border border-border object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient text-lg font-bold text-white">
                    {activeTestimonial.author.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="font-semibold">{activeTestimonial.author}</p>
                  {(activeTestimonial.role || activeTestimonial.company) && (
                    <p className="text-sm text-muted-foreground">
                      {[activeTestimonial.role, activeTestimonial.company].filter(Boolean).join(" · ")}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {testimonials.length > 1 && (
            <div className="mt-8 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2" aria-label="Position dans les témoignages">
                {testimonials.map((testimonial, index) => (
                  <button
                    key={testimonial.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Afficher le témoignage ${index + 1}`}
                    aria-current={index === activeIndex ? "true" : undefined}
                    className={`h-2.5 rounded-full transition-all ${index === activeIndex ? "w-8 bg-primary" : "w-2.5 bg-muted-foreground/30 hover:bg-muted-foreground/60"}`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={showPrevious}
                  aria-label="Témoignage précédent"
                  className="rounded-full border border-border p-2.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Témoignage suivant"
                  className="rounded-full border border-border p-2.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function ContactSection({ portfolio }: { portfolio: PortfolioState }) {
  const { formData, setFormData, isSubmitting, submit, error } = useContactForm();
  const [status, setStatus] = useState<"idle" | "success">("idle");
  const { profile, settings } = portfolio;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await submit();
    if (ok) setStatus("success");
  };

  const contactCards = [
    {
      icon: Mail,
      label: "Email",
      value: profile.email || "benoitwinsavi@gmail.com",
      href: `mailto:${profile.email || "benoitwinsavi@gmail.com"}`,
    },
    {
      icon: Globe,
      label: "Site web",
      value: settings.customDomain || profile.website || "ben-wins.vercel.app",
      href: normalizeExternalUrl(profile.website || settings.siteUrl),
    },
    {
      icon: Linkedin,
      label: "LinkedIn",
      value: "Profil LinkedIn",
      href: normalizeExternalUrl(profile.linkedin),
    },
  ].filter((item) => item.href && item.href !== "#");

  const socials = [
    { icon: Github, href: profile.github, label: "GitHub" },
    { icon: Linkedin, href: profile.linkedin, label: "LinkedIn" },
    { icon: Facebook, href: profile.facebook, label: "Facebook" },
  ].filter((s) => Boolean(s.href));

  return (
    <section id="contact" className="relative overflow-hidden py-24">
      <div className="absolute inset-0">
        <div className="bg-gradient absolute bottom-0 left-1/2 h-[400px] w-[800px] -translate-x-1/2 rounded-full opacity-15 blur-[150px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="mb-16 text-center"
        >
          <Badge variant="secondary" className="mb-4 px-4 py-1.5 text-sm">
            Contact
          </Badge>
          <h2 className="mb-6 text-3xl font-bold sm:text-4xl lg:text-5xl">
            {settings.contactHeadline || "Travaillons ensemble"}
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Vous avez une idée, un projet ou une activité à développer ? Décrivez-moi votre besoin. Je vous répondrai dans les meilleurs délais.
          </p>
        </motion.div>

        <div className="grid gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div className="space-y-6">
              <h3 className="text-2xl font-bold">Informations de contact</h3>
              <p className="text-muted-foreground">
                Disponible pour des collaborations, projets freelance ou développement d'applications sur mesure.
              </p>
            </div>

            <div className="space-y-4">
              {contactCards.map((item, index) => (
                <motion.a
                  key={item.label}
                  href={item.href}
                  target={item.href.startsWith("http") ? "_blank" : undefined}
                  rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ x: 5 }}
                  className="glass-card flex cursor-pointer items-center gap-4 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <div className="bg-gradient rounded-lg p-3">
                    <item.icon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">{item.label}</div>
                    <div className="font-medium">{item.value}</div>
                  </div>
                </motion.a>
              ))}
            </div>

            <div className="pt-4">
              <p className="mb-4 text-sm text-muted-foreground">Suivez-moi sur les réseaux</p>
              <div className="flex gap-3">
                {socials.map((social) => (
                  <motion.a
                    key={social.label}
                    href={normalizeExternalUrl(social.href)}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.1, y: -3 }}
                    whileTap={{ scale: 0.9 }}
                    className="glass rounded-xl p-3 transition-colors hover:bg-white/20 dark:hover:bg-white/10"
                    aria-label={social.label}
                  >
                    <social.icon className="h-5 w-5" />
                  </motion.a>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {!settings.contactEnabled ? (
              <div className="glass-card rounded-2xl p-10 text-center text-muted-foreground">
                Le formulaire de contact est temporairement désactivé. Utilisez les liens directs ci-contre.
              </div>
            ) : status === "success" ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-card space-y-4 rounded-2xl p-10 text-center"
              >
                <div className="text-4xl">✅</div>
                <h3 className="text-xl font-semibold">Message envoyé avec succès</h3>
                <p className="text-muted-foreground">
                  Merci pour votre message. Je vous répondrai dans les plus brefs délais.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="mt-4 text-sm text-muted-foreground underline hover:text-foreground"
                >
                  Envoyer un autre message
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="glass-card space-y-5 rounded-2xl border border-border/60 bg-card/80 p-6 shadow-xl shadow-black/5 backdrop-blur-xl sm:p-8">
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  aria-hidden="true"
                  autoComplete="off"
                  className="hidden"
                  value={formData.website || ""}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                />

                <div className="space-y-2">
                  <label htmlFor="contact-name" className="block text-sm font-semibold">
                    Nom complet
                  </label>
                  <Input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Ex. : Jean Dupont"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="h-12 rounded-xl border-border/70 bg-background/70 px-4 shadow-sm transition-colors placeholder:text-muted-foreground/60 focus-visible:border-primary"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="contact-whatsapp" className="block text-sm font-semibold">
                    Numéro WhatsApp
                  </label>
                  <Input
                    id="contact-whatsapp"
                    name="whatsapp"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+229 XX XX XX XX"
                    value={formData.whatsapp}
                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                    required
                    className="h-12 rounded-xl border-border/70 bg-background/70 px-4 shadow-sm transition-colors placeholder:text-muted-foreground/60 focus-visible:border-primary"
                  />
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Pour faciliter nos échanges si nécessaire.
                  </p>
                </div>

                <div className="space-y-2">
                  <label htmlFor="contact-email" className="block text-sm font-semibold">
                    Adresse e-mail
                  </label>
                  <Input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="vous@exemple.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    className="h-12 rounded-xl border-border/70 bg-background/70 px-4 shadow-sm transition-colors placeholder:text-muted-foreground/60 focus-visible:border-primary"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="contact-message" className="block text-sm font-semibold">
                    Parlez-moi de votre projet
                  </label>
                  <Textarea
                    id="contact-message"
                    name="message"
                    placeholder="Décrivez votre activité, votre idée ou le problème que vous souhaitez résoudre..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    required
                    rows={5}
                    className="min-h-32 resize-y rounded-xl border-border/70 bg-background/70 px-4 py-3 shadow-sm transition-colors placeholder:text-muted-foreground/60 focus-visible:border-primary"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-sm text-destructive">
                    {error}
                  </p>
                )}

                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="bg-gradient glow flex w-full items-center justify-center gap-2 rounded-xl py-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="h-5 w-5 rounded-full border-2 border-white/30 border-t-white"
                    />
                  ) : (
                    <>
                      Envoyer ma demande
                      <Send className="h-5 w-5" />
                    </>
                  )}
                </motion.button>
                <p className="flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
                  <span aria-hidden="true">🔒</span>
                  Vos informations restent confidentielles.
                </p>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Footer({ portfolio }: { portfolio: PortfolioState }) {
  const { profile, settings } = portfolio;
  return (
    <footer className="border-t border-border/50 py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="text-2xl font-bold text-gradient">
            {settings.siteName || profile.name}
          </div>
          <p className="text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} {settings.siteName || profile.name}.{" "}
            {settings.footerText || "Tous droits réservés."}
          </p>
          <div className="flex gap-4">
            {profile.whatsapp && (
              <a
                href={normalizeExternalUrl(profile.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground transition-colors hover:text-foreground"
                aria-label="WhatsApp"
              >
                <MessageCircle className="h-5 w-5" />
              </a>
            )}
            {profile.facebook && (
              <a
                href={normalizeExternalUrl(profile.facebook)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}

function PublicPortfolio() {
  const [portfolio, setPortfolio] = useState<PortfolioState>(() => getPortfolioState());
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [manualTheme, setManualTheme] = useState<"light" | "dark" | null>(null);

  useEffect(() => {
    const syncFromLocal = () => setPortfolio(getPortfolioState());
    window.addEventListener("portfolio-updated", syncFromLocal);

    void fetchPortfolioFromServer().then(({ state }) => {
      setPortfolio(state);
      const match = window.location.pathname.match(/^\/projects\/([^/]+)/);
      if (match) {
        const slug = decodeURIComponent(match[1]);
        const found = state.projects.find(
          (p) => p.status !== "draft" && (p.slug === slug || slugify(p.title) === slug || p.id === slug)
        );
        if (found) setSelectedProject(found);
      }
    });

    if (!sessionStorage.getItem("ben-wins-visited")) {
      sessionStorage.setItem("ben-wins-visited", "1");
      trackPortfolioEvent({ type: "visit", source: detectTrafficSource() });
    }

    return () => window.removeEventListener("portfolio-updated", syncFromLocal);
  }, []);

  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);

  const isDark =
    manualTheme !== null
      ? manualTheme === "dark"
      : portfolio.settings.theme === "dark"
        ? true
        : portfolio.settings.theme === "light"
          ? false
          : systemDark;

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  useEffect(() => {
    applyPortfolioThemeAndSeo(portfolio, selectedProject);
  }, [portfolio, selectedProject]);

  const handleSelectProject = (project: Project | null) => {
    setSelectedProject(project);
    if (project) {
      trackPortfolioEvent({ type: "project_view", projectId: project.id });
      const slug = project.slug || slugify(project.title);
      if (slug && window.location.pathname !== `/projects/${slug}`) {
        window.history.pushState(null, "", `/projects/${slug}`);
      }
    } else if (window.location.pathname.startsWith("/projects/")) {
      window.history.pushState(null, "", "/");
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      <Navigation
        portfolio={portfolio}
        isDark={isDark}
        toggleTheme={() => setManualTheme(isDark ? "light" : "dark")}
      />
      <main>
        <HeroSection portfolio={portfolio} />
        {portfolio.sections.about && <AboutSection portfolio={portfolio} />}
        {portfolio.sections.services && <ServicesSection portfolio={portfolio} />}
        {portfolio.sections.skills && <SkillsSection portfolio={portfolio} />}
        {portfolio.sections.projects && (
          <ProjectsSection
            portfolio={portfolio}
            selectedProject={selectedProject}
            onSelectProject={handleSelectProject}
          />
        )}
        {portfolio.sections.journey && <JourneySection portfolio={portfolio} />}
        {portfolio.sections.certifications && <CertificationsSection portfolio={portfolio} />}
        {portfolio.sections.articles && <ArticlesSection portfolio={portfolio} />}
        {portfolio.testimonials.some((t) => t.visible) && <TestimonialsSection portfolio={portfolio} />}
        {portfolio.sections.contact && <ContactSection portfolio={portfolio} />}
      </main>
      <Footer portfolio={portfolio} />
    </div>
  );
}

function App() {
  const pathname = typeof window !== "undefined" ? window.location.pathname : "/";
  const isAdmin = pathname === "/administration" || pathname.startsWith("/administration/");
  if (isAdmin) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-background text-sm text-muted-foreground">
            Chargement de l'administration...
          </div>
        }
      >
        <Admin />
      </Suspense>
    );
  }
  return <PublicPortfolio />;
}

export default App;
