import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Evelyn Wong",
  description:
    "Welcome to my personal website!!",
  openGraph: {
    title: "Evelyn Wong",
    description: "Welcome to my personal website!!",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body className="h-full overflow-hidden bg-[#030712] font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
