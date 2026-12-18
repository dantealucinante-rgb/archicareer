import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/server";
import type { JobPayType, JobType } from "@/types";

export const MIN_LANDING_ITEMS = 3;
const LANDING_LIMIT = 24;

export type LandingSlug =
    | "architecture-jobs-in-nigeria"
    | "architecture-internships-in-nigeria"
    | "architecture-opportunities"
    | "architecture-firms-in-nigeria"
    | "architects-in-nigeria"
    | "architecture-students-in-nigeria"
    | "architecture-portfolios"
    | "architecture-projects-in-nigeria"
    | "built-environment-professionals";

export type LandingFaq = { question: string; answer: string };

export interface LandingDefinition {
    slug: LandingSlug;
    title: string;
    description: string;
    h1: string;
    eyebrow: string;
    intro: string[];
    listHeading: string;
    listNote: string;
    faq: LandingFaq[];
    related: LandingSlug[];
}

export const LANDING_DEFINITIONS: LandingDefinition[] = [
    {
        slug: "architecture-jobs-in-nigeria",
        title: "Architecture Jobs in Nigeria",
        description: "Browse current architecture jobs in Nigeria from studios, practices and organisations. See live roles, locations and employment details, and apply through ArchiCareer.",
        h1: "Architecture jobs in Nigeria",
        eyebrow: "Jobs board",
        intro: [
            "This page collects open architecture jobs posted on ArchiCareer by studios, practices and organisations. Every listing below is a live opportunity with its location and employment details shown.",
            "Use it to scan current roles, open the full listing for responsibilities and application details, or visit the full jobs board to filter by location, pay and opportunity type.",
        ],
        listHeading: "Open architecture jobs",
        listNote: "Live listings from the ArchiCareer jobs board. Closed listings are removed from this page.",
        faq: [
            {
                question: "How do I apply for architecture jobs listed on ArchiCareer?",
                answer: "Open a listing to read the full description, then use the apply button on the listing or the external application link the organisation provided. You will need an ArchiCareer account to apply through the site.",
            },
            {
                question: "Can firms post architecture jobs on ArchiCareer?",
                answer: "Yes. Studios, firms and organisations can create an account and post job listings. Open listings appear on the jobs board and on this page.",
            },
        ],
        related: ["architecture-internships-in-nigeria", "architecture-opportunities", "architects-in-nigeria"],
    },
    {
        slug: "architecture-internships-in-nigeria",
        title: "Architecture Internships in Nigeria",
        description: "Find architecture internships in Nigeria posted by studios and practices. See current internship openings, locations and how to apply on ArchiCareer.",
        h1: "Architecture internships in Nigeria",
        eyebrow: "Internships",
        intro: [
            "Architecture internships are one of the most direct ways for students and early-career designers to learn how a studio works. This page lists current internship openings shared on ArchiCareer.",
            "Each listing shows the organisation, location and pay status. Open a listing for the full description and application details, or read our guide to preparing an internship application.",
        ],
        listHeading: "Open architecture internships",
        listNote: "Current internship listings posted on ArchiCareer. Listings close when the organisation closes the role.",
        faq: [
            {
                question: "What should I prepare before applying for an architecture internship?",
                answer: "Prepare a short portfolio of your strongest projects, a one-page CV and links to your public profile. A brief note explaining why you are interested in that practice helps too. Our internship guide covers each step.",
            },
            {
                question: "Do architecture internships on ArchiCareer show whether they are paid?",
                answer: "Yes. Listings show the pay status the organisation selected: paid, unpaid or pay not disclosed. If details are unclear, ask the organisation before accepting a placement.",
            },
        ],
        related: ["architecture-jobs-in-nigeria", "architecture-students-in-nigeria", "architecture-opportunities"],
    },
    {
        slug: "architecture-opportunities",
        title: "Architecture Opportunities in Nigeria",
        description: "Explore architecture and built-environment opportunities in Nigeria, including jobs, internships and competitions shared by studios and organisations on ArchiCareer.",
        h1: "Architecture and built-environment opportunities",
        eyebrow: "Opportunities",
        intro: [
            "Opportunities in the built environment take several forms: full-time roles, internships and design competitions. This page brings all open opportunities currently listed on ArchiCareer together.",
            "Use the jobs board filters if you want to narrow the list by type, location, pay status or keyword.",
        ],
        listHeading: "All open opportunities",
        listNote: "Jobs, internships and competitions currently open on the ArchiCareer jobs board.",
        faq: [
            {
                question: "What types of opportunities are listed?",
                answer: "ArchiCareer lists jobs, internships and competitions posted by architecture practices, firms and related organisations. Each listing includes its type, location and pay status.",
            },
            {
                question: "How current is this page?",
                answer: "The page reads live listings each time it is loaded, so closed listings and removed content do not appear. The XML sitemap is refreshed periodically.",
            },
        ],
        related: ["architecture-jobs-in-nigeria", "architecture-internships-in-nigeria", "architecture-projects-in-nigeria"],
    },
    {
        slug: "architecture-firms-in-nigeria",
        title: "Architecture Firms in Nigeria",
        description: "Browse architecture firms and practices listed on ArchiCareer, a professional network for Nigeria's architecture and built-environment industry.",
        h1: "Architecture firms in Nigeria",
        eyebrow: "Firm directory",
        intro: [
            "ArchiCareer's firm directory lists architecture practices and related organisations that have created a public presence on the platform.",
            "Firm listings grow as practices complete their profiles. Each firm page shows the information the practice has published, and verified listings are marked as verified.",
        ],
        listHeading: "Firms in the directory",
        listNote: "Public firm listings on ArchiCareer. Profile details are published by the firms themselves.",
        faq: [
            {
                question: "How does an architecture firm join ArchiCareer?",
                answer: "Firms can create a practice account, complete their organisation profile and publish projects and job listings. Verification is available for firms that complete the listing.",
            },
            {
                question: "Can I find individual architects as well as firms?",
                answer: "Yes. Public architect and professional profiles are listed on the Discover page and in the architecture professionals directory.",
            },
        ],
        related: ["architects-in-nigeria", "architecture-jobs-in-nigeria", "architecture-portfolios"],
    },
    {
        slug: "architects-in-nigeria",
        title: "Architects in Nigeria — Profiles and Portfolios",
        description: "Discover architects and architecture professionals on ArchiCareer. Explore public profiles, specialisms, locations and published project portfolios.",
        h1: "Architects in Nigeria",
        eyebrow: "Professional directory",
        intro: [
            "Meet architects and architecture professionals who publish their profiles and project work on ArchiCareer. Each profile shows the professional title, location and background the member has chosen to share.",
            "Open a profile to see their published projects, areas of expertise and contact links. Use the Discover page to search across people and projects by keyword or category.",
        ],
        listHeading: "Architect profiles",
        listNote: "Public, search-indexable profiles of members registered as architects. Locations are shown where provided.",
        faq: [
            {
                question: "How do I create an architect profile on ArchiCareer?",
                answer: "Create a professional account, complete your profile details and publish projects. Profiles can be kept out of search results from account settings if you prefer.",
            },
            {
                question: "What information appears on a public architect profile?",
                answer: "Public profiles show the name, professional title, biography, location, skills, education and experience the member has added, plus any published projects and public contact links.",
            },
        ],
        related: ["architecture-portfolios", "architecture-firms-in-nigeria", "architecture-students-in-nigeria"],
    },
    {
        slug: "architecture-students-in-nigeria",
        title: "Architecture Students in Nigeria",
        description: "Browse architecture students on ArchiCareer. Explore public student profiles, schools, skills and published studio projects.",
        h1: "Architecture students in Nigeria",
        eyebrow: "Student directory",
        intro: [
            "Architecture students use ArchiCareer to publish studio work, build a public portfolio and connect with practices before they graduate.",
            "This page lists public student profiles on the platform. Open a profile to see the projects and details each student has chosen to share.",
        ],
        listHeading: "Architecture student profiles",
        listNote: "Public, search-indexable student profiles. Schools and locations are shown where provided.",
        faq: [
            {
                question: "Is ArchiCareer free for architecture students?",
                answer: "You can create a profile and publish your work as a student. Membership and portfolio space options are described on the pricing page.",
            },
            {
                question: "Why publish student projects on ArchiCareer?",
                answer: "A public profile gives you a shareable link for internships and applications, and makes your studio work discoverable by studios and other students.",
            },
        ],
        related: ["architecture-portfolios", "architecture-internships-in-nigeria", "architects-in-nigeria"],
    },
    {
        slug: "architecture-portfolios",
        title: "Architecture Portfolios — Project Galleries",
        description: "Explore architecture portfolios on ArchiCareer. Browse public profiles that publish project galleries, process work and design descriptions.",
        h1: "Architecture portfolios",
        eyebrow: "Portfolios",
        intro: [
            "A portfolio is where architectural thinking becomes visible. This page highlights ArchiCareer members who have published project work on their public profiles.",
            "Open a profile to browse its full project gallery, or explore individual projects to see descriptions, images and the people behind them.",
        ],
        listHeading: "Members with published portfolios",
        listNote: "Public profiles with at least one published project on ArchiCareer.",
        faq: [
            {
                question: "How do I publish an architecture portfolio on ArchiCareer?",
                answer: "Add projects from your profile dashboard with images, descriptions, project type and tools used, then publish them. Published projects appear on your public profile and in Discover.",
            },
            {
                question: "Can I keep some projects private?",
                answer: "Yes. Projects start as drafts until you publish them, so you can prepare work and choose what appears publicly.",
            },
        ],
        related: ["architecture-projects-in-nigeria", "architecture-students-in-nigeria", "architects-in-nigeria"],
    },
    {
        slug: "architecture-projects-in-nigeria",
        title: "Architecture Projects in Nigeria",
        description: "Browse architecture and design projects published on ArchiCareer, including residential, commercial, institutional, interior, landscape and academic work.",
        h1: "Architecture projects in Nigeria",
        eyebrow: "Projects",
        intro: [
            "Explore individual architecture, interior, landscape and urban design projects published by members of the ArchiCareer community.",
            "Each project page includes the project type, description, images and credits for the creator, together with links to their other work.",
        ],
        listHeading: "Published projects",
        listNote: "Publicly published projects from search-indexable profiles. Locations and years are shown where provided.",
        faq: [
            {
                question: "What kinds of projects are published on ArchiCareer?",
                answer: "Members publish residential, commercial, institutional, interior, landscape, urban design, competition and academic studio projects. Categories and project types are set by the creator when publishing.",
            },
            {
                question: "How do I share a project from ArchiCareer?",
                answer: "Every published project has its own public page with social sharing metadata, so the link previews with the project title, description and cover image when shared.",
            },
        ],
        related: ["architecture-portfolios", "architects-in-nigeria", "architecture-firms-in-nigeria"],
    },
    {
        slug: "built-environment-professionals",
        title: "Built Environment Professionals on ArchiCareer",
        description: "Explore public profiles of built-environment professionals on ArchiCareer, including architects, designers, students, practices and businesses.",
        h1: "Built-environment professionals",
        eyebrow: "Community directory",
        intro: [
            "The built environment is shaped by people across many disciplines — architecture, interiors, landscape, engineering, construction, urban design, visualisation and more.",
            "This directory lists public ArchiCareer profiles across account types so you can find the people and practices whose work you want to follow.",
        ],
        listHeading: "Public professional profiles",
        listNote: "Search-indexable profiles on ArchiCareer. Members can opt out of search indexing from their account settings.",
        faq: [
            {
                question: "Who can join ArchiCareer?",
                answer: "ArchiCareer is built for students, professionals, architecture firms and businesses working across the built environment.",
            },
            {
                question: "How do I make my profile private?",
                answer: "Members can turn off search indexing in account settings. Profiles that are not search-indexable are left out of this directory, the sitemap and search engine results.",
            },
        ],
        related: ["architects-in-nigeria", "architecture-students-in-nigeria", "architecture-firms-in-nigeria"],
    },
];

