import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/queries/profiles";
import { getPortfolioItemsForOwner } from "@/lib/queries/portfolio";
import { getPortfolioSettingsForOwner } from "@/lib/queries/portfolio-settings";
import { getPortfolioTemplate } from "@/lib/portfolio/templates";
import Pill from "@/app/components/editorial/Pill";
import editorial from "@/app/components/editorial/editorial.module.css";
import PortfolioPublishPanel from "./PortfolioPublishPanel";
import styles from "./portfolio.module.css";

export const dynamic = "force-dynamic";

/** "Your Portfolio" — the hub for the ArchiCareer portfolio experience. */
export default async function PortfolioHubPage() {
    const { data: profile } = await getCurrentProfile();
    if (!profile) redirect("/onboarding");

    const [itemsResult, settings] = await Promise.all([
        getPortfolioItemsForOwner(profile.id),
        getPortfolioSettingsForOwner(profile.id),
    ]);
    const items = itemsResult.data ?? [];
    const publishedItems = items.filter((item) => item.is_published);
    const template = getPortfolioTemplate(settings.template);
    const publicUrl = `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://archicareer.com.ng"}/p/${profile.slug}`;
    const cover = publishedItems[0]?.images.find((image) => image.image_url)?.image_url ?? null;
    const lastUpdated = items.reduce((latest, item) => (item.updated_at > latest ? item.updated_at : latest), settings.published_at ?? items[0]?.created_at ?? "");

    return <main className={editorial.page}>
        <div className={styles.container}>
            <header className={styles.head}>
                <div>
                    <p className={styles.kicker}>Create with ArchiCareer</p>
                    <h1 className={editorial.pageTitle}>Your Portfolio</h1>
                </div>
                <div className={editorial.pillRow}>
                    {settings.published && <Pill href={`/p/${profile.slug}`} variant="quiet">View public portfolio ↗</Pill>}
                    {items.length > 0 && <Pill href="/profile/projects" variant="quiet">Manage projects</Pill>}
                    <Pill href="/portfolio/editor" variant="quiet">Open editor</Pill>
                </div>
            </header>

            {items.length === 0 ? (
                <section className={styles.empty}>
                    <h2>Your work deserves to be seen.</h2>
                    <p>Add your existing portfolio or create a new one with ArchiCareer. It takes about three minutes.</p>
                    <div className={styles.actions}>
                        <Pill href="/portfolio/create" variant="blue">Create your portfolio</Pill>
                        {profile.external_portfolio_url && (
                            <Pill href={profile.external_portfolio_url} variant="quiet">Open your external portfolio ↗</Pill>
                        )}
                    </div>
                </section>
            ) : (
                <section className={styles.grid} aria-label="Portfolio status">
                    <div className={styles.card}>
                        <div className={styles.thumb}>
                            {cover ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={cover} alt="" loading="lazy" />
                            ) : <span className={styles.thumbEmpty} aria-hidden="true" />}
                        </div>
                        <dl className={styles.facts}>
                            <div><dt>Status</dt><dd>{settings.published ? "Published" : "Draft — not published yet"}</dd></div>
                            <div><dt>Projects</dt><dd>{items.length}{publishedItems.length !== items.length ? ` (${publishedItems.length} visible)` : ""}</dd></div>
                            <div><dt>Template</dt><dd>{template.number} · {template.name}</dd></div>
                            {lastUpdated && <div><dt>Last updated</dt><dd>{new Date(lastUpdated).toLocaleDateString()}</dd></div>}
                        </dl>
                    </div>
                    <div className={styles.panelColumn}>
                        <PortfolioPublishPanel published={settings.published} projectCount={publishedItems.length} publicUrl={settings.published ? publicUrl : null} />
                        <p className={styles.note}>
                            Your portfolio lives at <Link href={`/p/${profile.slug}`}>archicareer.com.ng/p/{profile.slug}</Link>. Editing never changes the URL.
                        </p>
                        {profile.external_portfolio_url && (
                            <p className={styles.note}>
                                External portfolio: <a href={profile.external_portfolio_url} target="_blank" rel="noopener noreferrer">{profile.external_portfolio_url}</a>
                            </p>
                        )}
                    </div>
                </section>
            )}
        </div>
    </main>;
}