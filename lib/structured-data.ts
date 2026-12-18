import type { JobListing, PortfolioItem, Profile } from "@/types";
import { SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/seo";

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const ORGANIZATION_SAME_AS = [
    "https://www.instagram.com/archicareer.com.ng",
    "https://www.linkedin.com/company/archicareer/",
    "https://x.com/archicareer",
];

const ROLE_TITLES: Record<Profile["role"], string> = {
    student: "Architecture student",
    architect: "Architect",
    firm: "Architecture practice",
};

const ACCOUNT_TITLES: Record<Profile["account_type"], string> = {
    student: "Architecture student",
    professional: "Built environment professional",
    firm: "Architecture firm",
    business: "Built environment business",
};

/** Turns any node list into a single JSON-LD graph that can be rendered safely. */
export function jsonLdGraph(nodes: unknown[]) {
    return { "@context": "https://schema.org", "@graph": nodes.filter(Boolean) };
}

export function organizationNode() {
    return {
        "@type": "Organization",
        "@id": ORGANIZATION_ID,
        name: SITE_NAME,
        url: absoluteUrl("/"),
        logo: {
            "@type": "ImageObject",
            url: absoluteUrl("/apple-icon.png"),
        },
        description: "ArchiCareer is a professional network and opportunity platform for architects, architecture students, firms, businesses and built-environment professionals in Nigeria.",
        email: "hello@archicareer.com.ng",
        sameAs: ORGANIZATION_SAME_AS,
        contactPoint: [{
            "@type": "ContactPoint",
            contactType: "customer support",
            email: "hello@archicareer.com.ng",
            availableLanguage: ["en"],
            areaServed: "NG",
        }],
    };
}

export function websiteNode() {
    return {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        name: SITE_NAME,
        url: absoluteUrl("/"),
        publisher: { "@id": ORGANIZATION_ID },
        inLanguage: "en-NG",
    };
}

export function webPageNode(input: { path: string; name: string; description: string; type?: string }) {
    const url = absoluteUrl(input.path);
    return {
        "@type": input.type ?? "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: input.name,
        description: input.description,
        isPartOf: { "@id": WEBSITE_ID },
        inLanguage: "en-NG",
    };
}

export function breadcrumbNode(items: Array<{ name: string; path: string }>) {
    return {
        "@type": "BreadcrumbList",
        itemListElement: items.map((item, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: item.name,
            item: absoluteUrl(item.path),
        })),
    };
}

export function absoluteHttpUrl(value: string | null | undefined): string | null {
    if (!value) return null;
    try {
        const url = new URL(value);
        return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
    } catch {
        return null;
    }
}

export function profileRoleTitle(profile: Pick<Profile, "professional_title" | "role" | "account_type">): string {
    return profile.professional_title?.trim() || ROLE_TITLES[profile.role] || ACCOUNT_TITLES[profile.account_type];
}

export function profileDisplayName(profile: Pick<Profile, "name" | "role" | "account_type">): string {
    return ROLE_TITLES[profile.role] || ACCOUNT_TITLES[profile.account_type];
}

export function profileSameAs(profile: Profile): string[] {
    const candidates = [
        profile.instagram_url,
        profile.linkedin_url,
        profile.personal_site_url,
        profile.external_portfolio_url,
        ...Object.values(profile.social_links ?? {}),
    ];
    return [...new Set(candidates.map(absoluteHttpUrl).filter((url): url is string => Boolean(url)))];
}

/** Person or Organization node built only from data the profile owner has made public. */
export function profileEntityNode(profile: Profile) {
    const url = absoluteUrl(`/p/${profile.slug}`);
    const details = profile.details ?? {};
    const isOrganisation = profile.account_type === "firm" || profile.account_type === "business";
    const sameAs = profileSameAs(profile);
    const expertise = [...new Set([
        ...(details.expertise ?? []),
        ...(profile.software_proficiency ?? []),
    ].map((value) => value.trim()).filter(Boolean))];

    if (isOrganisation) {
        return {
            "@type": "Organization",
            "@id": `${url}#organization`,
            name: profile.name,
            url,
            description: profile.bio ?? undefined,
            image: profile.avatar_url ?? undefined,
            address: profile.location ? { "@type": "PostalAddress", addressLocality: profile.location, addressCountry: "NG" } : undefined,
            sameAs: sameAs.length > 0 ? sameAs : undefined,
            knowsAbout: expertise.length > 0 ? expertise : undefined,
        };
    }

    const jobTitle = profileRoleTitle(profile);
    const education = (details.education ?? []).map((entry) => entry.institution).filter(Boolean);
    const experience = details.experience ?? [];
    const currentExperience = experience.find((entry) => entry.end_year === null) ?? experience[0];
    const worksFor = currentExperience?.organisation || profile.school_or_firm || null;

    return {
        "@type": "Person",
        "@id": `${url}#person`,
        name: profile.name,
        url,
        jobTitle,
        description: profile.bio ?? undefined,
        image: profile.avatar_url ?? undefined,
        address: profile.location ? { "@type": "PostalAddress", addressLocality: profile.location, addressCountry: "NG" } : undefined,
        sameAs: sameAs.length > 0 ? sameAs : undefined,
        knowsAbout: expertise.length > 0 ? expertise : undefined,
        alumniOf: education.length > 0 ? [...new Set(education)].map((name) => ({ "@type": "EducationalOrganization", name })) : undefined,
        worksFor: worksFor ? { "@type": "Organization", name: worksFor } : undefined,
    };
}

