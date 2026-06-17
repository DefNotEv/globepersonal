"use client";

import { motion } from "framer-motion";
import { useGlobeStore } from "@/store/globeStore";

export default function WelcomeOverlay() {
  const hasEntered = useGlobeStore((s) => s.hasEntered);
  const enterSite = useGlobeStore((s) => s.enterSite);

  if (hasEntered) return null;

  return (
    <motion.div
      className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.2, delay: 0.3 }}
    >
      <motion.h1
        className="text-center text-4xl font-light tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.6 }}
      >
        Hi, I&apos;m{" "}
        <span className="bg-gradient-to-r from-blue-300 to-cyan-200 bg-clip-text font-medium text-transparent">
          Evelyn
        </span>
        .
      </motion.h1>

      <motion.p
        className="mt-4 max-w-md text-center text-sm text-white/50 sm:text-base"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 1.2 }}
      >
        Nice to meet you!
      </motion.p>

      <motion.button
        onClick={enterSite}
        className="pointer-events-auto mt-10 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-8 py-3.5 text-sm font-medium tracking-wide text-white backdrop-blur-xl transition-all hover:border-white/40 hover:bg-white/20 hover:shadow-[0_0_40px_rgba(96,165,250,0.3)] sm:text-base"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 1.5 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.97 }}
      >
        learn about me
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </motion.button>
    </motion.div>
  );
}
