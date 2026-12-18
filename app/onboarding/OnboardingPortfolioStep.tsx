"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import styles from "./onboarding.module.css";

type Props = {
    /** Existing external portfolio URL, if the user already saved one. */
    externalPortfolioUrl: string | null;
    /** Existing professional title, if any. */
    professionalTitle: string | null;
    projectCount: number;
    /** Called after the user chooses to continue without creating a portfolio. */
    onContinue: () => void | Promise<void>;
    busy?: boolean;
};

function isHttpUrl(value: string) {
    try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
}

/**
 * Onboarding step: "YOUR PORTFOLIO — Do you already have a portfolio?"
 * Option A saves an existing portfolio URL to the professional profile.
 * Option B opens the guided "Create with ArchiCareer" experience.
 * Skipping is always available through the onboarding navigation.
 */
export default function OnboardingPortfolioStep({ externalPortfolioUrl, professionalTitle, projectCount, onContinue, busy = false }: Props) {
    const router = useRouter();
    const [url, setUrl] = useState(externalPortfolioUrl ?? "");
    const [title, setTitle] = useState(professionalTitle ?? "");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [saved, setSaved] = useState(false);

    async function saveExisting(continueAfter: boolean) {
        setError("");
        const trimmedUrl = url.trim();
        if (trimmedUrl && !isHttpUrl(trimmedUrl)) {
            setError("Enter a full portfolio link starting with https://");
            return;
        }
        setSaving(true);
        try {
            const response = await fetch("/api/profile", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    external_portfolio_url: trimmedUrl || null,
                    ...(title.trim() ? { professional_title: title.trim() } : {}),
                }),
            });
            if (!response.ok) {
                const payload = await response.json().catch(() => ({})) as { error?: string };
                throw new Error(payload.error ?? "We could not save your portfolio link.");
            }
            setSaved(true);
            if (continueAfter) await onContinue();
        } catch (saveError) {
            setError(saveError instanceof Error ? saveError.message : "We could not save your portfolio link.");
        } finally {
            setSaving(false);
        }
    }

    return <div className={styles.projectContent}>
        <div className={styles.sectionHeading}>
            <p className={styles.sectionKicker}>YOUR PORTFOLIO</p>
            <h2>Do you already have a portfolio?</h2>
            <p>Your work deserves to be seen. Add your existing portfolio or create a new one with ArchiCareer.</p>
        </div>

        <div className={styles.portfolioOptions}>
            <section className={styles.portfolioOption} aria-labelledby="portfolio-option-existing">
                <p className={styles.portfolioOptionLabel}>Option A</p>
                <h3 id="portfolio-option-existing">I already have a portfolio</h3>
                <p className={styles.portfolioOptionCopy}>I already have work published somewhere.</p>
                <label className={styles.portfolioField}>
                    <span>Portfolio URL</span>
                    <input
                        type="url"
                        inputMode="url"
                        value={url}
                        onChange={(event) => { setUrl(event.target.value); setSaved(false); }}
                        placeholder="https://your-portfolio.com"
                        maxLength={300}
                    />
                </label>
                <label className={styles.portfolioField}>
                    <span>Portfolio title (optional)</span>
                    <input
                        type="text"
                        value={title}
                        onChange={(event) => { setTitle(event.target.value); setSaved(false); }}
                        placeholder="e.g. Selected works 2024–2026"
                        maxLength={120}
                    />
                </label>
                <div className={styles.portfolioOptionActions}>
                    <button type="button" className={styles.portfolioSecondaryButton} onClick={() => void saveExisting(true)} disabled={saving || busy}>
                        {saving ? "Saving…" : "Save & continue"}
                    </button>
                    <button type="button" className={styles.portfolioTextButton} onClick={() => void onContinue()} disabled={saving || busy}>
                        Continue without a URL
                    </button>
                </div>
                {saved && <p className={styles.portfolioSaved} role="status">Saved to your profile.</p>}
            </section>

            <section className={`${styles.portfolioOption} ${styles.portfolioOptionPrimary}`} aria-labelledby="portfolio-option-create">
                <p className={styles.portfolioOptionLabel}>Option B</p>
                <h3 id="portfolio-option-create">Create with ArchiCareer</h3>
                <p className={styles.portfolioOptionCopy}>Build your professional portfolio in under 3 minutes.</p>
                <div className={styles.portfolioOptionActions}>
                    <button type="button" className={styles.portfolioPrimaryButton} onClick={() => router.push("/portfolio/create")}>
                        Create with ArchiCareer →
                    </button>
                </div>
                {projectCount > 0 && (
                    <p className={styles.portfolioSaved}>You already have {projectCount} project{projectCount === 1 ? "" : "s"} — we’ll include them.</p>
                )}
            </section>
        </div>

        {error && <p className={styles.inlineMessage} role="alert">{error}</p>}
        <p className={styles.projectLater}>You can skip this step and create a portfolio later from your dashboard.</p>
    </div>;
}