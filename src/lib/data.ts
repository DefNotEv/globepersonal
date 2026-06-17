import categoriesData from "@/data/categories.json";
import impactLocationsData from "@/data/impact-locations.json";
import storyLocationsData from "@/data/story-locations.json";
import type { CategoryConfig, LocationPin } from "./types";

export const categories = categoriesData as CategoryConfig[];
export const impactLocations = impactLocationsData as LocationPin[];
export const storyLocations = storyLocationsData as LocationPin[];

export function getAllLocations(): LocationPin[] {
  return [...impactLocations, ...storyLocations];
}

export function getLocationsForMode(mode: "impact" | "story"): LocationPin[] {
  return mode === "impact" ? impactLocations : storyLocations;
}

export function getCategoryColor(categoryId: string): string {
  return categories.find((c) => c.id === categoryId)?.color ?? "#60A5FA";
}

export function getCategoryLabel(categoryId: string): string {
  return categories.find((c) => c.id === categoryId)?.label ?? categoryId;
}

export function getPinSidebarLabels(pin: LocationPin): {
  primary: string;
  secondary: string;
} {
  switch (pin.category) {
    case "education":
      return { primary: pin.name, secondary: pin.title };
    case "work":
    case "stem":
    case "volunteer":
      return { primary: pin.title, secondary: pin.name };
    case "awards":
      return { primary: pin.title, secondary: pin.subtitle ?? "" };
    default:
      return {
        primary: pin.title,
        secondary: pin.subtitle ?? `${pin.city}, ${pin.country}`,
      };
  }
}

export function getCategoriesForMode(mode: "impact" | "story"): CategoryConfig[] {
  return categories.filter((c) => c.mode === mode);
}

export const impactTourLocations: LocationPin[] = [...impactLocations]
  .filter((l) => l.tourOrder !== undefined)
  .sort((a, b) => (a.tourOrder ?? 0) - (b.tourOrder ?? 0));

export function getImpactTourLocations(): LocationPin[] {
  return impactTourLocations;
}
