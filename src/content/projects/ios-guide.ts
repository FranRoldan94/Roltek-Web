import type { Project } from "@/types/content";

export const iosGuide: Project = {
  slug: "ios-guide",
  title: { es: "Guía iOS", en: "iOS guide" },
  description: {
    es: "Guía interactiva para aprender desarrollo iOS nativo viniendo de web o backend.",
    en: "An interactive guide to native iOS development for web and backend developers.",
  },
  summary: {
    es: "74 conceptos de Swift, SwiftUI, UIKit, arquitectura y diseño de sistemas, con explicaciones a fondo, ejercicios resueltos y simuladores. Incluye buscador, progreso guardado en el navegador y un modo lectura pensado para el móvil.",
    en: "74 concepts covering Swift, SwiftUI, UIKit, architecture and system design, with in-depth explanations, solved exercises and simulators. It includes search, progress stored in the browser and a reading mode designed for phones.",
  },
  categories: ["web"],
  technologies: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  year: 2026,
  status: "live",
  visual: "phone",
  appPath: "/apps/ios-guide",
  featured: false,
};
