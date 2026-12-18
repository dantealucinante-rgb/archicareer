import { sitemapIndexXml } from "@/lib/sitemap";

export const revalidate = 1800;

export async function GET() {
    try {
        const xml = await sitemapIndexXml();
        return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=86400" } });
    } catch {
        return new Response("Sitemap is temporarily unavailable.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
    }
}
