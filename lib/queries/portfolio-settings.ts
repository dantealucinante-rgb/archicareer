import { createAdminClient, createClient, createPublicClient } from "@/lib/supabase/server";
import type { PortfolioSettings, PortfolioTemplateId } from "@/types";
import { DEFAULT_TEMPLATE, isPortfolioTemplateId } from "@/lib/portfolio/templates";

const SETTINGS_COLS = "profile_id, template, published, published_at, accent_color, section_visibility, typography";

const DEFAULT_VISIBILITY = { projects: true, about: true, posts: false, contact: true };

export const DEFAULT_PORTFOLIO_SETTINGS: PortfolioSettings = {
    profile_id: "",
    template: DEFAULT_TEMPLATE,
    published: false,
    published_at: null,
    accent_color: null,
    section_visibility: DEFAULT_VISIBILITY,
    typography: {},
};

type ServerClient = Awaited<ReturnType<typeof createClient>>;

/**
 * Owner view: always the real row (creating a default in-memory one when the
 * owner has never saved settings yet).
 */
export async function getPortfolioSettingsForOwner(profileId: string): Promise<PortfolioSettings> {
    try {
        const supabase = await createClient();
        const { data, error } = await supabase
            .from("portfolio_settings")
            .select(SETTINGS_COLS)
            .eq("profile_id", profileId)
            .maybeSingle();
        if (error) {
            console.error("[portfolio-settings] owner read:", error.message);
            return { ...DEFAULT_PORTFOLIO_SETTINGS, profile_id: profileId };
        }
        return data ? normalizeSettings(data as PortfolioSettings) : { ...DEFAULT_PORTFOLIO_SETTINGS, profile_id: profileId };
    } catch (err) {
        console.error("[portfolio-settings] getPortfolioSettingsForOwner:", err);
        return { ...DEFAULT_PORTFOLIO_SETTINGS, profile_id: profileId };
    }
}

/**
 * Public view: the designed portfolio renders only when a published settings
 * row exists. Unpublished portfolios fall back to the classic profile layout.
 */
export async function getPublishedPortfolioSettings(profileId: string): Promise<PortfolioSettings | null> {
    try {
        const supabase = createPublicClient();
        const { data, error } = await supabase
            .from("portfolio_settings")
            .select(SETTINGS_COLS)
            .eq("profile_id", profileId)
            .eq("published", true)
            .maybeSingle();
        if (error || !data) return null;
        return normalizeSettings(data as PortfolioSettings);
    } catch {
        return null;
    }
}

/** Server-side owner lookup that bypasses RLS (used by write handlers). */
export async function getPortfolioSettingsRowAdmin(profileId: string): Promise<PortfolioSettings | null> {
    const { data, error } = await createAdminClient()
        .from("portfolio_settings")
        .select(SETTINGS_COLS)
        .eq("profile_id", profileId)
        .maybeSingle();
    if (error || !data) return null;
    return normalizeSettings(data as PortfolioSettings);
}

export interface PortfolioSettingsUpdate {
    template?: PortfolioTemplateId;
    published?: boolean;
    accent_color?: string | null;
    section_visibility?: Partial<PortfolioSettings["section_visibility"]>;
    typography?: Record<string, unknown>;
}

export function sanitizeSettingsUpdate(raw: Record<string, unknown>): PortfolioSettingsUpdate | null {
    const update: PortfolioSettingsUpdate = {};
    if (raw.template !== undefined) {
        if (!isPortfolioTemplateId(raw.template)) return null;
        update.template = raw.template;
    }
    if (raw.published !== undefined) {
        if (typeof raw.published !== "boolean") return null;
        update.published = raw.published;
    }
    if (raw.accent_color !== undefined) {
        if (raw.accent_color === null) update.accent_color = null;
        else if (typeof raw.accent_color === "string" && /^#[0-9a-fA-F]{6}$/.test(raw.accent_color)) update.accent_color = raw.accent_color;
        else return null;
    }
    if (raw.section_visibility !== undefined) {
        if (!raw.section_visibility || typeof raw.section_visibility !== "object" || Array.isArray(raw.section_visibility)) return null;
        const visibility: Partial<PortfolioSettings["section_visibility"]> = {};
        for (const key of ["projects", "about", "posts", "contact"] as const) {
            const value = (raw.section_visibility as Record<string, unknown>)[key];
            if (typeof value === "boolean") visibility[key] = value;
        }
        update.section_visibility = visibility;
    }
    if (raw.typography !== undefined) {
        if (!raw.typography || typeof raw.typography !== "object" || Array.isArray(raw.typography)) return null;
        update.typography = raw.typography as Record<string, unknown>;
    }
    return update;
}

/** Upsert settings for an owned profile. Publishing stamps published_at. */
export async function savePortfolioSettings(profileId: string, userId: string, update: PortfolioSettingsUpdate): Promise<PortfolioSettings | null> {
    try {
        const supabase = createAdminClient();
        const { data: owner, error: ownerError } = await supabase
            .from("profiles")
            .select("id")
            .eq("id", profileId)
            .eq("user_id", userId)
            .maybeSingle();
        if (ownerError || !owner) return null;

        const current = await getPortfolioSettingsRowAdmin(profileId);
        const next: Record<string, unknown> = {};
        if (update.template) next.template = update.template;
        if (update.accent_color !== undefined) next.accent_color = update.accent_color;
        if (update.typography) next.typography = update.typography;
        if (update.section_visibility) next.section_visibility = { ...(current?.section_visibility ?? DEFAULT_VISIBILITY), ...update.section_visibility };
        if (update.published !== undefined && update.published !== current?.published) {
            next.published = update.published;
            next.published_at = update.published ? new Date().toISOString() : null;
        }
        if (Object.keys(next).length === 0) return current ?? { ...DEFAULT_PORTFOLIO_SETTINGS, profile_id: profileId };

        const { data, error } = await supabase
            .from("portfolio_settings")
            .upsert({ profile_id: profileId, ...next }, { onConflict: "profile_id" })
            .select(SETTINGS_COLS)
            .single();
        if (error) {
            console.error("[portfolio-settings] save:", error.message);
            return null;
        }
        return normalizeSettings(data as PortfolioSettings);
    } catch (err) {
        console.error("[portfolio-settings] savePortfolioSettings:", err);
        return null;
    }
}

export type ServerClientType = ServerClient;

function normalizeSettings(row: PortfolioSettings): PortfolioSettings {
    const visibility = { ...DEFAULT_VISIBILITY };
    if (row.section_visibility && typeof row.section_visibility === "object") {
        for (const key of Object.keys(visibility) as (keyof typeof visibility)[]) {
            const value = (row.section_visibility as unknown as Record<string, unknown>)[key];
            if (typeof value === "boolean") visibility[key] = value;
        }
    }
    return {
        ...row,
        template: isPortfolioTemplateId(row.template) ? row.template : DEFAULT_TEMPLATE,
        section_visibility: visibility,
        typography: row.typography && typeof row.typography === "object" ? row.typography : {},
    };
}