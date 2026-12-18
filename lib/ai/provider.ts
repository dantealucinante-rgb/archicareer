/**
 * Optional AI assistance for portfolio generation (IZZO).
 *
 * Hard rules from the product spec:
 * - Portfolio generation must work with no AI configured. Every entry point
 *   here degrades to `null`/`unavailable` — never throw, never block.
 * - AI may suggest editable copy (titles, descriptions, grouping ideas).
 * - AI must never invent locations, dates, clients, qualifications, awards,
 *   construction status, or authorship — suggestions never auto-apply; the
 *   user always confirms before generated text is saved.
 *
 * Provider abstraction: swap in another provider by implementing
 * PortfolioAiProvider. Cost control: results are cached per (asset id +
 * action) in portfolio_ai_cache; the same image is never re-analysed.
 */

export type PortfolioAiAction =
    | "classify_image"
    | "suggest_project_grouping"
    | "suggest_titles"
    | "draft_description"
    | "suggest_bio";

export interface PortfolioAiRequest {
    action: PortfolioAiAction;
    /** Supabase storage object path (never a signed or private URL). */
    assetPath?: string;
    text?: string;
}

export interface PortfolioAiSuggestion {
    action: PortfolioAiAction;
    /** Free-form suggestion payload; always editable before saving. */
    values: string[];
    provider: string;
    cached: boolean;
}

export interface PortfolioAiProvider {
    id: string;
    isConfigured(): boolean;
    suggest(request: PortfolioAiRequest): Promise<PortfolioAiSuggestion | null>;
}

/** No-op provider: the functional fallback when no AI key is configured. */
export const disabledProvider: PortfolioAiProvider = {
    id: "disabled",
    isConfigured: () => false,
    suggest: async () => null,
};

/**
 * Returns the configured provider. Add new providers here without touching
 * the portfolio engine — callers only ever see PortfolioAiProvider.
 */
export function getPortfolioAiProvider(): PortfolioAiProvider {
    // No AI provider ships configured by default. Set an implementation here
    // when a provider is added; until then generation uses templates + forms.
    return disabledProvider;
}

export function isPortfolioAiAvailable(): boolean {
    return getPortfolioAiProvider().isConfigured();
}