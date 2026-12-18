/**
 * Hand-written types matching the migration schema at supabase/migrations/.
 * TODO: Replace with generated types once the Supabase project is live:
 *   npx supabase gen types typescript --project-id <your-project-id> > types/supabase.ts
 * The generated file takes precedence over these interfaces.
 */

export type UserRole = "student" | "architect" | "firm";
export type AccountType = "student" | "professional" | "firm" | "business";

export type PortfolioCategory =
    | "residential"
    | "commercial"
    | "institutional"
    | "landscape"
    | "interior"
    | "urban"
    | "academic"
    | "other";

export type PortfolioProjectType =
    | "residential"
    | "commercial"
    | "institutional"
    | "urban_design"
    | "interior"
    | "landscape"
    | "competition"
    | "academic_studio";

export type PortfolioItemRole = "individual" | "team";
export type PortfolioItemStatus = "academic" | "professional";

export type JobType = "internship" | "job" | "competition";
export type JobPayType = "paid" | "unpaid" | "not_disclosed";

export type JobStatus = "open" | "closed";
export type ApplicationStatus = "new" | "reviewing" | "shortlisted" | "interview" | "declined" | "hired";

export interface EducationEntry {
    id: string;
    institution: string;
    qualification: string | null;
    discipline: string | null;
    start_year: number | null;
    end_year: number | null;
}

export interface ExperienceEntry {
    id: string;
    role: string;
    organisation: string;
    location: string | null;
    start_year: number | null;
    end_year: number | null;
    description: string | null;
}

export interface AffiliationEntry {
    id: string;
    organisation: string;
    role: string | null;
    url: string | null;
}

/**
 * Structured profile content stored in `profiles.details` (JSONB).
 * Every key is optional: an empty object is a profile with nothing to show.
 */
export interface ProfileDetails {
    education?: EducationEntry[];
    experience?: ExperienceEntry[];
    affiliations?: AffiliationEntry[];
    expertise?: string[];
}

export interface Profile {
    id: string;
    user_id: string;
    name: string;
    slug: string;
    role: UserRole;
    account_type: AccountType;
    school_or_firm: string | null;
    bio: string | null;
    location: string | null;
    social_links: Record<string, string>;
    software_proficiency: string[];
    cv_url: string | null;
    instagram_url: string | null;
    personal_site_url: string | null;
    linkedin_url: string | null;
    external_portfolio_url: string | null;
    professional_title: string | null;
    avatar_url: string | null;
    details: ProfileDetails;
    marketing_emails: boolean;
    search_indexable: boolean;
    created_at: string;
    updated_at: string;
}

export interface PortfolioItem {
    id: string;
    profile_id: string;
    title: string;
    description: string | null;
    category: PortfolioCategory;
    project_type: PortfolioProjectType;
    role: PortfolioItemRole;
    team_contribution: string | null;
    software_used: string[];
    year: number | null;
    status: PortfolioItemStatus;
    location: string | null;
    process_note: string | null;
    is_published: boolean;
    display_order: number;
    created_at: string;
    updated_at: string;
    images: PortfolioItemImage[];
}

export interface PortfolioItemImage {
    id: string;
    portfolio_item_id: string;
    image_url: string;
    display_order: number;
    created_at: string;
    /** "image" renders inline; "document" (PDF) renders as a link chip. */
    kind?: "image" | "document";
}

export type PortfolioTemplateId = "editorial" | "studio" | "minimal" | "experimental" | "professional" | "archive";

export interface PortfolioSectionVisibility {
    projects: boolean;
    about: boolean;
    posts: boolean;
    contact: boolean;
}

/** Presentation record for the profile's portfolio; one row per profile. */
export interface PortfolioSettings {
    profile_id: string;
    template: PortfolioTemplateId;
    published: boolean;
    published_at: string | null;
    accent_color: string | null;
    section_visibility: PortfolioSectionVisibility;
    typography: Record<string, unknown>;
}

export interface JobListing {
    id: string;
    /**
     * Nullable after migration 20260726214700:
     * When a firm deletes their account, user_id is SET NULL and the listing
     * is auto-closed (status = 'closed') rather than hard-deleted.
     * Listings are preserved for historical record-keeping.
     */
    user_id: string | null;
    firm_name: string;
    title: string;
    type: JobType;
    description: string;
    location: string;
    pay_type: JobPayType;
    apply_link_or_email: string | null;
    status: JobStatus;
    created_at: string;
    updated_at: string;
}

export interface Application {
    id: string;
    job_listing_id: string;
    applicant_id: string;
    cover_note: string | null;
    cv_url: string | null;
    status: ApplicationStatus;
    created_at: string;
    updated_at: string;
    job_listing?: Pick<JobListing, "id" | "firm_name" | "title" | "type" | "status">;
    applicant?: Pick<Profile, "id" | "user_id" | "name" | "slug" | "role" | "bio" | "cv_url" | "avatar_url">;
}

export interface ApplicationMessage {
    id: string;
    application_id: string;
    sender_id: string;
    body: string;
    created_at: string;
}

export type ReactionType = "like";

export interface Comment {
    id: string;
    portfolio_item_id: string | null;
    post_id: string | null;
    parent_comment_id: string | null;
    user_id: string;
    content: string;
    created_at: string;
    updated_at: string;
    author?: Pick<Profile, "id" | "name" | "slug" | "role" | "avatar_url">;
    reaction_count?: number;
    user_reacted?: boolean;
}

export interface Reaction {
    id: string;
    portfolio_item_id: string | null;
    post_id: string | null;
    user_id: string;
    type: ReactionType;
    created_at: string;
}

export interface EngagementSummary {
    reactionCount: number;
    commentCount: number;
    userReacted: boolean;
}

export interface FeedPost {
    id: string;
    user_id: string;
    content: string | null;
    image_url: string | null;
    created_at: string;
    updated_at: string;
    author: Pick<Profile, "id" | "name" | "slug" | "role" | "location" | "avatar_url">;
    reaction_count: number;
    comment_count: number;
    user_reacted: boolean;
    title?: string | null;
    post_type?: "discussion" | "question" | "single_image" | "image_gallery" | "project_showcase" | null;
    /** Client-only delivery state for posts being created. Never persisted. */
    client_status?: "pending" | "failed";
}

export interface Bookmark {
    id: string;
    user_id: string;
    job_listing_id: string;
    created_at: string;
}

export interface Firm {
    id: string;
    name: string;
    slug: string;
    logo_url: string | null;
    verified: boolean;
    created_at: string;
    updated_at: string;
}
