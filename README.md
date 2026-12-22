# ROLTEK

Web oficial de [ROLTEK](https://roltek.es), la marca de ingeniería de software de Fran Roldán.

Next.js 16 (App Router, Cache Components) · TypeScript estricto · Tailwind CSS 4 · MDX.

## Desarrollo

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm lint
pnpm build && pnpm start
```

Copia `.env.example` a `.env.local` si necesitas cambiar la URL pública o el email de contacto.

## Idiomas

La web está en español (`/es`) e inglés (`/en`). `src/proxy.ts` redirige las rutas sin prefijo según el idioma del navegador (`Accept-Language`); si no es ninguno de los dos, usa inglés. El selector de idioma guarda la elección en la cookie `NEXT_LOCALE`, que tiene prioridad.

Los textos de la interfaz están en `src/i18n/dictionaries/` (`en.ts` define la forma y `es.ts` debe cumplirla, así que TypeScript avisa si falta una traducción).

## Estructura

```
src/
  app/[lang]/        rutas (home, about, projects, blog, contact, privacy, feed.xml, OG image)
  app/               sitemap, robots, icono y 404 global
  components/
    ui/              primitivas (botones, etiquetas, reveal…)
    layout/          header, footer, navegación, selector de idioma
    sections/        secciones de la home
    projects/ blog/  componentes de cada dominio
  config/            marca y enlaces (site.ts), navegación
  content/           proyectos (TS tipado) y artículos (MDX)
  i18n/              locales, diccionarios y carga por idioma
  lib/               SEO, carga de contenido, utilidades
  types/             modelos de contenido
```

## Diseño

Minimalista y con el tema claro u oscuro del sistema. Los colores están en `src/styles/globals.css` como `light-dark(claro, oscuro)`: usa siempre los tokens (`bg-surface`, `text-muted`…) y funcionarán en los dos temas y en el modo lectura. En dispositivos Apple se usa San Francisco; en el resto, Geist.

## TypeScript

`tsc` y `next build` usan TypeScript 7 (`@typescript/native`). El paquete `typescript` es la API de la versión 6, que ESLint todavía necesita. Cuando typescript-eslint admita la 7, basta con volver a un único `typescript`.

## URL que se conservan

`/privacy/mindcrown` y `/support/mindcrown` siguen publicadas, sin enlaces y con `noindex`, porque pueden estar enlazadas desde fuera. `/projects/mindcrown` redirige a `/projects` (`next.config.ts`).

## Contenido

**Proyecto nuevo:** crea `src/content/projects/<slug>.ts` con el tipo `Project` y añádelo a `src/content/projects/index.ts`. Los textos llevan versión `es` y `en`. Si no hay `coverImage`, se usa una ilustración (`visual`). Con `featured: true` sale también en la portada; la guía de iOS tiene allí su propia sección (`components/sections/course.tsx`).

**Artículo nuevo:** crea `src/content/blog/<slug>/es.mdx` y/o `en.mdx` exportando sus metadatos:

```mdx
export const metadata = {
  title: "…",
  description: "…",
  publishedAt: "2026-11-01",
  category: "swiftui", // swiftui | kotlin | react | architecture | engineering
};
```

El tiempo de lectura, la tabla de contenidos (a partir de `##` y `###`), el sitemap y el RSS se generan solos. Con `draft: true` el artículo solo se ve en `pnpm dev`; `mdx-style-guide` es un borrador interno para revisar estilos.

**Redes sociales:** añádelas en `socials` dentro de `src/config/site.ts`.

**Animaciones:** todas son CSS (`src/styles/globals.css`) y se apagan con «reducir movimiento». `<Reveal>` hace aparecer un bloque al bajar y `<Reveal stagger>` sus hijos uno a uno. Al cambiar de idioma no se repiten (`src/lib/still.ts`).

**Imágenes Open Graph:** se generan solas para cada página, proyecto y artículo (`opengraph-image.tsx` en cada ruta) con la plantilla de `src/lib/og.tsx`, los dispositivos de `src/lib/og-art.tsx` y las fuentes Geist de `src/assets/fonts/`. No hay que crear ninguna imagen a mano.

**Símbolo:** `src/components/ui/brand-mark.tsx` lo dibuja en la cabecera, el icono de iOS y las imágenes Open Graph. `src/app/icon.svg` y `src/app/favicon.ico` son archivos fijos: si cambia el símbolo, hay que actualizarlos también.

## Guía de iOS

Vive en `/apps/ios-guide` (`src/app/[lang]/apps/ios-guide/`), en español e inglés. Las lecciones están en `src/content/guides/ios/<idioma>/`: los dos idiomas comparten los `id` de secciones y conceptos, porque el progreso y las URL dependen de ellos. Los textos de la interfaz y de los simuladores están en `src/i18n/dictionaries/guide.*.ts`.

El progreso y los ajustes de lectura se guardan en `localStorage`. El modo lectura se abre con `?read=<id>`. Si añades una sección, inclúyela también en `slugs.ts`: `proxy.ts` lo usa para responder 404 a las que no existen.

## SEO

Metadatos, datos estructurados, sitemap, 404 reales, Search Console y roadmap: ver [`docs/SEO.md`](docs/SEO.md).

## Futuras páginas de producto

Las páginas como `/apps/steporbit` van en `src/app/[lang]/apps/<producto>/`, con su propio `layout.tsx` si necesitan otra identidad visual. Heredan idioma, metadatos y estilos sin tocar el resto.

## Despliegue (Vercel)

1. Importa el repositorio en Vercel (detecta Next.js y pnpm a partir de `packageManager`).
2. Define `NEXT_PUBLIC_SITE_URL` y `NEXT_PUBLIC_CONTACT_EMAIL` si difieren de los valores por defecto.
3. Añade el dominio `roltek.es` (y `www.roltek.es` redirigiendo al principal) en *Settings → Domains* y configura los DNS que indique Vercel.
