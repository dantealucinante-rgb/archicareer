import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentProfile, getProfileBySlug } from "@/lib/queries/profiles";
import { getPortfolioItemsForProfile } from "@/lib/queries/portfolio";
import { getPortfolioSettingsForOwner, getPublishedPortfolioSettings } from "@/lib/queries/portfolio-settings";
import { buildPortfolioDocument } from "@/lib/portfolio/document";
import PortfolioDocumentView from "@/app/components/portfolio-templates/PortfolioDocument";

interface PageProps { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
const { slug } = await params;
const { data: profile } = await getProfileBySlug(slug);
if (!profile) return { title: { absolute: "Portfolio not found | Archicareer" }, robots: { index: false, follow: false } };
return {
title: `${profile.name} — Portfolio | ArchiCareer`,
description: profile.bio ?? `${profile.name}'s designed portfolio on ArchiCareer.`,
alternates: { canonical: `/p/${profile.slug}/portfolio` },
};
}

/**
 * The designed portfolio, kept separate from the profile at /p/[slug].
 * Visitors see it only once the owner has published it; the owner always can.
 */
export default async function DesignedPortfolioPage({ params }: PageProps) {
const { slug } = await params;
const { data: profile } = await getProfileBySlug(slug);
if (!profile) notFound();

const [projectResult, currentResult, publishedSettings] = await Promise.all([
getPortfolioItemsForProfile(profile.id, 24, 0),
getCurrentProfile(),
getPublishedPortfolioSettings(profile.id),
]);
const isOwner = currentResult.data?.id === profile.id;
const settings = isOwner ? await getPortfolioSettingsForOwner(profile.id) : publishedSettings;
if (!settings) notFound();

const document = buildPortfolioDocument({ profile, projects: projectResult.data ?? [], settings, isOwner });
return <PortfolioDocumentView data={document} showChrome />;
}
