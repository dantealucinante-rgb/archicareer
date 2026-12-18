import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLandingDefinition, getLandingPage } from "@/lib/seo-landings";
import { pageMetadata } from "@/lib/seo";
import LandingView from "./LandingView";

// Landing pages read live listings and only exist while there is enough real
// platform data, so they render per request instead of being prerendered empty.
export const dynamic = "force-dynamic";

interface PageProps {
    params: Promise<{ topic: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { topic } = await params;
    const page = await getLandingPage(topic);
    if (!page) {
        const definition = getLandingDefinition(topic);
        return {
            title: { absolute: definition ? `${definition.title} | Archicareer` : "Page not found | Archicareer" },
            robots: { index: false, follow: false },
        };
    }
    return pageMetadata({
        title: page.definition.title,
        description: page.definition.description,
        path: `/${page.definition.slug}`,
    });
}

export default async function LandingPage({ params }: PageProps) {
    const { topic } = await params;
    const page = await getLandingPage(topic);
    if (!page) notFound();
    return <LandingView definition={page.definition} data={page.data} />;
}
