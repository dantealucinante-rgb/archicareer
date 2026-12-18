import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentProfile } from "@/lib/queries/profiles";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { getPortfolioAiProvider, isPortfolioAiAvailable } from "@/lib/ai/provider";
import type { PortfolioAiAction, PortfolioAiSuggestion } from "@/lib/ai/provider";

export const dynamic = "force-dynamic";

const ACTIONS: readonly PortfolioAiAction[] = [
    "classify_image",
    "suggest_project_grouping",
    "suggest_titles",
    "draft_description",
    "suggest_bio",
];

/**
 * Optional AI assist. Always answers 200 with { available, suggestion } so the
 * creation flow never needs to special-case AI: when nothing is configured the
 * suggestion is null and the conventional form flow proceeds untouched.
 */
export async function POST(request: Request) {
    try {
        const { data: profile } = await getCurrentProfile();
        if (!profile) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

        if (!isPortfolioAiAvailable()) {
            return NextResponse.json({ available: false, suggestion: null });
        }

        let body: Record<string, unknown>;
        try {
            body = await request.json();
        } catch {
            return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
        }
        const action = body.action;
        if (typeof action !== "string" || !ACTIONS.includes(action as PortfolioAiAction)) {
            return NextResponse.json({ error: "Unsupported assist action" }, { status: 400 });
        }
        const text = typeof body.text === "string" ? body.text.slice(0, 2000) : undefined;
        const assetPath = typeof body.assetPath === "string" ? body.assetPath.slice(0, 300) : undefined;

        const supabase = await createClient();
        const { data: allowed, error: limitError } = await supabase.rpc("consume_user_rate_limit", { p_action: "portfolio_ai", p_limit: 20 });
        if (limitError) return NextResponse.json({ error: "Unable to verify request limit" }, { status: 500 });
        if (!allowed) return NextResponse.json({ error: "AI assist limit reached. Try again later." }, { status: 429 });

        const cacheKey = createHash("sha256").update(`${profile.user_id}:${action}:${assetPath ?? text ?? ""}`).digest("hex");
        const admin = createAdminClient();
        const { data: cached } = await admin
            .from("portfolio_ai_cache")
            .select("result")
            .eq("cache_key", cacheKey)
            .maybeSingle();
        if (cached?.result) {
            return NextResponse.json({ available: true, suggestion: { ...(cached.result as PortfolioAiSuggestion), cached: true } });
        }

        const suggestion = await getPortfolioAiProvider().suggest({ action: action as PortfolioAiAction, assetPath, text });
        if (suggestion) {
            await admin.from("portfolio_ai_cache").upsert({ cache_key: cacheKey, user_id: profile.user_id, result: suggestion }, { onConflict: "cache_key" });
        }
        return NextResponse.json({ available: true, suggestion });
    } catch (err) {
        console.error("[portfolio-assist]", err);
        return NextResponse.json({ available: false, suggestion: null });
    }
}