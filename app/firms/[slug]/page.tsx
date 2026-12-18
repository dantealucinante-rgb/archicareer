import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getFirmBySlug } from "@/lib/queries/firms";
import { absoluteUrl, pageMetadata, safeJsonLd } from "@/lib/seo";
import { breadcrumbNode, jsonLdGraph } from "@/lib/structured-data";
import Pill from "@/app/components/editorial/Pill";
import editorial from "@/app/components/editorial/editorial.module.css";
import { MarketingFooter } from "@/app/components/MarketingChrome";
import ProfileIdentity from "@/app/components/profile-experience/ProfileIdentity";
import SectionHeading from "@/app/components/profile-experience/SectionHeading";
import styles from "@/app/components/profile-experience/profile-experience.module.css";

interface PageProps {
    params: Promise<{
        slug: string;
    }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { slug } = await params;
    const { data: firm } = await getFirmBySlug(slug);
    if (!firm) return { title: { absolute: "Firm profile not found | Archicareer" }, robots: { index: false, follow: false } };
    const description = firm.verified
        ? `${firm.name} is a verified architecture practice listed in the ArchiCareer firm directory. View the firm profile and discover its work on ArchiCareer.`
        : `${firm.name} is listed in the ArchiCareer firm directory for architecture and the built environment in Nigeria. View the firm profile on ArchiCareer.`;
    return pageMetadata({
        title: `${firm.name} — Architecture Firm Profile`,
        description,
        path: `/firms/${firm.slug}`,
        image: firm.logo_url,
        imageAlt: `${firm.name} logo`,
    });
}

export default async function FirmDetailPage({ params }: PageProps) {
    const { slug } = await params;
    if (!slug) {
        notFound();
    }

    const { data: firm } = await getFirmBySlug(slug);
    if (!firm) notFound();

    const firmUrl = absoluteUrl(`/firms/${firm.slug}`);
    const firmSchema = jsonLdGraph([
        {
            "@type": "Organization",
            "@id": `${firmUrl}#organization`,
            name: firm.name,
            url: firmUrl,
            logo: firm.logo_url ? { "@type": "ImageObject", url: firm.logo_url } : undefined,
            description: firm.verified
                ? `${firm.name} is a verified architecture practice listed in the ArchiCareer firm directory.`
                : `${firm.name} is listed in the ArchiCareer firm directory.`,
            isPartOf: { "@type": "WebSite", "@id": `${absoluteUrl("/")}#website`, name: "Archicareer", url: absoluteUrl("/") },
        },
        breadcrumbNode([
            { name: "Home", path: "/" },
            { name: firm.name, path: `/firms/${firm.slug}` },
        ]),
    ]);

    return (
        <div className={editorial.page}>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(firmSchema) }} />
            <main className={styles.profileShell}>
                <div className={editorial.container}>
                    <ProfileIdentity
                        name={firm.name}
                        avatar={{ id: firm.id, slug: firm.slug, name: firm.name, avatar_url: firm.logo_url }}
                        eyebrow="Firm directory"
                        title="Architecture practice"
                        intro="A firm listed in the ArchiCareer directory."
                        badges={firm.verified
                            ? <span className={`${styles.badge} ${styles.badgeVerified}`}>Verified firm</span>
                            : undefined}
                        actions={<Pill href="/discover" variant="ink" flat>Explore the directory</Pill>}
                    />
                </div>

                <div className={editorial.container}>
                    <section className={styles.section}>
                        <SectionHeading eyebrow="Listing" title="Firm information" />
                        <div className={styles.emptyState}>
                            <p>This firm has not published a full profile yet. Its projects, people and contact details will appear here once the practice completes its listing.</p>
                            <Pill href="/discover" variant="quiet" size="small">Browse other profiles</Pill>
                        </div>
                    </section>
                </div>
            </main>

            <MarketingFooter />
        </div>
    );
}
