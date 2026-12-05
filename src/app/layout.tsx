import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { Plane } from "lucide-react";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Travel Planner", template: "%s · Travel Planner" },
  description: "Organizza itinerario, budget, checklist e prenotazioni dei tuoi viaggi.",
};

// I dati arrivano dal database a ogni richiesta: niente pagine statiche.
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="it" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-5xl items-center px-4">
            <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900">
              <span className="flex size-7 items-center justify-center rounded-lg bg-brand-600 text-white">
                <Plane className="size-4" />
              </span>
              Travel Planner
            </Link>
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
