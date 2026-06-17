"use client";

import { motion } from "framer-motion";
import { useGlobeStore } from "@/store/globeStore";
import ModeSwitcher from "./ModeSwitcher";

export default function Header() {
  const hasEntered = useGlobeStore((s) => s.hasEntered);
  const isAutoTouring = useGlobeStore((s) => s.isAutoTouring);
  const setAutoTouring = useGlobeStore((s) => s.setAutoTouring);
  const mode = useGlobeStore((s) => s.mode);

  if (!hasEntered) return null;

  return (
    <motion.header
      className="fixed top-0 right-0 left-0 z-30 flex items-center justify-between px-4 py-4 sm:px-6 lg:left-72"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold tracking-tight text-white sm:text-base">
          Evelyn Wong
        </span>
        {mode === "impact" && (
          <button
            onClick={() => setAutoTouring(!isAutoTouring)}
            className={`hidden rounded-full border px-3 py-1 text-xs transition sm:inline-flex ${
              isAutoTouring
                ? "border-blue-400/40 bg-blue-400/10 text-blue-300"
                : "border-white/10 bg-white/5 text-white/50 hover:text-white"
            }`}
          >
            {isAutoTouring ? "Touring ●" : "Start Tour"}
          </button>
        )}
      </div>

      <ModeSwitcher />
    </motion.header>
  );
}
