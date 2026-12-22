import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "@/styles/globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "404 — ROLTEK",
  robots: { index: false },
};

/**
 * Served for URLs outside any locale. The language is unknown here,
 * so the page speaks both.
 */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body className="flex min-h-dvh items-center bg-bg">
        <main className="container-site">
          <p className="text-muted">404</p>
          <h1 className="mt-3 text-headline font-semibold">This route doesn&apos;t exist.</h1>
          <p lang="es" className="mt-2 text-headline font-semibold text-muted">
            Esta ruta no existe.
          </p>
          <div className="mt-10 flex gap-8 text-[1.0625rem] text-accent">
            <Link href="/en" className="hover:underline">
              Home
            </Link>
            <Link href="/es" lang="es" className="hover:underline">
              Inicio
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
