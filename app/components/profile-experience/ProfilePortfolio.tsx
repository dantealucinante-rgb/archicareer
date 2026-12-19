"use client";

import { useState } from "react";
import Link from "next/link";
import Pill from "@/app/components/editorial/Pill";
import { PORTFOLIO_TEMPLATES, getPortfolioTemplate } from "@/lib/portfolio/templates";
import type { PortfolioSettings, PortfolioTemplateId } from "@/types";
import styles from "./profile-experience.module.css";

type Props = {
    slug: string;
    settings: PortfolioSettings | null;
    isOwner: boolean;
    projectCount: number;
};

const FALLBACK: PortfolioSettings = {
    profile_id: "",
    template: "studio",
    published: false,
    published_at: null,
    accent_color: null,
    section_visibility: { projects: true, about: true, posts: false, contact: true },
    typography: {},
};

/**
 * The portfolio section of the profile. Visitors get a link to the designed
 * portfolio once it is published; the owner gets the configuration controls
 * (template, accent, sections, publication) right here.
 */
export default function ProfilePortfolio({ slug, settings: initialSettings, isOwner, projectCount }: Props) {
    const [settings, setSettings] = useState<PortfolioSettings | null>(initialSettings);
    const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
    const [error, setError] = useState("");

    const current = settings ?? FALLBACK;
    const template = getPortfolioTemplate(current.template);

    async function save(patch: Record<string, unknown>) {
        setError("");
        setState("saving");
        try {
            const response = await fetch("/api/portfolio/settings", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(patch),
            });
            if (!response.ok) throw new Error((await response.json().catch(() => ({})) as { error?: string }).error ?? "Unable to save your portfolio.");
            const payload = await response.json() as { settings: PortfolioSettings };
            setSettings(payload.settings);
            setState("saved");
        } catch (saveError) {
            setState("error");
            setError(saveError instanceof Error ? saveError.message : "Unable to save your portfolio.");
        }
    }

    function changeTemplate(next: PortfolioTemplateId) {
        setSettings((previous) => ({ ...(previous ?? FALLBACK), template: next }));
        void save({ template: next });
    }

    function toggleSection(key: "projects" | "about" | "contact", value: boolean) {
        setSettings((previous) => {
            const base = previous ?? FALLBACK;
            return { ...base, section_visibility: { ...base.section_visibility, [key]: value } };
        });
        void save({ section_visibility: { [key]: value } });
    }

    function setPublished(published: boolean) {
        setSettings((previous) => ({ ...(previous ?? FALLBACK), published, published_at: published ? new Date().toISOString() : null }));
        void save({ published });
    }

    if (!isOwner) {
        if (!settings?.published) return null;
        return <div className={styles.portfolioCard}>
            <div>
                <p className={styles.portfolioStatus}>Published portfolio · {template.name}</p>
                <p className={styles.portfolioLede}>{template.direction}</p>
            </div>
            <Pill href={`/p/${slug}/portfolio`} variant="blue" flat>View portfolio</Pill>
        </div>;
    }

    return <div className={styles.portfolioConfig}>
        <div className={styles.portfolioCard}>
            <div>
                <p className={styles.portfolioStatus}>
                    {current.published ? "Live" : "Draft"} · {template.name}
                </p>
                <p className={styles.portfolioLede}>
                    {current.published
                        ? `Anyone can view your portfolio at /p/${slug}/portfolio.`
                        : "Only you can see this portfolio until you publish it."}
                </p>
            </div>
            <div className={styles.portfolioActions}>
                <Pill href={`/p/${slug}/portfolio`} variant="quiet" size="small" flat>Preview ↗</Pill>
                <Pill href="/portfolio/editor" variant="quiet" size="small" flat>Editor</Pill>
                {current.published
                    ? <Pill variant="quiet" size="small" onClick={() => setPublished(false)} disabled={state === "saving"}>Unpublish</Pill>
                    : <Pill variant="blue" size="small" onClick={() => setPublished(true)} disabled={state === "saving" || projectCount === 0}>Publish</Pill>}
            </div>
        </div>

        {projectCount === 0 && <p className={styles.portfolioNote}>
            Add at least one published project before publishing. <Link href="/profile/projects/new">Add a project</Link>
        </p>}

        <fieldset className={styles.portfolioFieldset}>
            <legend>Template</legend>
            <div className={styles.portfolioTemplates} role="radiogroup" aria-label="Portfolio template">
                {PORTFOLIO_TEMPLATES.map((option) => <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={current.template === option.id}
                    className={styles.portfolioTemplate}
                    data-active={current.template === option.id || undefined}
                    onClick={() => changeTemplate(option.id)}
                    disabled={state === "saving"}
                >
                    <span className={styles.portfolioTemplateNumber}>{option.number}</span>
                    <strong>{option.name}</strong>
                    <span>{option.direction}</span>
                </button>)}
            </div>
        </fieldset>

        <div className={styles.portfolioControls}>
            <fieldset className={styles.portfolioFieldset}>
                <legend>Sections</legend>
                {(["projects", "about", "contact"] as const).map((key) => <label key={key} className={styles.portfolioToggle}>
                    <input
                        type="checkbox"
                        checked={current.section_visibility[key]}
                        onChange={(event) => toggleSection(key, event.target.checked)}
                        disabled={state === "saving"}
                    />
                    <span>{key === "projects" ? "Projects" : key === "about" ? "About" : "Contact"}</span>
                </label>)}
            </fieldset>

            <fieldset className={styles.portfolioFieldset}>
                <legend>Accent colour</legend>
                <label className={styles.portfolioToggle}>
                    <input
                        type="color"
                        aria-label="Accent colour"
                        value={current.accent_color ?? "#1D70E8"}
                        onChange={(event) => void save({ accent_color: event.target.value })}
                        disabled={state === "saving"}
                    />
                    <span>{current.accent_color ?? "Default"}</span>
                </label>
            </fieldset>
        </div>

        <p className={styles.portfolioNote} role="status" aria-live="polite">
            {state === "saving" ? "Saving…" : state === "saved" ? "Saved" : null}
        </p>
        {error && <p className={styles.portfolioError} role="alert">{error}</p>}
    </div>;
}
