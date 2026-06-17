export type SiteMode = "welcome" | "impact" | "story";

export type ImpactCategory =
  | "education"
  | "stem"
  | "volunteer"
  | "awards"
  | "work";

export type StoryCategory =
  | "photography"
  | "travel"
  | "food"
  | "memories"
  | "favorite-places";

export type PinCategory = ImpactCategory | StoryCategory;

export interface CategoryConfig {
  id: PinCategory;
  label: string;
  color: string;
  mode: "impact" | "story";
}

export interface TimelineEntry {
  year: string;
  title: string;
  description?: string;
}

export interface StatEntry {
  label: string;
  value: string;
}

export interface LocationPin {
  id: string;
  name: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  category: PinCategory;
  mode: "impact" | "story";
  title: string;
  subtitle?: string;
  description: string;
  image?: string;
  video?: string;
  links?: { label: string; url: string }[];
  stats?: StatEntry[];
  timeline?: TimelineEntry[];
  tags?: string[];
  tourOrder?: number;
}

export interface CameraTarget {
  lat?: number;
  lng?: number;
  distance: number;
  duration?: number;
  straight?: boolean;
}
