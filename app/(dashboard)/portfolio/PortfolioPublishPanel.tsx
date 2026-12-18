"use client";

import { useState } from "react";
import styles from "./portfolio.module.css";

/**
 * Publishing controls for the hub. Publication always requires an explicit
 * click and at least one visible project — incomplete portfolios are never
 * published automatically.
 */
export default function PortfolioPublishPanel({ published, projectCount, publicUrl }: { published: boolean; projectCount: number; publicUrl: string | null }) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function setPublished(next: boolean) {
        setBusy(true);
        setError("");
        try {
            const response = await fetch("/api/portfolio/settings", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ published: next }),
            });
            if (!response.ok) {
                const payload = await response.json().catch(() => ({})) as { error?: string };
                setError(payload.error ?? "Unable to update your portfolio.");
                return;
            }
            window.location.reload();
        } catch {
            setError("Network problem — your change was not saved. Try again.");
        } finally {
            setBusy(false);
        }
    }

    return <section className={styles.panel} aria-label="Publishing">
        <h2>{published ? "Your portfolio is live" : "Draft mode"}</h2>
        {published ? (
            <>
                <p>Anyone with the link can view your portfolio at {publicUrl?.replace(/^https?:\/\//, "")}.</p>
                <div className={styles.actions}>
                    <button type="button" className={styles.panelButton} onClick={() => void setPublished(false)} disabled={busy}>
                        {busy ? "Working…" : "Unpublish portfolio"}
                    </button>
                </div>
            </>
        ) : (
            <>
                <p>This portfolio has not been published yet. Only you can see it.</p>
                {projectCount === 0
                    ? <p className={styles.note}>Add at least one published project before publishing.</p>
                    : <div className={styles.actions}>
                        <button type="button" className={styles.panelButtonPrimary} onClick={() => void setPublished(true)} disabled={busy}>
                            {busy ? "Working…" : "Publish portfolio"}
                        </button>
                    </div>}
            </>
        )}
        {error && <p className={styles.fieldError} role="alert">{error}</p>}
    </section>;
}