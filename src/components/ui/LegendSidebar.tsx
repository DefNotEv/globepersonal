"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useGlobeStore } from "@/store/globeStore";
import {
  getCategoriesForMode,
  getLocationsForMode,
  getCategoryColor,
  getPinSidebarLabels,
} from "@/lib/data";

export default function LegendSidebar() {
  const hasEntered = useGlobeStore((s) => s.hasEntered);
  const mode = useGlobeStore((s) => s.mode);
  const activeCategories = useGlobeStore((s) => s.activeCategories);
  const searchQuery = useGlobeStore((s) => s.searchQuery);
  const sidebarOpen = useGlobeStore((s) => s.sidebarOpen);
  const toggleCategory = useGlobeStore((s) => s.toggleCategory);
  const setSearchQuery = useGlobeStore((s) => s.setSearchQuery);
  const setSidebarOpen = useGlobeStore((s) => s.setSidebarOpen);
  const selectPin = useGlobeStore((s) => s.selectPin);
  const requestCameraFly = useGlobeStore((s) => s.requestCameraFly);
  const setAutoTouring = useGlobeStore((s) => s.setAutoTouring);
  const resetFilters = useGlobeStore((s) => s.resetFilters);

  if (!hasEntered) return null;

  const dataMode = mode === "story" ? "story" : "impact";
  const categories = getCategoriesForMode(dataMode);
  const locations = getLocationsForMode(dataMode).filter((pin) => {
    const categoryMatch = activeCategories.has(pin.category);
    const searchMatch =
      !searchQuery ||
      pin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pin.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pin.subtitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pin.city.toLowerCase().includes(searchQuery.toLowerCase());
    return categoryMatch && searchMatch;
  });

  const handleLocationClick = (pin: (typeof locations)[0]) => {
    selectPin(pin);
    setAutoTouring(false);
    requestCameraFly({
      lat: pin.lat,
      lng: pin.lng,
      distance: 2.8,
      duration: 1.8,
    });
  };

  return (
    <>
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="fixed bottom-6 left-4 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-black/50 text-white backdrop-blur-xl transition hover:bg-white/10 lg:hidden"
        aria-label="Toggle sidebar"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 6h18M3 12h18M3 18h18" />
        </svg>
      </button>

      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            className="fixed left-0 top-0 z-20 flex h-full w-80 flex-col border-r border-white/10 bg-black/60 backdrop-blur-2xl lg:w-72"
            initial={{ x: -320 }}
            animate={{ x: 0 }}
            exit={{ x: -320 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <div className="border-b border-white/10 p-5">
              <h2 className="text-sm font-medium uppercase tracking-widest text-white/40">
                {mode === "story" ? "Explore" : "Impact Map"}
              </h2>
              <div className="relative mt-3">
                <svg
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  type="text"
                  placeholder="Search locations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-white/5 py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-white/30 outline-none focus:border-blue-400/50"
                />
              </div>
            </div>

            <div className="border-b border-white/10 p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-medium uppercase tracking-wider text-white/40">
                  Categories
                </h3>
                <button
                  onClick={() => resetFilters(dataMode)}
                  className="text-xs text-blue-400/80 hover:text-blue-300"
                >
                  Reset
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const active = activeCategories.has(cat.id);
                  return (
                    <button
                      key={cat.id}
                      onClick={() => toggleCategory(cat.id)}
                      className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition ${
                        active
                          ? "border-white/20 bg-white/10 text-white"
                          : "border-white/5 bg-transparent text-white/30 line-through"
                      }`}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-white/40">
                Locations ({locations.length})
              </h3>
              <div className="space-y-2">
                {locations.map((pin) => {
                  const { primary, secondary } = getPinSidebarLabels(pin);
                  return (
                  <button
                    key={pin.id}
                    onClick={() => handleLocationClick(pin)}
                    className="group flex w-full items-start gap-3 rounded-xl border border-transparent p-3 text-left transition hover:border-white/10 hover:bg-white/5"
                  >
                    <span
                      className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: getCategoryColor(pin.category) }}
                    />
                    <div>
                      <p className="text-sm font-medium text-white group-hover:text-blue-200">
                        {primary}
                      </p>
                      {secondary && (
                        <p className="text-xs text-white/40">{secondary}</p>
                      )}
                    </div>
                  </button>
                  );
                })}
                {locations.length === 0 && (
                  <p className="text-sm text-white/30">No locations match your filters.</p>
                )}
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