export function getLandingDefinition(slug: string): LandingDefinition | null {
    return LANDING_DEFINITIONS.find((definition) => definition.slug === slug) ?? null;
}

/* ---------- Data ---------- */

export interface LandingJob {
    id: string;
    title: string;
    firm_name: string;
    type: JobType;
    location: string;
    pay_type: JobPayType;
    created_at: string;
}

export interface LandingProfile {
    id: string;
    name: string;
    slug: string;
    role: string;
    account_type: string;
    school_or_firm: string | null;
    bio: string | null;
    location: string | null;
    professional_title: string | null;
    avatar_url: string | null;
}

export interface LandingProject {
    id: string;
    title: string;
    description: string | null;
    category: string;
    project_type: string;
    year: number | null;
    location: string | null;
    ownerName: string;
    ownerSlug: string;
    coverUrl: string | null;
}

export interface LandingFirm {
    id: string;
    name: string;
    slug: string;
    logo_url: string | null;
    verified: boolean;
}

export type LandingData =
    | { kind: "jobs"; items: LandingJob[]; total: number }
    | { kind: "profiles"; items: LandingProfile[]; total: number }
    | { kind: "projects"; items: LandingProject[]; total: number }
    | { kind: "firms"; items: LandingFirm[]; total: number };

const PROFILE_LANDING_FIELDS = "id, name, slug, role, account_type, school_or_firm, bio, location, professional_title, avatar_url";

