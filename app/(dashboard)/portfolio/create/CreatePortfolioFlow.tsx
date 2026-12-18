"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import Pill from "@/app/components/editorial/Pill";
import PortfolioDocumentView from "@/app/components/portfolio-templates/PortfolioDocument";
import editorial from "@/app/components/editorial/editorial.module.css";
import { PORTFOLIO_TEMPLATES } from "@/lib/portfolio/templates";
import { buildPortfolioDocument } from "@/lib/portfolio/document";
import { compressImageForUpload } from "@/lib/image-compression";
import type { PortfolioItem, PortfolioSettings, PortfolioTemplateId, Profile } from "@/types";
import styles from "../portfolio.module.css";

const STAGE_COUNT = 5;
const STAGE_LABELS = ["Introduction", "Your details", "Your projects", "Generate", "Preview & publish"];
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const MAX_PDF_BYTES = 5 * 1024 * 1024;

type TrayFile = { key: string; url: string; name: string; kind: "image" | "document" };

type FlowProps = {
    profile: Profile;
    initialItems: PortfolioItem[];
    initialSettings: PortfolioSettings;
};

async function postJson(url: string, body: unknown) {
    const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const payload = await response.json().catch(() => ({})) as { error?: string; item?: PortfolioItem };
    if (!response.ok) throw new Error(payload.error ?? "Something went wrong. Try again.");
    return payload;
}

