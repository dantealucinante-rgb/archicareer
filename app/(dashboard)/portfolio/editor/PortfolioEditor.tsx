"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import Pill from "@/app/components/editorial/Pill";
import PortfolioDocumentView from "@/app/components/portfolio-templates/PortfolioDocument";
import editorial from "@/app/components/editorial/editorial.module.css";
import { PORTFOLIO_TEMPLATES } from "@/lib/portfolio/templates";
import { buildPortfolioDocument } from "@/lib/portfolio/document";
import type { PortfolioItem, PortfolioSettings, PortfolioTemplateId, Profile } from "@/types";
import styles from "../portfolio.module.css";

type SaveState = "idle" | "saving" | "saved" | "error";

type EditorProps = {
    profile: Profile;
    initialItems: PortfolioItem[];
    initialSettings: PortfolioSettings;
};

/** Debounced autosave: never writes every keystroke, always retries, and
 *  surfaces an explicit state (Saving / Saved / Unable to save). */
function useAutosave() {
    const [state, setState] = useState<SaveState>("idle");
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const pending = useRef<(() => Promise<void>) | null>(null);

    function schedule(save: () => Promise<void>, delay = 1200) {
        pending.current = save;
        if (timer.current) clearTimeout(timer.current);
        setState("saving");
        timer.current = setTimeout(() => void flush(), delay);
    }

    async function flush() {
        const save = pending.current;
        pending.current = null;
        if (!save) return;
        try {
            await save();
            setState(pending.current ? "saving" : "saved");
        } catch {
            setState("error");
        }
    }

    function retry() {
        if (pending.current) schedule(pending.current, 0);
    }

    return { state, schedule, retry };
}

async function patchSettings(body: Record<string, unknown>) {
    const response = await fetch("/api/portfolio/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!response.ok) throw new Error((await response.json().catch(() => ({})) as { error?: string }).error ?? "Unable to save");
}

async function saveProfile(body: Record<string, unknown>) {
    const response = await fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!response.ok) throw new Error((await response.json().catch(() => ({})) as { error?: string }).error ?? "Unable to save");
}

