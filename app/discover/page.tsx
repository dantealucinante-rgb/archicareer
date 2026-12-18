import type { Metadata } from "next";
import { MarketingFooter, MarketingHeader } from "@/app/components/MarketingChrome";
import { getCurrentProfile } from "@/lib/queries/profiles";
import { getDiscoverPageData } from "@/lib/queries/discover";
import editorial from "@/app/components/editorial/editorial.module.css";
import DiscoverExperience from "./DiscoverExperience";
import styles from "./discover.module.css";
import landingStyles from "@/app/(marketing)/landing.module.css";
import { pageMetadata, safeJsonLd } from "@/lib/seo";
import { breadcrumbNode, jsonLdGraph, webPageNode } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "Explore Architecture and Creative Projects",
  description: "Explore architecture projects, creative portfolios, and the professionals shaping the built environment.",
  path: "/discover",
});

export const dynamic = "force-dynamic";

const discoverSchema = jsonLdGraph([
  webPageNode({
    path: "/discover",
    name: "Explore Architecture and Creative Projects",
    description: "Explore architecture projects, creative portfolios, and the professionals shaping the built environment.",
    type: "CollectionPage",
  }),
  breadcrumbNode([
    { name: "Home", path: "/" },
    { name: "Discover", path: "/discover" },
  ]),
]);

export default async function DiscoverPage() {
  const [{ data: currentProfile }, initialData] = await Promise.all([getCurrentProfile(), getDiscoverPageData()]);
  return <div className={landingStyles.landingPage}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(discoverSchema) }} />
    <MarketingHeader authenticated={Boolean(currentProfile)} profile={currentProfile} />
    <main id="main-content" className={editorial.page}>
      <div className={editorial.container}>
        <header className={styles.masthead}>
          <h1 className={editorial.pageTitle}>Discover</h1>
        </header>
        <DiscoverExperience initialData={initialData} viewerId={currentProfile?.user_id ?? null} />
      </div>
    </main>
    <MarketingFooter />
  </div>;
}
