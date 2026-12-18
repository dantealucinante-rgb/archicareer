import { NextResponse } from "next/server";
import { getCurrentProfile } from "@/lib/queries/profiles";
import { createClient } from "@/lib/supabase/server";
import { getPortfolioSettingsForOwner, sanitizeSettingsUpdate, savePortfolioSettings } from "@/lib/queries/portfolio-settings";

export const dynamic = "force-dynamic";

/** Settings for the owner, or the published view when called without a session. */
export async function GET() {
    try {
        const { data: profile } = await getCurrentProfile();
        if (!profile) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
        const settings = await getPortfolioSettingsForOwner(profile.id);
        return NextResponse.json({ settings });
    } catch {
        return NextResponse.json({ error: "Unexpected server error" }, { status: 500 });
    }
}

export async function PATCH(request: Request) {
    try {
        const { data: profile } = await getCurrentProfile();
        if (!profile) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
        const supabase = await createClient();
        const { data: allowed, error: limitError } = await supabase.rpc("consume_user_rate_limit", { p_action: "portfolio_write", p_limit: 60 });
        if (limitError) return NextResponse.json({ error: "Unable to verify request limit" }, { status: 500 });
        if (!allowed) return NextResponse.json({ error: "Too many portfolio changes. Try again later." }, { status: 429 });

        let body: Record<string, unknown>;
        try {
            body = await request.json();
        } catch {
            return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
        }
        if (!body || typeof body !== "object" || Array.isArray(body)) {
            return NextResponse.json({ error: "Request body must be a JSON object" }, { status: 400 });
        }

        const update = sanitizeSettingsUpdate(body);
        if (!update) return NextResponse.json({ error: "Portfolio settings contain unsupported values" }, { status: 400 });

        const settings = await savePortfolioSettings(profile.id, profile.user_id, update);
        if (!settings) return NextResponse.json({ error: "Unable to save portfolio settings" }, { status: 400 });
        return NextResponse.json({ settings });
    } catch {
        return NextResponse.json({ error: "Unexpected server error" }, { status: 500 });
    }
}