import type { PortfolioItem, PortfolioSettings, PortfolioTemplateId, Profile } from "@/types";

export interface PortfolioDocumentAsset {
    url: string;
    kind: "image" | "document";
}

export interface PortfolioDocumentProject {
    id: string;
    title: string;
    description: string | null;
    category: string;
    projectType: string;
    role: string;
    teamContribution: string | null;
    softwareUsed: string[];
    year: number | null;
    location: string | null;
    processNote: string | null;
    cover: PortfolioDocumentAsset | null;
    images: PortfolioDocumentAsset[];
}

export interface PortfolioDocumentData {
    slug: string;
    profile: {
        name: string;
        headline: string | null;
        bio: string | null;
        location: string | null;
        avatarUrl: string | null;
        skills: string[];
        instagramUrl: string | null;
        linkedinUrl: string | null;
        websiteUrl: string | null;
        education: NonNullable<Profile["details"]["education"]>;
        experience: NonNullable<Profile["details"]["experience"]>;
        expertise: string[];
    };
    projects: PortfolioDocumentProject[];
    settings: {
        template: PortfolioTemplateId;
        published: boolean;
        sectionVisibility: PortfolioSettings["section_visibility"];
        accentColor: string | null;
    };
    isOwner: boolean;
}

const LABELS: Record<string, string> = {
    residential: "Residential", commercial: "Commercial", institutional: "Institutional",
    landscape: "Landscape", interior: "Interior", urban: "Urban", academic: "Academic", other: "Other",
    urban_design: "Urban design", competition: "Competition", academic_studio: "Academic studio",
};

export function portfolioTypeLabel(value: string): string {
    return LABELS[value] ?? value;
}

/**
 * Compiles profile + projects + settings into the single presentation
 * structure every template renders. Projects keep their identity — the same
 * data feeds the public page and the live editor preview, so switching
 * templates never copies or loses anything.
 */
export function buildPortfolioDocument(input: {
    profile: Profile;
    projects: PortfolioItem[];
    settings: PortfolioSettings;
    isOwner: boolean;
}): PortfolioDocumentData {
    const { profile, projects, settings, isOwner } = input;
    return {
        slug: profile.slug,
        profile: {
            name: profile.name,
            headline: profile.professional_title ?? profile.details.experience?.[0]?.role ?? null,
            bio: profile.bio,
            location: profile.location,
            avatarUrl: profile.avatar_url,
            skills: profile.software_proficiency ?? [],
            instagramUrl: profile.instagram_url,
            linkedinUrl: profile.linkedin_url,
            websiteUrl: profile.personal_site_url,
            education: profile.details.education ?? [],
            experience: profile.details.experience ?? [],
            expertise: profile.details.expertise ?? [],
        },
        projects: projects.map((item) => {
            const images = item.images.map((image) => ({ url: image.image_url, kind: (image.kind ?? "image") as "image" | "document" }));
            return {
                id: item.id,
                title: item.title,
                description: item.description,
                category: portfolioTypeLabel(item.category),
                projectType: portfolioTypeLabel(item.project_type),
                role: item.role === "team" ? "Team project" : "Individual",
                teamContribution: item.team_contribution,
                softwareUsed: item.software_used ?? [],
                year: item.year,
                location: item.location,
                processNote: item.process_note,
                cover: images.find((image) => image.kind === "image") ?? images[0] ?? null,
                images,
            };
        }),
        settings: {
            template: settings.template,
            published: settings.published,
            sectionVisibility: settings.section_visibility,
            accentColor: settings.accent_color,
        },
        isOwner,
    };
}