export default function PortfolioEditor({ profile, initialItems, initialSettings }: EditorProps) {
    const [settings, setSettings] = useState<PortfolioSettings>(initialSettings);
    const [items, setItems] = useState<PortfolioItem[]>(initialItems);
    const [title, setTitle] = useState(profile.professional_title ?? "");
    const [bio, setBio] = useState(profile.bio ?? "");
    const [location, setLocation] = useState(profile.location ?? "");
    const [specialisations, setSpecialisations] = useState((profile.details.expertise ?? []).join(", "));
    const [error, setError] = useState("");
    const autosave = useAutosave();

    const document = useMemo(() => buildPortfolioDocument({
        profile: {
            ...profile,
            professional_title: title || null,
            bio: bio || null,
            location: location || null,
            details: { ...profile.details, expertise: specialisations.split(",").map((part) => part.trim()).filter(Boolean) },
        },
        projects: items,
        settings,
        isOwner: true,
    }), [profile, title, bio, location, specialisations, items, settings]);

    function scheduleSettings(patch: Partial<PortfolioSettings>) {
        setSettings((current) => ({ ...current, ...patch }));
        autosave.schedule(() => patchSettings(patch));
    }

    function scheduleProfile() {
        autosave.schedule(() => saveProfile({
            professional_title: title.trim() || null,
            bio: bio.trim(),
            location: location.trim(),
            details: { ...profile.details, expertise: specialisations.split(",").map((part) => part.trim()).filter(Boolean).slice(0, 30) },
        }));
    }

    async function publishNext(published: boolean) {
        setError("");
        try {
            const response = await fetch("/api/portfolio/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ published }) });
            if (!response.ok) throw new Error((await response.json().catch(() => ({})) as { error?: string }).error ?? "Unable to update");
            setSettings((current) => ({ ...current, published, published_at: published ? new Date().toISOString() : null }));
        } catch (publishError) {
            setError(publishError instanceof Error ? publishError.message : "Unable to update publication.");
        }
    }

    function moveItem(index: number, delta: number) {
        const next = [...items];
        const target = index + delta;
        if (target < 0 || target >= next.length) return;
        [next[index], next[target]] = [next[target], next[index]];
        setItems(next);
        autosave.schedule(() => fetch("/api/portfolio", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ order: next.map((item) => item.id) }) }).then((response) => {
            if (!response.ok) throw new Error("Unable to save order");
        }));
    }

    async function toggleVisibility(item: PortfolioItem) {
        const nextValue = !item.is_published;
        setItems((current) => current.map((candidate) => candidate.id === item.id ? { ...candidate, is_published: nextValue } : candidate));
        try {
            await fetch("/api/portfolio", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id, is_published: nextValue }) });
        } catch {
            setItems((current) => current.map((candidate) => candidate.id === item.id ? { ...candidate, is_published: item.is_published } : candidate));
            setError("Visibility could not be saved.");
        }
    }

    async function removeItem(item: PortfolioItem) {
        if (!window.confirm(`Delete “${item.title}”? Its uploaded files will be removed too.`)) return;
        setItems((current) => current.filter((candidate) => candidate.id !== item.id));
        try {
            await fetch("/api/portfolio", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id }) });
        } catch {
            setItems((current) => [...current, item]);
            setError("The project could not be removed.");
        }
    }

    const visibility = settings.section_visibility;

    return <main className={editorial.page}>
        <div className={styles.container}>
            <header className={styles.head}>
                <div>
                    <p className={styles.kicker}>Portfolio editor</p>
                    <h1 className={editorial.pageTitle}>Your Portfolio</h1>
                </div>
                <div className={editorial.pillRow}>
                    <span className={styles.saveState} data-state={autosave.state === "idle" ? "saved" : autosave.state} role="status" aria-live="polite">
                        {autosave.state === "saving" ? "Saving…" : autosave.state === "error" ? "Unable to save" : "Saved"}
                        {autosave.state === "error" && <button type="button" onClick={autosave.retry} style={{ marginLeft: 8, textDecoration: "underline" }}>Retry</button>}
                    </span>
                    <Pill href={`/p/${profile.slug}`} variant="quiet">View public profile ↗</Pill>
                    <Pill href="/profile/projects" variant="quiet">All projects</Pill>
                </div>
            </header>

            <div className={styles.editorLayout}>
                <section aria-label="Live portfolio preview">
                    <div className={styles.previewFrame}>
                        <PortfolioDocumentView data={document} showChrome />
                    </div>
                    <div className={styles.navRow}>
                        <Pill variant="quiet" onClick={() => window.open(`/p/${profile.slug}?preview=1`, "_blank", "noopener")}>
                            Print / save as PDF
                        </Pill>
                        <span className={styles.note}>Opens the designed portfolio — use your browser’s “Save as PDF”.</span>
                    </div>
                </section>

                <aside className={styles.editorControls} aria-label="Portfolio controls">
                    <div className={styles.controlCard}>
                        <h2>Publishing</h2>
                        <p className={styles.note}>{settings.published ? "Live at /p/" + profile.slug : "Draft — visitors cannot see it yet."}</p>
                        {settings.published
                            ? <Pill variant="quiet" onClick={() => void publishNext(false)}>Unpublish</Pill>
                            : <Pill variant="blue" onClick={() => void publishNext(true)} disabled={items.filter((item) => item.is_published).length === 0}>Publish portfolio</Pill>}
                    </div>

                    <div className={styles.controlCard}>
                        <h2>Template</h2>
                        <div role="radiogroup" aria-label="Template">
                            {PORTFOLIO_TEMPLATES.map((entry) => (
                                <label key={entry.id} className={styles.templateOption}>
                                    <input
                                        type="radio"
                                        name="template"
                                        checked={settings.template === entry.id}
                                        onChange={() => scheduleSettings({ template: entry.id as PortfolioTemplateId })}
                                    />
                                    <span><strong>{entry.number} · {entry.name}</strong><br />{entry.direction}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className={styles.controlCard}>
                        <h2>Sections</h2>
                        {(["projects", "about", "contact"] as const).map((key) => (
                            <label key={key} className={styles.templateOption}>
                                <input type="checkbox" checked={visibility[key]} onChange={(event) => scheduleSettings({ section_visibility: { ...visibility, [key]: event.target.checked } })} />
                                <span>{key === "projects" ? "Projects" : key === "about" ? "About" : "Contact"}</span>
                            </label>
                        ))}
                        <label className={styles.templateOption}>
                            <span>Accent colour</span>
                            <input
                                type="color"
                                aria-label="Accent colour"
                                value={settings.accent_color ?? "#1D70E8"}
                                onChange={(event) => scheduleSettings({ accent_color: event.target.value })}
                            />
                        </label>
                    </div>

                    <div className={styles.controlCard}>
                        <h2>Profile</h2>
                        <label className={styles.field}>
                            <span>Professional title</span>
                            <input value={title} onChange={(event) => { setTitle(event.target.value); scheduleProfile(); }} maxLength={120} />
                        </label>
                        <label className={styles.field}>
                            <span>Location</span>
                            <input value={location} onChange={(event) => { setLocation(event.target.value); scheduleProfile(); }} maxLength={100} />
                        </label>
                        <label className={styles.field}>
                            <span>Biography</span>
                            <textarea value={bio} onChange={(event) => { setBio(event.target.value); scheduleProfile(); }} rows={4} maxLength={1000} />
                        </label>
                        <label className={styles.field}>
                            <span>Skills & specialisations</span>
                            <input value={specialisations} onChange={(event) => { setSpecialisations(event.target.value); scheduleProfile(); }} placeholder="Comma separated" />
                        </label>
                        <Pill variant="quiet" size="small" href="/profile/edit" flat>Edit full profile</Pill>
                    </div>

                    <div className={styles.controlCard}>
                        <h2>Projects <span className={styles.note}>({items.length})</span></h2>
                        {items.length === 0 && <p className={styles.note}>No projects yet. <Link href="/portfolio/create">Create your portfolio</Link> or <Link href="/profile/projects/new">add a project</Link>.</p>}
                        {items.map((item, index) => (
                            <div key={item.id} className={styles.projectRow}>
                                <div className={styles.projectInfo}>
                                    <strong>{item.title}</strong>
                                    <span>{item.images.length} file{item.images.length === 1 ? "" : "s"}{item.is_published ? "" : " · hidden"}</span>
                                </div>
                                <div className={styles.projectActions}>
                                    <button type="button" aria-label="Move up" onClick={() => moveItem(index, -1)} disabled={index === 0}>↑</button>
                                    <button type="button" aria-label="Move down" onClick={() => moveItem(index, 1)} disabled={index === items.length - 1}>↓</button>
                                    <button type="button" onClick={() => void toggleVisibility(item)}>{item.is_published ? "Hide" : "Show"}</button>
                                    <button type="button" onClick={() => void removeItem(item)}>Delete</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </aside>
            </div>
            {error && <p className={styles.fieldError} role="alert" style={{ marginTop: 18 }}>{error}</p>}
        </div>
    </main>;
}