async function getJobsData(options: { type?: JobType } = {}): Promise<LandingData> {
    const supabase = createPublicClient();
    let query = supabase
        .from("job_listings")
        .select("id, title, firm_name, type, location, pay_type, created_at", { count: "exact" })
        .eq("status", "open")
        .eq("moderation_status", "active");
    if (options.type) query = query.eq("type", options.type);
    const { data, error, count } = await query.order("created_at", { ascending: false }).limit(LANDING_LIMIT);
    if (error) throw new Error(error.message);
    return { kind: "jobs", items: (data ?? []) as LandingJob[], total: count ?? data?.length ?? 0 };
}

async function getProfilesData(options: { role?: "architect" | "student" } = {}): Promise<LandingData> {
    const supabase = createPublicClient();
    let query = supabase
        .from("profiles")
        .select(PROFILE_LANDING_FIELDS, { count: "exact" })
        .eq("search_indexable", true)
        .eq("account_status", "active");
    if (options.role) query = query.eq("role", options.role);
    const { data, error, count } = await query.order("updated_at", { ascending: false }).limit(LANDING_LIMIT);
    if (error) throw new Error(error.message);
    return { kind: "profiles", items: (data ?? []) as LandingProfile[], total: count ?? data?.length ?? 0 };
}

type ProjectRow = {
    id: string;
    title: string;
    description: string | null;
    category: string;
    project_type: string;
    year: number | null;
    location: string | null;
    profiles: { name?: string; slug?: string } | Array<{ name?: string; slug?: string }> | null;
};

