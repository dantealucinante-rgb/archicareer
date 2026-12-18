import Image from "next/image";
import Link from "next/link";
import { MarketingFooter, MarketingHeader } from "@/app/components/MarketingChrome";
import { RESOURCES } from "@/lib/resources";
import { absoluteUrl, safeJsonLd } from "@/lib/seo";
import {
    getLandingData,
    getLandingDefinition,
    hasEnoughLandingData,
    type LandingData,
    type LandingDefinition,
    type LandingFirm,
    type LandingJob,
    type LandingProfile,
    type LandingProject,
} from "@/lib/seo-landings";
import { breadcrumbNode, jsonLdGraph, projectTypeLabel, webPageNode } from "@/lib/structured-data";
import landing from "@/app/(marketing)/landing.module.css";
import styles from "./seo.module.css";

function formatDate(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function payLabel(value: LandingJob["pay_type"]): string {
    return value === "paid" ? "Paid" : value === "unpaid" ? "Unpaid" : "Pay not disclosed";
}

function jobTypeLabel(value: LandingJob["type"]): string {
    return value === "internship" ? "Internship" : value === "competition" ? "Competition" : "Job";
}

function initials(name: string): string {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("") || "AC";
}

function itemHref(data: LandingData, item: LandingData["items"][number]): string {
    if (data.kind === "jobs") return `/jobs/${(item as LandingJob).id}`;
    if (data.kind === "profiles") return `/p/${(item as LandingProfile).slug}`;
    if (data.kind === "projects") {
        const project = item as LandingProject;
        return `/p/${project.ownerSlug}/projects/${project.id}`;
    }
    return `/firms/${(item as LandingFirm).slug}`;
}

function itemName(data: LandingData, item: LandingData["items"][number]): string {
    if (data.kind === "jobs") {
        const job = item as LandingJob;
        return `${job.title} at ${job.firm_name}`;
    }
    if (data.kind === "profiles") return (item as LandingProfile).name;
    if (data.kind === "projects") return (item as LandingProject).title;
    return (item as LandingFirm).name;
}

function JobsList({ items }: { items: LandingJob[] }) {
    return <div className={styles.rowList}>
        {items.map((job) => <article key={job.id} className={styles.jobRow}>
            <div className={styles.jobMain}>
                <h3 className={styles.rowTitle}><Link href={`/jobs/${job.id}`}>{job.title}</Link></h3>
                <p className={styles.rowSub}>{job.firm_name}</p>
            </div>
            <p className={styles.rowMeta}>
                <span>{job.location}</span>
                <span>{jobTypeLabel(job.type)} · {payLabel(job.pay_type)}</span>
                {formatDate(job.created_at) && <span>Posted {formatDate(job.created_at)}</span>}
            </p>
            <Link href={`/jobs/${job.id}`} className={`${landing.pillButton} ${styles.rowAction}`}>View opportunity</Link>
        </article>)}
    </div>;
}

function ProfilesList({ items }: { items: LandingProfile[] }) {
    return <div className={styles.cardGrid}>
        {items.map((profile) => <article key={profile.id} className={styles.profileCard}>
            <div className={styles.profileHead}>
                <span className={styles.avatar} aria-hidden="true">
                    {profile.avatar_url
                        ? <Image src={profile.avatar_url} alt="" fill sizes="56px" />
                        : initials(profile.name)}
                </span>
                <div>
                    <h3 className={styles.cardTitle}><Link href={`/p/${profile.slug}`}>{profile.name}</Link></h3>
                    <p className={styles.rowSub}>{profile.professional_title || (profile.role === "student" ? "Architecture student" : profile.role === "architect" ? "Architect" : "Built environment professional")}</p>
                </div>
            </div>
            {(profile.school_or_firm || profile.location) && <p className={styles.rowMeta}>
                {profile.school_or_firm && <span>{profile.school_or_firm}</span>}
                {profile.location && <span>{profile.location}</span>}
            </p>}
            {profile.bio && <p className={styles.bioSnippet}>{profile.bio}</p>}
            <Link href={`/p/${profile.slug}`} className={styles.cardLink}>View profile <span aria-hidden="true">→</span></Link>
        </article>)}
    </div>;
}

function ProjectsList({ items }: { items: LandingProject[] }) {
    return <div className={styles.projectGrid}>
        {items.map((project) => <article key={project.id} className={styles.projectCard}>
            <Link href={`/p/${project.ownerSlug}/projects/${project.id}`} className={styles.projectImage} aria-label={`Open ${project.title}`}>
                {project.coverUrl
                    ? <Image src={project.coverUrl} alt={`${project.title} — ${projectTypeLabel(project.project_type)} project by ${project.ownerName}`} fill sizes="(max-width: 700px) 100vw, (max-width: 1000px) 50vw, 33vw" />
                    : <span className={styles.projectFallback}>{projectTypeLabel(project.project_type)}</span>}
            </Link>
            <div className={styles.projectCopy}>
                <h3 className={styles.cardTitle}><Link href={`/p/${project.ownerSlug}/projects/${project.id}`}>{project.title}</Link></h3>
                <p className={styles.rowSub}>{projectTypeLabel(project.project_type)}{project.year ? ` · ${project.year}` : ""}{project.location ? ` · ${project.location}` : ""}</p>
                {project.description && <p className={styles.bioSnippet}>{project.description}</p>}
                <p className={styles.rowMeta}><span>By <Link href={`/p/${project.ownerSlug}`} className={styles.inlineLink}>{project.ownerName}</Link></span></p>
            </div>
        </article>)}
    </div>;
}

function FirmsList({ items }: { items: LandingFirm[] }) {
    return <div className={styles.cardGrid}>
        {items.map((firm) => <article key={firm.id} className={styles.profileCard}>
            <div className={styles.profileHead}>
                <span className={styles.avatar} aria-hidden="true">
                    {firm.logo_url ? <Image src={firm.logo_url} alt="" fill sizes="56px" /> : initials(firm.name)}
                </span>
                <div>
                    <h3 className={styles.cardTitle}><Link href={`/firms/${firm.slug}`}>{firm.name}</Link></h3>
                    <p className={styles.rowSub}>Architecture practice{firm.verified ? " · Verified" : ""}</p>
                </div>
            </div>
            <Link href={`/firms/${firm.slug}`} className={styles.cardLink}>View firm profile <span aria-hidden="true">→</span></Link>
        </article>)}
    </div>;
}

function DataList({ data }: { data: LandingData }) {
    if (data.kind === "jobs") return <JobsList items={data.items} />;
    if (data.kind === "profiles") return <ProfilesList items={data.items} />;
    if (data.kind === "projects") return <ProjectsList items={data.items} />;
    return <FirmsList items={data.items} />;
}

export default async function LandingView({ definition, data }: { definition: LandingDefinition; data: LandingData }) {
    const path = `/${definition.slug}`;
    const url = absoluteUrl(path);
    const related = (await Promise.all(definition.related.map(async (slug) => {
        if (slug === definition.slug) return null;
        const candidate = getLandingDefinition(slug);
        if (!candidate) return null;
        try {
            return hasEnoughLandingData(await getLandingData(candidate.slug)) ? candidate : null;
        } catch {
            return null;
        }
    }))).filter((item): item is LandingDefinition => item !== null);
    const guides = RESOURCES.slice(0, 3);
    const shown = data.items.length;
    const total = Math.max(data.total, shown);

    const schema = jsonLdGraph([
        webPageNode({ path, name: definition.title, description: definition.description, type: "CollectionPage" }),
        {
            "@type": "ItemList",
            "@id": `${url}#list`,
            name: definition.listHeading,
            numberOfItems: shown,
            itemListElement: data.items.map((item, index) => ({
                "@type": "ListItem",
                position: index + 1,
                url: absoluteUrl(itemHref(data, item)),
                name: itemName(data, item),
            })),
        },
        breadcrumbNode([
            { name: "Home", path: "/" },
            { name: definition.h1, path },
        ]),
        {
            "@type": "FAQPage",
            "@id": `${url}#faq`,
            mainEntity: definition.faq.map((entry) => ({
                "@type": "Question",
                name: entry.question,
                acceptedAnswer: { "@type": "Answer", text: entry.answer },
            })),
        },
    ]);

    return <div className={landing.landingPage}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(schema) }} />
        <MarketingHeader />
        <main id="main-content" className={styles.page}>
            <section className={styles.hero} aria-labelledby="landing-title">
                <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
                    <Link href="/">Home</Link>
                    <span aria-hidden="true">/</span>
                    <span>{definition.h1}</span>
                </nav>
                <p className={styles.eyebrow}>{definition.eyebrow} / ArchiCareer</p>
                <h1 id="landing-title" className={styles.title}>{definition.h1}</h1>
                {definition.intro.map((paragraph) => <p key={paragraph} className={styles.lede}>{paragraph}</p>)}
                <div className={styles.heroActions}>
                    <Link href="/discover" className={`${landing.pillButton} ${styles.primary}`}>Explore Discover</Link>
                    <Link href="/jobs" className={`${landing.pillButton} ${styles.secondary}`}>Browse all opportunities</Link>
                </div>
            </section>

            <section className={styles.listing} aria-labelledby="landing-list-title">
                <div className={styles.listingHead}>
                    <div>
                        <h2 id="landing-list-title" className={styles.sectionTitle}>{definition.listHeading}</h2>
                        <p className={styles.listNote}>{definition.listNote}</p>
                    </div>
                    <p className={styles.count} aria-live="polite">
                        Showing {shown} of {total}
                    </p>
                </div>
                <DataList data={data} />
            </section>

            <section className={styles.faq} aria-labelledby="landing-faq-title">
                <h2 id="landing-faq-title" className={styles.sectionTitle}>Questions people ask</h2>
                <div className={styles.faqList}>
                    {definition.faq.map((entry) => <div key={entry.question} className={styles.faqItem}>
                        <h3>{entry.question}</h3>
                        <p>{entry.answer}</p>
                    </div>)}
                </div>
            </section>

            <section className={styles.explore} aria-labelledby="landing-explore-title">
                <h2 id="landing-explore-title" className={styles.sectionTitle}>Keep exploring</h2>
                <div className={styles.linkColumns}>
                    {related.length > 0 && <div>
                        <h3 className={styles.linkHeading}>Directories and opportunities</h3>
                        <ul className={styles.linkList}>
                            {related.map((item) => <li key={item.slug}><Link href={`/${item.slug}`}>{item.h1}</Link></li>)}
                            <li><Link href="/discover">Discover projects and people</Link></li>
                            <li><Link href="/jobs">Architecture jobs board</Link></li>
                        </ul>
                    </div>}
                    <div>
                        <h3 className={styles.linkHeading}>Career guides</h3>
                        <ul className={styles.linkList}>
                            {guides.map((guide) => <li key={guide.slug}><Link href={`/resources/${guide.slug}`}>{guide.seoTitle}</Link></li>)}
                            <li><Link href="/resources">All guides</Link></li>
                        </ul>
                    </div>
                </div>
            </section>
        </main>
        <MarketingFooter />
    </div>;
}