async function patchJson(url: string, body: unknown) {
    const response = await fetch(url, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const payload = await response.json().catch(() => ({})) as { error?: string; item?: PortfolioItem };
    if (!response.ok) throw new Error(payload.error ?? "Something went wrong. Try again.");
    return payload;
}

export default function CreatePortfolioFlow({ profile, initialItems, initialSettings }: FlowProps) {
    const [stage, setStage] = useState(0);
    const [done, setDone] = useState(false);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    // Stage 2 — personal information (prefilled from the ArchiCareer account).
    const [title, setTitle] = useState(profile.professional_title ?? "");
    const [bio, setBio] = useState(profile.bio ?? "");
    const [location, setLocation] = useState(profile.location ?? "");
    const [specialisations, setSpecialisations] = useState((profile.details.expertise ?? []).join(", "));
    const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url ?? "");
    const avatarInput = useRef<HTMLInputElement>(null);

    // Stage 3 — projects.
    const [items, setItems] = useState<PortfolioItem[]>(initialItems);
    const [tray, setTray] = useState<TrayFile[]>([]);
    const [uploading, setUploading] = useState<{ done: number; total: number } | null>(null);
    const [dragging, setDragging] = useState(false);
    const [draftTitle, setDraftTitle] = useState("");
    const [draftDescription, setDraftDescription] = useState("");
    const [draftCategory, setDraftCategory] = useState("academic");
    const [draftYear, setDraftYear] = useState("");
    const fileInput = useRef<HTMLInputElement>(null);

    // Stage 4 — presentation.
    const [template, setTemplate] = useState<PortfolioTemplateId>(initialSettings.template);
    const [generating, setGenerating] = useState(false);
    const [publishConfirmed, setPublishConfirmed] = useState(false);

    const document = useMemo(() => buildPortfolioDocument({
        profile: { ...profile, professional_title: title, bio: bio || null, location: location || null, avatar_url: avatarUrl || null, details: { ...profile.details, expertise: parseList(specialisations) } },
        projects: items,
        settings: { ...initialSettings, template },
        isOwner: true,
    }), [profile, title, bio, location, avatarUrl, specialisations, items, initialSettings, template]);

    const publishedCount = items.filter((item) => item.is_published).length;
    const canPublish = publishedCount > 0 && publishConfirmed;

    function parseList(value: string) {
        return value.split(",").map((part) => part.trim()).filter(Boolean).slice(0, 30);
    }

    async function saveDetails() {
        setBusy(true);
        setError("");
        try {
            await postJson("/api/profile", {
                professional_title: title.trim() || null,
                bio: bio.trim(),
                location: location.trim(),
                ...(avatarUrl ? { avatar_url: avatarUrl } : {}),
                details: { ...profile.details, expertise: parseList(specialisations) },
            });
            return true;
        } catch (saveError) {
            setError(saveError instanceof Error ? saveError.message : "Unable to save your details.");
            return false;
        } finally {
            setBusy(false);
        }
    }

    async function uploadAvatar(file: File) {
        if (!IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_BYTES) {
            setError("Profile photos must be JPG, PNG or WebP under 3MB.");
            return;
        }
        setBusy(true);
        try {
            const compressed = await compressImageForUpload(file, "avatar");
            const formData = new FormData();
            formData.set("bucket", "avatars");
            formData.set("file", compressed, compressed.name || file.name);
            const response = await fetch("/api/storage", { method: "POST", body: formData });
            const result = await response.json().catch(() => ({})) as { url?: string; error?: string };
            if (!response.ok || !result.url) throw new Error(result.error ?? "Unable to upload your photo.");
            setAvatarUrl(result.url);
            await postJson("/api/profile", { avatar_url: result.url });
        } catch (uploadError) {
            setError(uploadError instanceof Error ? uploadError.message : "Unable to upload your photo.");
        } finally {
            setBusy(false);
        }
    }

    async function handleFiles(files: FileList | File[]) {
        const incoming = Array.from(files).slice(0, 12);
        if (incoming.length === 0) return;
        setError("");
        setUploading({ done: 0, total: incoming.length });
        for (const [index, file] of incoming.entries()) {
            try {
                const isPdf = file.type === "application/pdf";
                const isImage = IMAGE_TYPES.includes(file.type);
                if (!isPdf && !isImage) throw new Error(`${file.name}: use JPG, PNG, WebP or PDF files.`);
                if (file.size > (isPdf ? MAX_PDF_BYTES : MAX_IMAGE_BYTES)) throw new Error(`${file.name} is too large (3MB for images, 5MB for PDFs).`);
                const bucket = isPdf ? "portfolio-documents" : "portfolio-images";
                const payload = isPdf ? file : await compressImageForUpload(file, "portfolio");
                const formData = new FormData();
                formData.set("bucket", bucket);
                formData.set("file", payload, file.name);
                const response = await fetch("/api/storage", { method: "POST", body: formData });
                const result = await response.json().catch(() => ({})) as { url?: string; error?: string };
                if (!response.ok || !result.url) throw new Error(result.error ?? `Unable to upload ${file.name}.`);
                setTray((current) => [...current, { key: `${result.url}-${index}-${Date.now()}`, url: result.url as string, name: file.name, kind: isPdf ? "document" : "image" }]);
            } catch (uploadError) {
                setError(uploadError instanceof Error ? uploadError.message : "An upload failed.");
            } finally {
                setUploading((current) => current ? { ...current, done: current.done + 1 } : current);
            }
        }
        setUploading(null);
    }

    async function createProjectFromTray() {
        if (draftTitle.trim().length < 2) {
            setError("Give the project a title of at least 2 characters.");
            return;
        }
        if (tray.length === 0) {
            setError("Add at least one image or PDF to the project.");
            return;
        }
        setBusy(true);
        setError("");
        try {
            const result = await postJson("/api/portfolio", {
                title: draftTitle.trim(),
                description: draftDescription.trim() || null,
                category: draftCategory,
                project_type: "academic_studio",
                role: "individual",
                status: "academic",
                year: draftYear ? Number(draftYear) : null,
                location: null,
                software_used: [],
                is_published: true,
                imageUrls: tray.map((file) => file.url),
            });
            setItems((current) => [...current, result.item as PortfolioItem]);
            setTray([]);
            setDraftTitle("");
            setDraftDescription("");
            setDraftYear("");
        } catch (saveError) {
            setError(saveError instanceof Error ? saveError.message : "Unable to save the project.");
        } finally {
            setBusy(false);
        }
    }

    async function persistOrder(ordered: PortfolioItem[]) {
        setItems(ordered);
        try {
            await patchJson("/api/portfolio", { order: ordered.map((item) => item.id) });
        } catch (orderError) {
            setError(orderError instanceof Error ? orderError.message : "Unable to save the project order.");
        }
    }

    function moveItem(index: number, delta: number) {
        const next = [...items];
        const target = index + delta;
        if (target < 0 || target >= next.length) return;
        [next[index], next[target]] = [next[target], next[index]];
        void persistOrder(next);
    }

    async function removeItem(item: PortfolioItem) {
        setError("");
        setItems((current) => current.filter((candidate) => candidate.id !== item.id));
        try {
            await fetch("/api/portfolio", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id }) });
        } catch {
            setItems((current) => [...current, item]);
            setError("The project could not be removed.");
        }
    }

    async function toggleItemVisibility(item: PortfolioItem) {
        setItems((current) => current.map((candidate) => candidate.id === item.id ? { ...candidate, is_published: !candidate.is_published } : candidate));
        try {
            await patchJson("/api/portfolio", { id: item.id, is_published: !item.is_published });
        } catch {
            setItems((current) => current.map((candidate) => candidate.id === item.id ? { ...candidate, is_published: item.is_published } : candidate));
            setError("Visibility could not be saved.");
        }
    }

    async function generate() {
        setGenerating(true);
        setError("");
        try {
            // Generation = compile profile + projects into the chosen template.
            // No AI is required; this writes the presentation settings only.
            await patchJson("/api/portfolio/settings", { template });
            setStage(4);
        } catch (generateError) {
            setError(generateError instanceof Error ? generateError.message : "Generation failed. Try again.");
        } finally {
            setGenerating(false);
        }
    }

    async function publish() {
        if (!canPublish) return;
        setBusy(true);
        setError("");
        try {
            await patchJson("/api/portfolio/settings", { published: true });
            setDone(true);
        } catch (publishError) {
            setError(publishError instanceof Error ? publishError.message : "Publishing failed. Try again.");
        } finally {
            setBusy(false);
        }
    }

    async function goNext() {
        setError("");
        if (stage === 1) {
            if (!(await saveDetails())) return;
        }
        setStage((current) => Math.min(current + 1, 4));
    }

    if (done) {
        return <main className={editorial.page}>
            <div className={styles.flow}>
                <div className={styles.flowCard}>
                    <p className={styles.kicker}>Done</p>
                    <h1 className={styles.flowTitle}>Your portfolio is ready.</h1>
                    <p className={styles.flowCopy}>Your work now has a place to be seen.</p>
                    <ul className={styles.stageList}>
                        <li><span className={styles.stageNumber}>✓</span> {items.length} project{items.length === 1 ? "" : "s"} in your portfolio</li>
                        <li><span className={styles.stageNumber}>✓</span> Live at archicareer.com.ng/p/{profile.slug}</li>
                        <li><span className={styles.stageNumber}>✓</span> Template: {PORTFOLIO_TEMPLATES.find((entry) => entry.id === template)?.name}</li>
                    </ul>
                    <div className={styles.navRow}>
                        <Pill href={`/p/${profile.slug}`} variant="blue">View my portfolio</Pill>
                        <Pill href="/feed" variant="quiet">Go to ArchiCareer</Pill>
                    </div>
                </div>
            </div>
        </main>;
    }

    return <main className={editorial.page}>
        <div className={styles.flow}>
            <div className={styles.progress} role="progressbar" aria-valuenow={stage + 1} aria-valuemin={1} aria-valuemax={STAGE_COUNT} aria-label={`Step ${stage + 1} of ${STAGE_COUNT}: ${STAGE_LABELS[stage]}`}>
                {STAGE_LABELS.map((label, index) => (
                    <span key={label} className={`${styles.progressStep} ${index <= stage ? styles.progressStepActive : ""}`} title={label} />
                ))}
            </div>

            <div className={styles.flowCard} key={stage}>
                {stage === 0 && <>
                    <p className={styles.kicker}>Create with ArchiCareer</p>
                    <h1 className={styles.flowTitle}>Let’s put your work out there.</h1>
                    <p className={styles.flowCopy}>Create a portfolio that presents your work, your ideas and what you’re capable of.</p>
                    <ul className={styles.stageList}>
                        <li><span className={styles.stageNumber}>1</span> Add your details</li>
                        <li><span className={styles.stageNumber}>2</span> Upload your work</li>
                        <li><span className={styles.stageNumber}>3</span> Generate your portfolio</li>
                    </ul>
                </>}

                {stage === 1 && <>
                    <p className={styles.kicker}>Step 2 of 5</p>
                    <h1 className={styles.flowTitle}>A little about you.</h1>
                    <p className={styles.flowCopy}>We’ve prefilled what your ArchiCareer account already knows. Everything is editable.</p>
                    <div className={styles.formGrid}>
                        <label className={styles.field}>
                            <span>Full name</span>
                            <input value={profile.name} readOnly aria-readonly title="Change your name in Edit profile" />
                        </label>
                        <label className={styles.field}>
                            <span>Professional title</span>
                            <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Architect, Interior designer, 3D visualiser…" maxLength={120} />
                        </label>
                        <label className={styles.field}>
                            <span>Location</span>
                            <input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Lagos, Nigeria" maxLength={100} />
                        </label>
                        <label className={styles.field}>
                            <span>Professional category</span>
                            <input value={profile.account_type === "firm" || profile.account_type === "business" ? "Firm" : profile.role === "student" ? "Student" : "Professional"} readOnly aria-readonly title="Your category comes from your ArchiCareer account" />
                        </label>
                        <label className={`${styles.field} ${styles.fieldWide}`}>
                            <span>Short introduction</span>
                            <textarea value={bio} onChange={(event) => setBio(event.target.value)} rows={4} maxLength={1000} placeholder="What do you make, and how do you see it?" />
                        </label>
                        <label className={`${styles.field} ${styles.fieldWide}`}>
                            <span>Specialisations (optional)</span>
                            <input value={specialisations} onChange={(event) => setSpecialisations(event.target.value)} placeholder="Comma separated: Residential, Visualisation, Research…" />
                        </label>
                        <div className={styles.field}>
                            <span>Profile photograph</span>
                            <div className={styles.avatarRow}>
                                {avatarUrl ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={avatarUrl} alt="" className={styles.avatarPreview} />
                                ) : <span className={styles.avatarPlaceholder} aria-hidden="true" />}
                                <Pill variant="quiet" size="small" onClick={() => avatarInput.current?.click()} disabled={busy}>
                                    {avatarUrl ? "Replace photo" : "Upload photo"}
                                </Pill>
                                <input ref={avatarInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(event) => {
                                    const file = event.target.files?.[0];
                                    if (file) void uploadAvatar(file);
                                    event.target.value = "";
                                }} />
                            </div>
                        </div>
                    </div>
                </>}

                {stage === 2 && <>
                    <p className={styles.kicker}>Step 3 of 5</p>
                    <h1 className={styles.flowTitle}>Show us what you’ve been working on.</h1>
                    <p className={styles.flowCopy}>Upload your projects. They don’t have to be perfect or professionally documented — sketches, studio work, models, unbuilt ideas and experiments all belong here.</p>

                    <div
                        className={`${styles.uploadZone} ${dragging ? styles.uploadZoneDragging : ""}`}
                        role="button"
                        tabIndex={0}
                        onClick={() => fileInput.current?.click()}
                        onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") fileInput.current?.click(); }}
                        onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={(event) => { event.preventDefault(); setDragging(false); void handleFiles(event.dataTransfer.files); }}
                    >
                        <strong>{uploading ? `Uploading ${uploading.done + 1} of ${uploading.total}…` : "Drag files here, or browse"}</strong>
                        <span>JPG, PNG, WebP images or PDF documents · up to 12 per project</span>
                        {uploading && <span aria-live="polite">{Math.round((uploading.done / Math.max(uploading.total, 1)) * 100)}%</span>}
                        <input ref={fileInput} type="file" multiple accept="image/jpeg,image/png,image/webp,application/pdf" hidden onChange={(event) => {
                            if (event.target.files) void handleFiles(event.target.files);
                            event.target.value = "";
                        }} />
                    </div>

                    {tray.length > 0 && <>
                        <div className={styles.trayList}>
                            {tray.map((file) => (
                                <div key={file.key} className={styles.trayItem}>
                                    {file.kind === "image" ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={file.url} alt={file.name} loading="lazy" />
                                    ) : <span className={styles.trayDoc}>PDF</span>}
                                    <button type="button" className={styles.trayRemove} aria-label={`Remove ${file.name}`} onClick={() => setTray((current) => current.filter((candidate) => candidate.key !== file.key))}>✕</button>
                                </div>
                            ))}
                        </div>
                        <div className={styles.formGrid}>
                            <label className={styles.field}>
                                <span>Project title *</span>
                                <input value={draftTitle} onChange={(event) => setDraftTitle(event.target.value)} maxLength={150} placeholder="e.g. Courtyard Housing Studio" />
                            </label>
                            <label className={styles.field}>
                                <span>Category</span>
                                <select value={draftCategory} onChange={(event) => setDraftCategory(event.target.value)}>
                                    {["academic", "residential", "commercial", "institutional", "landscape", "interior", "urban", "other"].map((value) => <option key={value} value={value}>{value}</option>)}
                                </select>
                            </label>
                            <label className={styles.field}>
                                <span>Year (optional)</span>
                                <input value={draftYear} onChange={(event) => setDraftYear(event.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" placeholder="2026" />
                            </label>
                            <label className={`${styles.field} ${styles.fieldWide}`}>
                                <span>Description (optional)</span>
                                <textarea value={draftDescription} onChange={(event) => setDraftDescription(event.target.value)} rows={2} maxLength={4000} />
                            </label>
                        </div>
                        <Pill variant="blue" onClick={() => void createProjectFromTray()} disabled={busy}>
                            Create project from {tray.length} file{tray.length === 1 ? "" : "s"}
                        </Pill>
                    </>}

                    {items.length > 0 && (
                        <div style={{ marginTop: 26 }}>
                            {items.map((item, index) => (
                                <div key={item.id} className={styles.projectRow}>
                                    {item.images[0]?.image_url && (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={item.images[0].image_url} alt="" className={styles.projectThumb} loading="lazy" />
                                    )}
                                    <div className={styles.projectInfo}>
                                        <strong>{item.title}</strong>
                                        <span>{item.images.length} file{item.images.length === 1 ? "" : "s"}{item.year ? ` · ${item.year}` : ""}{item.is_published ? "" : " · hidden"}</span>
                                    </div>
                                    <div className={styles.projectActions}>
                                        <button type="button" aria-label="Move up" onClick={() => moveItem(index, -1)} disabled={index === 0}>↑</button>
                                        <button type="button" aria-label="Move down" onClick={() => moveItem(index, 1)} disabled={index === items.length - 1}>↓</button>
                                        <button type="button" onClick={() => void toggleItemVisibility(item)}>{item.is_published ? "Hide" : "Show"}</button>
                                        <button type="button" onClick={() => void removeItem(item)}>Delete</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>}

                {stage === 3 && <>
                    <p className={styles.kicker}>Step 4 of 5</p>
                    <h1 className={styles.flowTitle}>Generate my portfolio.</h1>
                    <p className={styles.flowCopy}>We’ll compile your details, select cover images and lay everything out. You can keep refining after this.</p>
                    <ul className={styles.stageList}>
                        <li><span className={styles.stageNumber}>✓</span> Profile information retrieved</li>
                        <li><span className={styles.stageNumber}>✓</span> {items.length} project{items.length === 1 ? "" : "s"} ready</li>
                        <li><span className={styles.stageNumber}>✓</span> Cover images selected automatically</li>
                        <li><span className={styles.stageNumber}>4</span> Building your layout{generating ? "…" : ""}</li>
                    </ul>
                </>}

                {stage === 4 && <>
                    <p className={styles.kicker}>Step 5 of 5</p>
                    <h1 className={styles.flowTitle}>Preview & publish.</h1>
                    <p className={styles.flowCopy}>Pick a template, check the preview, then publish when you’re happy. Nothing goes live until you confirm.</p>
                    <div className={styles.templateGrid} role="radiogroup" aria-label="Portfolio template">
                        {PORTFOLIO_TEMPLATES.map((entry) => (
                            <button
                                key={entry.id}
                                type="button"
                                role="radio"
                                aria-checked={template === entry.id}
                                className={`${styles.templateCard} ${template === entry.id ? styles.templateCardActive : ""}`}
                                onClick={() => {
                                    setTemplate(entry.id);
                                    void patchJson("/api/portfolio/settings", { template: entry.id }).catch(() => setError("Template could not be saved."));
                                }}
                            >
                                <strong>{entry.number} · {entry.name}</strong>
                                <span>{entry.direction}</span>
                            </button>
                        ))}
                    </div>
                    <div className={styles.previewFrame} style={{ marginTop: 22 }}>
                        <PortfolioDocumentView data={document} template={template} showChrome />
                    </div>
                    <label className={styles.confirmRow}>
                        <input type="checkbox" checked={publishConfirmed} onChange={(event) => setPublishConfirmed(event.target.checked)} />
                        <span>I’ve reviewed my portfolio and I’m ready to publish it.</span>
                    </label>
                    {publishedCount === 0 && <p className={styles.fieldError}>Publish at least one project with a title and image before going live.</p>}
                </>}

                {error && <p className={styles.fieldError} role="alert" style={{ marginTop: 18 }}>{error}</p>}

                <div className={styles.navRow}>
                    <div>
                        {stage > 0 && <Pill variant="quiet" onClick={() => setStage((current) => current - 1)} disabled={busy}>← Back</Pill>}
                    </div>
                    <div className={styles.navActionsInline}>
                        {stage < 2 && <Pill variant="quiet" onClick={() => setStage(stage === 1 ? 3 : 2)}>Skip for now</Pill>}
                        {stage === 0 && <Pill variant="blue" onClick={() => setStage(1)}>Get started →</Pill>}
                        {stage === 1 && <Pill variant="blue" onClick={() => void goNext()} disabled={busy}>{busy ? "Saving…" : "Continue →"}</Pill>}
                        {stage === 2 && <Pill variant="blue" onClick={() => setStage(3)}>{items.length === 0 ? "I’ll add projects later →" : "Continue →"}</Pill>}
                        {stage === 3 && <Pill variant="blue" onClick={() => void generate()} disabled={generating || items.length === 0}>{generating ? "Generating…" : "Generate my portfolio"}</Pill>}
                        {stage === 4 && <Pill variant="blue" onClick={() => void publish()} disabled={!canPublish || busy}>{busy ? "Publishing…" : "Publish portfolio"}</Pill>}
                        {stage === 4 && <Pill variant="quiet" href="/portfolio" flat>Finish later</Pill>}
                    </div>
                </div>
                <p className={styles.laterNote}>You can leave at any point — everything you’ve entered is saved and waits for you in <Link href="/portfolio">Your Portfolio</Link>.</p>
            </div>
        </div>
    </main>;
}