async function getProjectsData(): Promise<LandingData> {
    const supabase = createPublicClient();
    const { data, error, count } = await supabase
        .from("portfolio_items")
        .select("id, title, description, category, project_type, year, location, profiles!inner(name, slug, search_indexable, account_status)", { count: "exact" })
        .eq("moderation_status", "active")
        .eq("is_published", true)
        .eq("profiles.search_indexable", true)
        .eq("profiles.account_status", "active")
        .order("updated_at", { ascending: false })
        .limit(LANDING_LIMIT);
    if (error) throw new Error(error.message);
    const rows = (data ?? []) as unknown as ProjectRow[];
    const ids = rows.map((row) => row.id);
    const coverByProject = new Map<string, string>();
    if (ids.length > 0) {
        const { data: images } = await supabase
            .from("portfolio_item_images")
            .select("portfolio_item_id, image_url, display_order, kind")
            .in("portfolio_item_id", ids)
            .order("display_order", { ascending: true });
        for (const image of images ?? []) {
            if ((image.kind ?? "image") !== "image") continue;
            if (!coverByProject.has(image.portfolio_item_id)) coverByProject.set(image.portfolio_item_id, image.image_url);
        }
    }
    const items: LandingProject[] = rows.flatMap((row) => {
        const relation = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
        if (!relation?.slug || !relation?.name) return [];
        return [{
            id: row.id,
            title: row.title,
            description: row.description,
            category: row.category,
            project_type: row.project_type,
            year: row.year,
            location: row.location,
            ownerName: relation.name,
            ownerSlug: relation.slug,
            coverUrl: coverByProject.get(row.id) ?? null,
        }];
    });
    return { kind: "projects", items, total: count ?? items.length };
}

