import { create } from "zustand";
import type { CameraTarget, LocationPin, SiteMode } from "@/lib/types";
import { getCategoriesForMode } from "@/lib/data";
import { getOntarioTarget, getStoryOverviewTarget } from "@/lib/geo";

interface GlobeState {
  mode: SiteMode;
  hasEntered: boolean;
  selectedPin: LocationPin | null;
  activeCategories: Set<string>;
  searchQuery: string;
  cameraTarget: CameraTarget | null;
  cameraRequestId: number;
  isAutoTouring: boolean;
  tourIndex: number;
  freeExplore: boolean;
  sidebarOpen: boolean;

  setMode: (mode: SiteMode) => void;
  enterSite: () => void;
  selectPin: (pin: LocationPin | null) => void;
  toggleCategory: (categoryId: string) => void;
  setSearchQuery: (query: string) => void;
  requestCameraFly: (target: CameraTarget) => void;
  setAutoTouring: (touring: boolean) => void;
  setTourIndex: (index: number) => void;
  setFreeExplore: (free: boolean) => void;
  setSidebarOpen: (open: boolean) => void;
  resetFilters: (mode: "impact" | "story") => void;
}

function getDefaultCategories(mode: "impact" | "story"): Set<string> {
  return new Set(getCategoriesForMode(mode).map((c) => c.id));
}

export const useGlobeStore = create<GlobeState>((set, get) => ({
  mode: "welcome",
  hasEntered: false,
  selectedPin: null,
  activeCategories: getDefaultCategories("impact"),
  searchQuery: "",
  cameraTarget: null,
  cameraRequestId: 0,
  isAutoTouring: false,
  tourIndex: 0,
  freeExplore: false,
  sidebarOpen: true,

  setMode: (mode) => {
    const prevMode = get().mode;
    if (prevMode === mode) return;

    const categoryMode = mode === "story" ? "story" : "impact";
    let cameraTarget: CameraTarget | null = null;

    if (prevMode === "impact" && mode === "story") {
      cameraTarget = getStoryOverviewTarget();
    } else if (prevMode === "story" && mode === "impact") {
      cameraTarget = { ...getOntarioTarget(), duration: 2.5 };
    }

    set((state) => ({
      mode,
      selectedPin: null,
      activeCategories: getDefaultCategories(categoryMode),
      searchQuery: "",
      freeExplore: mode === "story",
      isAutoTouring: false,
      tourIndex: 0,
      cameraTarget,
      cameraRequestId: cameraTarget
        ? state.cameraRequestId + 1
        : state.cameraRequestId,
    }));
  },

  enterSite: () => {
    const target: CameraTarget = {
      ...getOntarioTarget(),
      duration: 2.5,
    };
    set((state) => ({
      hasEntered: true,
      mode: "impact",
      cameraTarget: target,
      cameraRequestId: state.cameraRequestId + 1,
      isAutoTouring: false,
      tourIndex: 0,
      activeCategories: getDefaultCategories("impact"),
    }));
  },

  selectPin: (pin) => set({ selectedPin: pin }),

  toggleCategory: (categoryId) => {
    const next = new Set(get().activeCategories);
    if (next.has(categoryId)) {
      next.delete(categoryId);
    } else {
      next.add(categoryId);
    }
    set({ activeCategories: next });
  },

  setSearchQuery: (query) => set({ searchQuery: query }),

  requestCameraFly: (target) =>
    set((state) => ({
      cameraTarget: target,
      cameraRequestId: state.cameraRequestId + 1,
    })),

  setAutoTouring: (touring) => set({ isAutoTouring: touring }),

  setTourIndex: (index) => set({ tourIndex: index }),

  setFreeExplore: (free) => set({ freeExplore: free }),

  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  resetFilters: (mode) =>
    set({
      activeCategories: getDefaultCategories(mode),
      searchQuery: "",
    }),
}));
