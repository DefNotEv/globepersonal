"use client";

import { motion } from "framer-motion";
import { useGlobeStore } from "@/store/globeStore";
import type { SiteMode } from "@/lib/types";

const modes: { id: SiteMode; label: string; description: string }[] = [
  {
    id: "impact",
    label: "Impact",
    description: "Portfolio & milestones",
  },
  {
    id: "story",
    label: "Story",
    description: "Travel & life journal",
  },
];

export default function ModeSwitcher() {
  const hasEntered = useGlobeStore((s) => s.hasEntered);
  const mode = useGlobeStore((s) => s.mode);
  const setMode = useGlobeStore((s) => s.setMode);

  if (!hasEntered) return null;

  return (
    <motion.div
      className="flex items-center gap-1 rounded-full border border-white/10 bg-black/40 p-1 backdrop-blur-xl"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {modes.map((m) => {
        const isActive = mode === m.id;
        return (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={`relative rounded-full px-4 py-2 text-xs font-medium transition-colors sm:px-5 sm:text-sm ${
              isActive ? "text-white" : "text-white/50 hover:text-white/80"
            }`}
          >
            {isActive && (
              <motion.div
                layoutId="mode-pill"
                className="absolute inset-0 rounded-full bg-white/15"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative z-10">{m.label}</span>
          </button>
        );
      })}
    </motion.div>
  );
}