/** Profiles that have at least one published project. */
async function getPortfolioProfilesData(): Promise<LandingData> {
    const supabase = createPublicClient();
    const { data, error } = await supabase
        .from("portfolio_items")
        .select("profile_id, created_at, profiles!inner(id, name, slug, role, account_type, school_or_firm, bio, location, professional_title, avatar_url, search_indexable, account_status)")
        .eq("moderation_status", "active")
        .eq("is_published", true)
        .eq("profiles.search_indexable", true)
        .eq("profiles.account_status", "active")
        .order("updated_at", { ascending: false })
        .limit(120);
    if (error) throw new Error(error.message);
    const seen = new Set<string>();
    const items: LandingProfile[] = [];
    for (const row of (data ?? []) as unknown as Array<{ profiles: LandingProfile | LandingProfile[] | null }>) {
        const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
        if (!profile?.slug || seen.has(profile.slug)) continue;
        seen.add(profile.slug);
        items.push({
            id: profile.id,
            name: profile.name,
            slug: profile.slug,
            role: profile.role,
            account_type: profile.account_type,
            school_or_firm: profile.school_or_firm,
            bio: profile.bio,
            location: profile.location,
            professional_title: profile.professional_title,
            avatar_url: profile.avatar_url,
        });
        if (items.length >= LANDING_LIMIT) break;
    }
    return { kind: "profiles", items, total: items.length };
}

async function getFirmsData(): Promise<LandingData> {
    const supabase = createPublicClient();
    const { data, error, count } = await supabase
        .from("firms")
        .select("id, name, slug, logo_url, verified", { count: "exact" })
        .order("verified", { ascending: false })
        .order("name", { ascending: true })
        .limit(LANDING_LIMIT);
    if (error) throw new Error(error.message);
    return { kind: "firms", items: (data ?? []) as LandingFirm[], total: count ?? data?.length ?? 0 };
}

export async function getLandingData(slug: LandingSlug): Promise<LandingData> {
    switch (slug) {
        case "architecture-jobs-in-nigeria": return getJobsData({ type: "job" });
        case "architecture-internships-in-nigeria": return getJobsData({ type: "internship" });
        case "architecture-opportunities": return getJobsData();
        case "architecture-firms-in-nigeria": return getFirmsData();
        case "architects-in-nigeria": return getProfilesData({ role: "architect" });
        case "architecture-students-in-nigeria": return getProfilesData({ role: "student" });
        case "architecture-portfolios": return getPortfolioProfilesData();
        case "architecture-projects-in-nigeria": return getProjectsData();
        case "built-environment-professionals": return getProfilesData();
    }
}

export function hasEnoughLandingData(data: LandingData): boolean {
    return data.items.length >= MIN_LANDING_ITEMS;
}

export const getLandingPage = cache(async function getLandingPage(slug: string): Promise<{ definition: LandingDefinition; data: LandingData } | null> {
    const definition = getLandingDefinition(slug);
    if (!definition) return null;
    try {
        const data = await getLandingData(definition.slug);
        if (!hasEnoughLandingData(data)) return null;
        return { definition, data };
    } catch (error) {
        console.error("[seo-landings] Unable to load landing page data:", error);
        return null;
    }
});

/** Landing pages that currently have enough real data to be indexed and listed. */
export async function getLiveLandingDefinitions(): Promise<LandingDefinition[]> {
    const results = await Promise.all(LANDING_DEFINITIONS.map(async (definition) => {
        try {
            const data = await getLandingData(definition.slug);
            return hasEnoughLandingData(data) ? definition : null;
        } catch {
            return null;
        }
    }));
    return results.filter((definition): definition is LandingDefinition => definition !== null);
}
