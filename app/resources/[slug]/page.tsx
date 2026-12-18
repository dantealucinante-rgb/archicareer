import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MarketingFooter, MarketingHeader } from "@/app/components/MarketingChrome";
import { RESOURCES, getResource } from "@/lib/resources";
import { pageMetadata, safeJsonLd } from "@/lib/seo";
import { breadcrumbNode, jsonLdGraph, webPageNode } from "@/lib/structured-data";
import editorial from "@/app/components/editorial/editorial.module.css";
import landing from "@/app/(marketing)/landing.module.css";
import styles from "../resources.module.css";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
    return RESOURCES.map((resource) => ({ slug: resource.slug }));
}

function formatGuideDate(value: string): string {
    const date = new Date(`${value}T00:00:00Z`);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(date);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const resource = getResource(slug);
    if (!resource) return { title: { absolute: "Guide not found | Archicareer" }, robots: { index: false, follow: false } };
    return pageMetadata({
        title: resource.seoTitle,
        description: resource.description,
        path: `/resources/${resource.slug}`,
        type: "article",
    });
}

export default async function ResourcePage({ params }: PageProps) {
    const { slug } = await params;
    const resource = getResource(slug);
    if (!resource) notFound();
    const path = `/resources/${resource.slug}`;

    const schema = jsonLdGraph([
        {
            "@type": "Article",
            "@id": `${path}#article`,
            headline: resource.seoTitle,
            description: resource.description,
            datePublished: resource.published,
            dateModified: resource.updated,
            inLanguage: "en-NG",
            mainEntityOfPage: { "@id": `${path}#webpage` },
            author: { "@type": "Organization", name: "ArchiCareer", url: "https://archicareer.com.ng/" },
            publisher: { "@id": "https://archicareer.com.ng/#organization" },
        },
        webPageNode({ path, name: resource.seoTitle, description: resource.description }),
        breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "Guides", path: "/resources" },
            { name: resource.seoTitle, path },
        ]),
        {
            "@type": "FAQPage",
            "@id": `${path}#faq`,
            mainEntity: resource.faq.map((entry) => ({
                "@type": "Question",
                name: entry.question,
                acceptedAnswer: { "@type": "Answer", text: entry.answer },
            })),
        },
    ]);

    return <div className={landing.landingPage}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
        <MarketingHeader />
        <main id="main-content" className={editorial.page}>
            <article className={styles.article}>
                <div className={editorial.container}>
                    <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
                        <Link href="/">Home</Link>
                        <span aria-hidden="true">/</span>
                        <Link href="/resources">Guides</Link>
                        <span aria-hidden="true">/</span>
                        <span>{resource.eyebrow}</span>
                    </nav>
                    <header className={styles.articleHead}>
                        <p className={styles.eyebrow}>{resource.eyebrow} / ArchiCareer</p>
                        <h1 className={editorial.display}>{resource.title}</h1>
                        <p className={editorial.lede}>{resource.intro[0]}</p>
                        <p className={styles.articleMeta}>
                            <span>Published <time dateTime={resource.published}>{formatGuideDate(resource.published)}</time></span>
                            {resource.updated !== resource.published && <span>Updated <time dateTime={resource.updated}>{formatGuideDate(resource.updated)}</time></span>}
                        </p>
                    </header>

                    <div className={styles.articleBody}>
                        {resource.intro.slice(1).map((paragraph) => <p key={paragraph} className={styles.paragraph}>{paragraph}</p>)}
                        {resource.sections.map((section) => <section key={section.heading} className={styles.section}>
                            <h2>{section.heading}</h2>
                            {section.paragraphs?.map((paragraph) => <p key={paragraph} className={styles.paragraph}>{paragraph}</p>)}
                            {section.bullets && <ul className={styles.bulletList}>
                                {section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
                            </ul>}
                        </section>)}
                    </div>

                    <section className={styles.faqSection} aria-labelledby="guide-faq-title">
                        <h2 id="guide-faq-title">Frequently asked questions</h2>
                        {resource.faq.map((entry) => <div key={entry.question} className={styles.faqItem}>
                            <h3>{entry.question}</h3>
                            <p>{entry.answer}</p>
                        </div>)}
                    </section>

                    <section className={styles.articleLinks} aria-labelledby="guide-next-title">
                        <h2 id="guide-next-title">Next steps</h2>
                        <ul className={styles.linkList}>
                            {resource.related.map((link) => <li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}
                            <li><Link href="/resources">All ArchiCareer guides</Link></li>
                        </ul>
                    </section>
                </div>
            </article>
        </main>
        <MarketingFooter />
    </div>;
}
