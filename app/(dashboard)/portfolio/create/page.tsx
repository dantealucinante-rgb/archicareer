import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/queries/profiles";
import { getPortfolioItemsForOwner } from "@/lib/queries/portfolio";
import { getPortfolioSettingsForOwner } from "@/lib/queries/portfolio-settings";
import CreatePortfolioFlow from "./CreatePortfolioFlow";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: "Create your portfolio | ArchiCareer",
    robots: { index: false, follow: false },
};

/** Guided "Create with ArchiCareer" experience (the IZZO engine). Resumable:
 *  every step persists through the same APIs the editor uses. */
export default async function CreatePortfolioPage() {
    const { data: profile } = await getCurrentProfile();
    if (!profile) redirect("/login?next=%2Fportfolio%2Fcreate");

    const [itemsResult, settings] = await Promise.all([
        getPortfolioItemsForOwner(profile.id),
        getPortfolioSettingsForOwner(profile.id),
    ]);

    return <CreatePortfolioFlow profile={profile} initialItems={itemsResult.data ?? []} initialSettings={settings} />;
}