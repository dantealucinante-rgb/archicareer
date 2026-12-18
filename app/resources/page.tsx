import type { Metadata } from "next";
import Link from "next/link";
import { MarketingFooter, MarketingHeader } from "@/app/components/MarketingChrome";
import { RESOURCES } from "@/lib/resources";
import { absoluteUrl, pageMetadata, safeJsonLd } from "@/lib/seo";
import { breadcrumbNode, jsonLdGraph, webPageNode } from "@/lib/structured-data";
import editorial from "@/app/components/editorial/editorial.module.css";
import landing from "@/app/(marketing)/landing.module.css";
import styles from "./resources.module.css";

const title = "Architecture Career and Portfolio Guides";
const description = "Practical guides for architecture students and professionals in Nigeria: building a portfolio, finding internships and planning a career in the built environment.";

export const metadata: Metadata = pageMetadata({
    title,
    description,
    path: "/resources",
});

const schema = jsonLdGraph([
    webPageNode({ path: "/resources", name: title, description, type: "CollectionPage" }),
    {
        "@type": "ItemList",
        "@id": `${absoluteUrl("/resources")}#guides`,
        name: "ArchiCareer guides",
        itemListElement: RESOURCES.map((resource, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: absoluteUrl(`/resources/${resource.slug}`),
            name: resource.seoTitle,
        })),
    },
    breadcrumbNode([
        { name: "Home", path: "/" },
        { name: "Guides", path: "/resources" },
    ]),
]);

export default function ResourcesPage() {
    return <div className={landing.landingPage}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
        <MarketingHeader />
        <main id="main-content" className={editorial.page}>
            <div className={editorial.container}>
                <header className={styles.indexHead}>
                    <p className={styles.eyebrow}>Guides / ArchiCareer</p>
                    <h1 className={editorial.display}>Guides for architecture careers and portfolios</h1>
                    <p className={editorial.lede}>Practical, plain-language guides for architecture students and professionals in Nigeria — from putting a portfolio together to finding an internship and planning the next step in practice.</p>
                </header>

                <ul className={styles.guideList}>
                    {RESOURCES.map((resource) => <li key={resource.slug} className={styles.guideCard}>
                        <p className={styles.guideEyebrow}>{resource.eyebrow}</p>
                        <h2 className={styles.guideTitle}><Link href={`/resources/${resource.slug}`}>{resource.seoTitle}</Link></h2>
                        <p className={styles.guideDescription}>{resource.description}</p>
                        <Link href={`/resources/${resource.slug}`} className={styles.guideLink}>Read the guide <span aria-hidden="true">→</span></Link>
                    </li>)}
                </ul>

                <section className={styles.indexLinks} aria-labelledby="resources-canonical-title">
                    <h2 id="resources-canonical-title" className={styles.linkHeading}>Put the advice to work</h2>
                    <ul className={styles.linkList}>
                        <li><Link href="/discover">Explore portfolios and projects on Discover</Link></li>
                        <li><Link href="/jobs">Browse architecture jobs and internships</Link></li>
                        <li><Link href="/about">Learn about ArchiCareer</Link></li>
                    </ul>
                </section>
            </div>
        </main>
        <MarketingFooter />
    </div>;
}
