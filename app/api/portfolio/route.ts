import { NextResponse } from "next/server";
import { addPortfolioItem, addPortfolioItemImages, deletePortfolioItem, deletePortfolioItemImage, isOwnedPortfolioAssetUrl, portfolioAssetKind, removePortfolioImageFiles, reorderPortfolioItemImages, reorderPortfolioItems, updatePortfolioItem } from "@/lib/queries/portfolio";
import { getCurrentProfile } from "@/lib/queries/profiles";
import { verifyStoredAsset } from "@/lib/storage-validation";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
    try {
        let body: Record<string, unknown>;
        try {
            body = await request.json();
        } catch {
            return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
        }
        if (!body || Array.isArray(body) || typeof body !== "object") {
            return NextResponse.json({ error: "Request body must be a JSON object" }, { status: 400 });
        }
        const { data: profile, error: profileError } = await getCurrentProfile();
        if (profileError || !profile) {
            return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
        }
        const supabase = await createClient();
        const { data: allowed, error: limitError } = await supabase.rpc("consume_user_rate_limit", { p_action: "portfolio_write", p_limit: 60 });
        if (limitError) return NextResponse.json({ error: "Unable to verify request limit" }, { status: 500 });
        if (!allowed) return NextResponse.json({ error: "Too many portfolio changes. Try again later." }, { status: 429 });

        const { imageUrls = [], ...rawItem } = body;
        const result = await addPortfolioItem({ ...rawItem, profile_id: profile.id });
        if (result.error || !result.data) {
            if (result.error?.message.includes("portfolio_limit_reached")) {
                return NextResponse.json({ error: "You have reached your current portfolio space limit.", code: "PORTFOLIO_LIMIT_REACHED" }, { status: 409 });
            }
            return NextResponse.json({ error: "Unable to create portfolio item" }, { status: 400 });
        }

        const images = Array.isArray(imageUrls) ? imageUrls.filter((url: unknown): url is string => typeof url === "string") : [];
        if (images.length > 12) {
            await deletePortfolioItem(result.data.id);
            return NextResponse.json({ error: "A project can contain at most 12 images" }, { status: 400 });
        }
        if (images.some((imageUrl) => !isOwnedPortfolioAssetUrl(imageUrl, profile.user_id))) {
            await deletePortfolioItem(result.data.id);
            return NextResponse.json({ error: "Portfolio assets must be uploaded to the portfolio storage buckets" }, { status: 400 });
        }
        for (const imageUrl of images) {
            const assetKind = portfolioAssetKind(imageUrl);
            const assetBucket = assetKind === "pdf" ? "portfolio-documents" : "portfolio-images";
            if (!assetKind || !(await verifyStoredAsset(imageUrl, assetBucket, profile.user_id, assetKind))) {
                await deletePortfolioItem(result.data.id);
                await removePortfolioImageFiles(images);
                return NextResponse.json({ error: "One or more portfolio images could not be verified" }, { status: 400 });
            }
        }
        const imageResult = await addPortfolioItemImages(result.data.id, images);
        if (imageResult.error) {
            await deletePortfolioItem(result.data.id);
            await removePortfolioImageFiles(images);
            return NextResponse.json({ error: "Unable to save portfolio images" }, { status: 400 });
        }

        return NextResponse.json({ item: { ...result.data, images: imageResult.data ?? [] } });
    } catch {
        return NextResponse.json({ error: "Unexpected server error" }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const { data: profile } = await getCurrentProfile();
        if (!profile) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
        const supabase = await createClient();
        const { data: allowed, error: limitError } = await supabase.rpc("consume_user_rate_limit", { p_action: "portfolio_write", p_limit: 60 });
        if (limitError) return NextResponse.json({ error: "Unable to verify request limit" }, { status: 500 });
        if (!allowed) return NextResponse.json({ error: "Too many portfolio changes. Try again later." }, { status: 429 });
        let body: unknown;
        try {
            body = await request.json();
        } catch {
            return NextResponse.json({ error: "Request body must be valid JSON" }, { status: 400 });
        }
        if (!body || Array.isArray(body) || typeof body !== "object") {
            return NextResponse.json({ error: "Request body must be a JSON object" }, { status: 400 });
        }
        const { id, imageId } = body as { id?: unknown; imageId?: unknown };
        if (typeof imageId === "string") {
            const result = await deletePortfolioItemImage(imageId);
            if (result.error) return NextResponse.json({ error: "Unable to remove portfolio image" }, { status: 400 });
            return NextResponse.json({ ok: true });
        }
        if (typeof id !== "string") return NextResponse.json({ error: "Portfolio item ID is required" }, { status: 400 });
        const result = await deletePortfolioItem(id);
        if (result.error) return NextResponse.json({ error: "Unable to remove portfolio item" }, { status: 400 });
        return NextResponse.json({ ok: true });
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
        if (!body || Array.isArray(body) || typeof body !== "object") {
            return NextResponse.json({ error: "Request body must be a JSON object" }, { status: 400 });
        }
        // Reorder every project on the profile at once.
        if (Array.isArray(body.order)) {
            const order = body.order.filter((value: unknown): value is string => typeof value === "string");
            const orderResult = await reorderPortfolioItems(profile.id, order);
            if (orderResult.error) return NextResponse.json({ error: "Unable to reorder projects" }, { status: 400 });
            return NextResponse.json({ ok: true });
        }

        if (typeof body.id !== "string") return NextResponse.json({ error: "Portfolio item ID is required" }, { status: 400 });
        const { id, imageOrder, imageUrls, ...updates } = body;
        let appendedImages: unknown[] | null = null;
        if (Array.isArray(imageOrder)) {
            const orderResult = await reorderPortfolioItemImages(id, imageOrder.filter((value: unknown): value is string => typeof value === "string"));
            if (orderResult.error) return NextResponse.json({ error: "Unable to reorder portfolio images" }, { status: 400 });
        }

        // Append images to a project that already exists.
        if (Array.isArray(imageUrls) && imageUrls.length > 0) {
            const images = imageUrls.filter((url: unknown): url is string => typeof url === "string");
            if (images.some((imageUrl) => !isOwnedPortfolioAssetUrl(imageUrl, profile.user_id))) {
                await removePortfolioImageFiles(images);
                return NextResponse.json({ error: "Portfolio assets must be uploaded to the portfolio storage buckets" }, { status: 400 });
            }
            const { count } = await supabase
                .from("portfolio_item_images")
                .select("id", { count: "exact", head: true })
                .eq("portfolio_item_id", id);
            if ((count ?? 0) + images.length > 12) {
                await removePortfolioImageFiles(images);
                return NextResponse.json({ error: "A project can contain at most 12 images" }, { status: 400 });
            }
            for (const imageUrl of images) {
                const kind = portfolioAssetKind(imageUrl);
                const bucket = kind === "pdf" ? "portfolio-documents" : "portfolio-images";
                if (!kind || !(await verifyStoredAsset(imageUrl, bucket, profile.user_id, kind))) {
                    await removePortfolioImageFiles(images);
                    return NextResponse.json({ error: "One or more portfolio images could not be verified" }, { status: 400 });
                }
            }
            const imageResult = await addPortfolioItemImages(id, images);
            if (imageResult.error) {
                await removePortfolioImageFiles(images);
                return NextResponse.json({ error: "Unable to save portfolio images" }, { status: 400 });
            }
            appendedImages = imageResult.data ?? [];
        }

        if (Object.keys(updates).length === 0) return NextResponse.json({ ok: true, images: appendedImages });
        const result = await updatePortfolioItem(id, updates);
        if (result.error || !result.data) return NextResponse.json({ error: "Unable to update portfolio item" }, { status: 400 });
        return NextResponse.json({ item: result.data, images: appendedImages });
    } catch {
        return NextResponse.json({ error: "Unexpected server error" }, { status: 500 });
    }
}