export function profilePageSchema(profile: Profile, options: { title: string; description: string }) {
    const url = absoluteUrl(`/p/${profile.slug}`);
    const entity = profileEntityNode(profile);
    return jsonLdGraph([
        {
            "@type": "ProfilePage",
            "@id": `${url}#profilepage`,
            url,
            name: options.title,
            description: options.description,
            isPartOf: { "@id": WEBSITE_ID },
            mainEntity: { "@id": entity["@id"] },
        },
        entity,
        breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "Discover", path: "/discover" },
            { name: profile.name, path: `/p/${profile.slug}` },
        ]),
    ]);
}

const PROJECT_LABELS: Record<string, string> = {
    residential: "Residential",
    commercial: "Commercial",
    institutional: "Institutional",
    landscape: "Landscape",
    interior: "Interior",
    urban: "Urban",
    urban_design: "Urban design",
    academic: "Academic",
    academic_studio: "Academic studio",
    competition: "Competition",
    other: "Other",
};

export function projectTypeLabel(value: string): string {
    return PROJECT_LABELS[value] ?? value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function projectPageSchema(project: PortfolioItem, owner: Profile) {
    const url = absoluteUrl(`/p/${owner.slug}/projects/${project.id}`);
    const isOrganisation = owner.account_type === "firm" || owner.account_type === "business";
    const images = project.images
        .filter((image) => (image.kind ?? "image") === "image")
        .map((image) => image.image_url);
    const keywords = [
        projectTypeLabel(project.project_type),
        projectTypeLabel(project.category),
        ...(project.software_used ?? []),
    ].filter(Boolean);

    return jsonLdGraph([
        {
            "@type": "CreativeWork",
            "@id": `${url}#creativework`,
            name: project.title,
            headline: project.title,
            description: project.description || project.process_note || `${projectTypeLabel(project.project_type)} project by ${owner.name}.`,
            url,
            mainEntityOfPage: { "@id": `${url}#webpage` },
            image: images.length > 0 ? images : undefined,
            creator: {
                "@type": isOrganisation ? "Organization" : "Person",
                name: owner.name,
                url: absoluteUrl(`/p/${owner.slug}`),
            },
            genre: projectTypeLabel(project.project_type),
            keywords: keywords.length > 0 ? keywords.join(", ") : undefined,
            dateCreated: project.year ? String(project.year) : undefined,
            locationCreated: project.location ? { "@type": "Place", name: project.location } : undefined,
            spatialCoverage: project.location ? { "@type": "Place", name: project.location } : undefined,
            isPartOf: { "@id": WEBSITE_ID },
            inLanguage: "en-NG",
        },
        {
            "@type": "WebPage",
            "@id": `${url}#webpage`,
            url,
            name: `${project.title} — ${projectTypeLabel(project.project_type)} project by ${owner.name}`,
            description: project.description ?? undefined,
            isPartOf: { "@id": WEBSITE_ID },
            primaryImageOfPage: images[0] ? { "@type": "ImageObject", url: images[0] } : undefined,
        },
        breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "Discover", path: "/discover" },
            { name: owner.name, path: `/p/${owner.slug}` },
            { name: project.title, path: `/p/${owner.slug}/projects/${project.id}` },
        ]),
    ]);
}

const EMPLOYMENT_TYPES: Record<JobListing["type"], string> = {
    internship: "INTERN",
    job: "FULL_TIME",
    competition: "OTHER",
};

function escapeHtml(value: string): string {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

export function descriptionToHtml(description: string): string {
    const blocks = description.split(/\n{2,}/).map((block) => block.trim()).filter(Boolean);
    if (blocks.length === 0) return "";
    return blocks.map((block) => `<p>${escapeHtml(block).replaceAll("\n", "<br>")}</p>`).join("");
}

/** Google's JobPosting rich result schema, built from the fields the listing actually provides. */
export function jobPostingNode(job: JobListing) {
    const url = absoluteUrl(`/jobs/${job.id}`);
    const description = descriptionToHtml(job.description) || `<p>${escapeHtml(`${job.title} at ${job.firm_name}.`)}</p>`;
    const datePosted = Number.isNaN(Date.parse(job.created_at)) ? job.created_at : new Date(job.created_at).toISOString();

    return {
        "@type": "JobPosting",
        "@id": `${url}#jobposting`,
        title: job.title,
        description,
        identifier: {
            "@type": "PropertyValue",
            propertyID: "ArchiCareer job listing",
            value: job.id,
        },
        datePosted,
        employmentType: EMPLOYMENT_TYPES[job.type],
        hiringOrganization: {
            "@type": "Organization",
            name: job.firm_name,
        },
        jobLocation: {
            "@type": "Place",
            address: {
                "@type": "PostalAddress",
                addressLocality: job.location,
                addressCountry: "NG",
            },
        },
        url,
        directApply: true,
    };
}

export function jobDetailSchema(job: JobListing) {
    const nodes: unknown[] = [
        webPageNode({
            path: `/jobs/${job.id}`,
            name: `${job.title} at ${job.firm_name}`,
            description: `${job.title} at ${job.firm_name} — ${job.type} opportunity in ${job.location}.`,
        }),
    ];
    // Competitions are opportunities but not employment, so they stay a WebPage
    // rather than being mislabelled as a JobPosting.
    if (job.type !== "competition") nodes.push(jobPostingNode(job));
    nodes.push(breadcrumbNode([
        { name: "Home", path: "/" },
        { name: "Jobs and opportunities", path: "/jobs" },
        { name: job.title, path: `/jobs/${job.id}` },
    ]));
    return jsonLdGraph(nodes);
}
