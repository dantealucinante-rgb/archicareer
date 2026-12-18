import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/queries/profiles";
import { getPortfolioItemsForOwner } from "@/lib/queries/portfolio";
import { getPortfolioSettingsForOwner } from "@/lib/queries/portfolio-settings";
import PortfolioEditor from "./PortfolioEditor";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: "Portfolio editor | ArchiCareer",
    robots: { index: false, follow: false },
};

export default async function PortfolioEditorPage() {
    const { data: profile } = await getCurrentProfile();
    if (!profile) redirect("/login?next=%2Fportfolio%2Feditor");

    const [itemsResult, settings] = await Promise.all([
        getPortfolioItemsForOwner(profile.id),
        getPortfolioSettingsForOwner(profile.id),
    ]);

    return <PortfolioEditor profile={profile} initialItems={itemsResult.data ?? []} initialSettings={settings} />;
}