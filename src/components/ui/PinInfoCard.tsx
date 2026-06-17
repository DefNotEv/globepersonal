"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useGlobeStore } from "@/store/globeStore";
import { getCategoryColor, getCategoryLabel } from "@/lib/data";

export default function PinInfoCard() {
  const selectedPin = useGlobeStore((s) => s.selectedPin);
  const selectPin = useGlobeStore((s) => s.selectPin);

  return (
    <AnimatePresence>
      {selectedPin && (
        <motion.div
          className="fixed inset-x-4 bottom-4 z-30 mx-auto max-h-[70vh] max-w-lg overflow-y-auto rounded-2xl border border-white/15 bg-white/5 shadow-2xl backdrop-blur-2xl sm:inset-x-auto sm:right-6 sm:bottom-6"
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 40, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 300, damping: 28 }}
        >
          <button
            onClick={() => selectPin(null)}
            className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white/60 transition hover:bg-black/60 hover:text-white"
            aria-label="Close"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>

          {selectedPin.image && (
            <div className="relative h-44 w-full overflow-hidden rounded-t-2xl sm:h-52">
              <Image
                src={selectedPin.image}
                alt={selectedPin.title}
                fill
                className="object-cover"
                sizes="(max-width: 512px) 100vw, 512px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            </div>
          )}

          <div className="p-5 sm:p-6">
            <div className="mb-3 flex items-center gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 text-xs font-medium"
                style={{
                  backgroundColor: `${getCategoryColor(selectedPin.category)}20`,
                  color: getCategoryColor(selectedPin.category),
                }}
              >
                {getCategoryLabel(selectedPin.category)}
              </span>
              {selectedPin.tags?.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-white/50"
                >
                  {tag}
                </span>
              ))}
            </div>

            <h2 className="text-xl font-semibold text-white sm:text-2xl">
              {selectedPin.title}
            </h2>
            {selectedPin.subtitle && (
              <p className="mt-1 text-sm text-white/50">{selectedPin.subtitle}</p>
            )}

            <p className="mt-4 text-sm leading-relaxed text-white/70">
              {selectedPin.description}
            </p>

            {selectedPin.stats && selectedPin.stats.length > 0 && (
              <div className="mt-5 grid grid-cols-3 gap-3">
                {selectedPin.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-white/10 bg-white/5 p-3 text-center"
                  >
                    <p className="text-lg font-semibold text-white">{stat.value}</p>
                    <p className="mt-0.5 text-xs text-white/40">{stat.label}</p>
                  </div>
                ))}
              </div>
            )}

            {selectedPin.timeline && selectedPin.timeline.length > 0 && (
              <div className="mt-5">
                <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-white/40">
                  Timeline
                </h3>
                <div className="space-y-3 border-l border-white/10 pl-4">
                  {selectedPin.timeline.map((entry) => (
                    <div key={`${entry.year}-${entry.title}`} className="relative">
                      <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-blue-400" />
                      <p className="text-xs font-medium text-blue-300">{entry.year}</p>
                      <p className="text-sm font-medium text-white">{entry.title}</p>
                      {entry.description && (
                        <p className="text-xs text-white/50">{entry.description}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selectedPin.video && (
              <div className="mt-5 overflow-hidden rounded-xl">
                <video
                  src={selectedPin.video}
                  controls
                  className="w-full"
                  preload="metadata"
                />
              </div>
            )}

            {selectedPin.links && selectedPin.links.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {selectedPin.links.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white transition hover:border-blue-400/50 hover:bg-blue-400/10"
                  >
                    {link.label} →
                  </a>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
