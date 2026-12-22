import { isLocale, locales } from "@/i18n/config";
import { guideSearchIndex } from "@/lib/guide";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

/** Search index, requested by the guide only when someone uses the search field. */
export async function GET(
  _request: Request,
  ctx: RouteContext<"/[lang]/apps/ios-guide/search.json">,
) {
  const { lang } = await ctx.params;
  if (!isLocale(lang)) return new Response("Not found", { status: 404 });
  return Response.json(guideSearchIndex(lang), { headers: { "X-Robots-Tag": "noindex" } });
}
