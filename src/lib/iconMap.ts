import {
  BarChart3,
  Briefcase,
  Code2,
  Cpu,
  Database,
  Globe,
  Layers,
  Palette,
  Plug,
  Rocket,
  Server,
  Shield,
  Smartphone,
  Sparkles,
  Terminal,
  Users,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";

export const ICON_MAP: Record<string, LucideIcon> = {
  Code2,
  Zap,
  Database,
  Users,
  Server,
  Cpu,
  Globe,
  Layers,
  Plug,
  Wrench,
  Palette,
  Shield,
  Smartphone,
  Terminal,
  Rocket,
  Sparkles,
  BarChart3,
  Briefcase,
};

export const ICON_OPTIONS = Object.keys(ICON_MAP);

export function getIconComponent(name?: string): LucideIcon {
  if (name && ICON_MAP[name]) return ICON_MAP[name];
  return Code2;
}
