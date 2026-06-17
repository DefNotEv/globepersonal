"use client";

import dynamic from "next/dynamic";
import WelcomeOverlay from "@/components/ui/WelcomeOverlay";
import LegendSidebar from "@/components/ui/LegendSidebar";
import PinInfoCard from "@/components/ui/PinInfoCard";
import Header from "@/components/ui/Header";
import { useGlobeStore } from "@/store/globeStore";

const GlobeScene = dynamic(() => import("@/components/globe/GlobeScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-blue-400" />
    </div>
  ),
});

export default function HomePage() {
  const hasEntered = useGlobeStore((s) => s.hasEntered);
  const sidebarOpen = useGlobeStore((s) => s.sidebarOpen);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#030712]">
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%, rgba(30, 58, 138, 0.15) 0%, transparent 60%), radial-gradient(ellipse at 80% 80%, rgba(6, 78, 59, 0.08) 0%, transparent 50%)",
        }}
      />

      <div
        className={`absolute inset-0 z-0 transition-all duration-700 ${
          hasEntered && sidebarOpen ? "lg:left-72" : ""
        }`}
      >
        <GlobeScene />
      </div>

      <WelcomeOverlay />
      <LegendSidebar />
      <Header />
      <PinInfoCard />
    </main>
  );
}
