import { createElement } from "react";
import type { IconType } from "react-icons";
import {
  FaArrowsRotate,
  FaCertificate,
  FaChartLine,
  FaEyeDropper,
  FaEyeSlash,
  FaFillDrip,
  FaFilter,
  FaGaugeHigh,
  FaHighlighter,
  FaIdCard,
  FaLeaf,
  FaPalette,
  FaRainbow,
  FaTerminal,
  FaThumbtack,
  FaUserPlus,
  FaYoutube,
} from "react-icons/fa6";

export type Feature = {
  icon?: string;
  text: {
    en: string;
    pt: string;
  };
  date?: string; // ISO date string, e.g. "2024-01-15"
  tooltip?: Partial<{
    en: string;
    pt: string;
  }>;
  link?: {
    text: string;
    url: string;
  };
};

export type FeaturesData = {
  features: Feature[];
};

// Keys usable in the "icon" field of public/features.json
const FEATURE_ICONS: Record<string, IconType> = {
  terminal: FaTerminal,
  youtube: FaYoutube,
  chart: FaChartLine,
  follow: FaUserPlus,
  palette: FaPalette,
  eyedropper: FaEyeDropper,
  gauge: FaGaugeHigh,
  pin: FaThumbtack,
  highlighter: FaHighlighter,
  usercard: FaIdCard,
  blocked: FaEyeSlash,
  tabcolor: FaFillDrip,
  badge: FaCertificate,
  update: FaArrowsRotate,
  rainbow: FaRainbow,
  filter: FaFilter,
};

export function renderFeatureIcon(feature: Feature, className: string) {
  const icon = (feature.icon && FEATURE_ICONS[feature.icon]) || FaLeaf;
  return createElement(icon, { className, "aria-hidden": true });
}

export function sortFeaturesByDate(features: Feature[]): Feature[] {
  return [...features].sort((a, b) =>
    (b.date ?? "").localeCompare(a.date ?? "")
  );
}
