import type { PortfolioDocumentData, PortfolioDocumentProject } from "@/lib/portfolio/document";
import "./portfolio-templates.css";

/**
 * Six functioning templates over one shared data structure (IZZO).
 * Every template is a pure renderer of PortfolioDocumentData: responsive,
 * accessible, tolerant of missing optional fields, and identical on the public
 * page and in the live editor preview.
 */

interface TemplateProps {
    data: PortfolioDocumentData;
    /** Where a project card links: detail page when published, anchors in preview. */
    hrefForProject: (project: PortfolioDocumentProject) => string;
    showChrome: boolean;
}

function ProjectMeta({ project }: { project: PortfolioDocumentProject }) {
    const parts = [project.projectType, project.year ? String(project.year) : null, project.location].filter(Boolean);
    if (parts.length === 0) return null;
    return <p className="pt-meta">{parts.join(" · ")}</p>;
}

function DocumentChip({ url, label = "View document (PDF)" }: { url: string; label?: string }) {
    return <a className="pt-document-chip" href={url} target="_blank" rel="noopener noreferrer">{label}</a>;
}

function ProjectImages({ project, compact = false }: { project: PortfolioDocumentProject; compact?: boolean }) {
    const extras = compact ? project.images.slice(0, 3) : project.images.slice(project.cover ? 1 : 0);
    return (
        <div className={compact ? "pt-image-row pt-image-row--compact" : "pt-image-row"}>
            {extras.map((image, index) => image.kind === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={`${image.url}-${index}`} src={image.url} alt={`${project.title} — image ${index + 1}`} loading="lazy" className="pt-image-row-item" />
            ) : (
                <DocumentChip key={`${image.url}-${index}`} url={image.url} />
            ))}
        </div>
    );
}

function CoverImage({ project, className = "pt-cover" }: { project: PortfolioDocumentProject; className?: string }) {
    if (!project.cover || project.cover.kind !== "image") {
        return project.cover?.kind === "document" ? <DocumentChip url={project.cover.url} /> : <div className={`${className} pt-cover pt-cover--empty`} aria-hidden="true" />;
    }
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={className} src={project.cover.url} alt={project.cover ? `${project.title} cover image` : project.title} loading="lazy" />;
}

function ContactLinks({ data }: { data: PortfolioDocumentData }) {
    const { profile } = data;
    const links = [
        profile.websiteUrl ? { href: profile.websiteUrl, label: "Website" } : null,
        profile.instagramUrl ? { href: profile.instagramUrl, label: "Instagram" } : null,
        profile.linkedinUrl ? { href: profile.linkedinUrl, label: "LinkedIn" } : null,
    ].filter((link): link is { href: string; label: string } => link !== null);
    if (links.length === 0) return null;
    return (
        <ul className="pt-contact-links">
            {links.map((link) => <li key={link.label}><a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}<span aria-hidden="true"> ↗</span></a></li>)}
        </ul>
    );
}

function AboutSection({ data, className = "" }: { data: PortfolioDocumentData; className?: string }) {
    const { profile } = data;
    const hasCv = profile.education.length > 0 || profile.experience.length > 0 || profile.skills.length > 0 || profile.expertise.length > 0;
    if (!data.settings.sectionVisibility.about || (!profile.bio && !hasCv)) return null;
    return (
        <section id="about" className={`pt-about ${className}`} aria-label="About">
            <h2 className="pt-about-heading">About</h2>
            {profile.bio && <p className="pt-bio">{profile.bio}</p>}
            <div className="pt-about-columns">
                {profile.education.length > 0 && (
                    <div>
                        <h3 className="pt-subheading">Education</h3>
                        <ul className="pt-list">{profile.education.map((entry) => <li key={entry.id}>{entry.institution}{entry.qualification ? ` — ${entry.qualification}` : ""}{entry.discipline ? ` (${entry.discipline})` : ""}</li>)}</ul>
                    </div>
                )}
                {profile.experience.length > 0 && (
                    <div>
                        <h3 className="pt-subheading">Experience</h3>
                        <ul className="pt-list">{profile.experience.map((entry) => <li key={entry.id}>{entry.role} · {entry.organisation}</li>)}</ul>
                    </div>
                )}
                {(profile.skills.length > 0 || profile.expertise.length > 0) && (
                    <div>
                        <h3 className="pt-subheading">Tools & skills</h3>
                        <ul className="pt-tag-list">{[...profile.expertise, ...profile.skills].map((skill) => <li key={skill} className="pt-tag">{skill}</li>)}</ul>
                    </div>
                )}
            </div>
        </section>
    );
}

function ContactSection({ data }: { data: PortfolioDocumentData }) {
    if (!data.settings.sectionVisibility.contact) return null;
    return (
        <section id="contact" className="pt-contact" aria-label="Contact">
            <h2 className="pt-contact-heading">Get in touch</h2>
            <p className="pt-contact-note">{data.profile.name}{data.profile.location ? ` · ${data.profile.location}` : ""}</p>
            <ContactLinks data={data} />
        </section>
    );
}

type ChromeProps = TemplateProps;

function Nav({ data }: ChromeProps) {
    return (
        <nav className="pt-nav" aria-label="Portfolio">
            <a className="pt-nav-name" href="#top">{data.profile.name}</a>
            <div className="pt-nav-links">
                {data.settings.sectionVisibility.projects && data.projects.length > 0 && <a href="#projects">Work</a>}
                {data.settings.sectionVisibility.about && <a href="#about">About</a>}
                {data.settings.sectionVisibility.contact && <a href="#contact">Contact</a>}
                {data.isOwner && <a href="/portfolio">Edit portfolio</a>}
            </div>
        </nav>
    );
}

/* TEMPLATE 01 · EDITORIAL — publication: oversized type, full-bleed imagery. */
function EditorialTemplate(props: ChromeProps) {
    const { data, hrefForProject } = props;
    const [featured, ...rest] = data.projects;
    return (
        <div className="pt pt-editorial" id="top" style={data.settings.accentColor ? ({ ["--pt-accent" as string]: data.settings.accentColor }) : undefined}>
            {props.showChrome && <Nav {...props} />}
            <header className="pt-editorial-hero">
                <p className="pt-kicker">Portfolio · {new Date().getFullYear()}</p>
                <h1 className="pt-editorial-name">{data.profile.name}</h1>
                {data.profile.headline && <p className="pt-editorial-headline">{data.profile.headline}</p>}
                {data.profile.bio && <p className="pt-editorial-bio">{data.profile.bio}</p>}
                {data.profile.location && <p className="pt-meta">{data.profile.location}</p>}
            </header>
            {data.settings.sectionVisibility.projects && featured && (
                <a className="pt-editorial-featured" href={hrefForProject(featured)}>
                    <CoverImage project={featured} className="pt-editorial-featured-image" />
                    <div className="pt-editorial-featured-copy">
                        <p className="pt-kicker">Selected work</p>
                        <h2>{featured.title}</h2>
                        <ProjectMeta project={featured} />
                        {featured.description && <p className="pt-clamp-4">{featured.description}</p>}
                    </div>
                </a>
            )}
            {data.settings.sectionVisibility.projects && rest.length > 0 && (
                <section id="projects" className="pt-editorial-list" aria-label="Projects">
                    {rest.map((project, index) => (
                        <article key={project.id} className={`pt-editorial-entry ${index % 2 === 1 ? "pt-editorial-entry--reverse" : ""}`}>
                            <a href={hrefForProject(project)} className="pt-editorial-entry-media"><CoverImage project={project} className="pt-editorial-entry-image" /></a>
                            <div className="pt-editorial-entry-copy">
                                <p className="pt-kicker">{String(index + 2).padStart(2, "0")}</p>
                                <h3><a href={hrefForProject(project)}>{project.title}</a></h3>
                                <ProjectMeta project={project} />
                                {project.description && <p className="pt-clamp-6">{project.description}</p>}
                                <ProjectImages project={project} compact />
                            </div>
                        </article>
                    ))}
                </section>
            )}
            <AboutSection data={data} />
            <ContactSection data={data} />
            <footer className="pt-footer">{data.profile.name} · Built with ArchiCareer</footer>
        </div>
    );
}

/* TEMPLATE 02 · STUDIO — structured grid, clear information hierarchy. */
function StudioTemplate(props: ChromeProps) {
    const { data, hrefForProject } = props;
    return (
        <div className="pt pt-studio" id="top" style={data.settings.accentColor ? ({ ["--pt-accent" as string]: data.settings.accentColor }) : undefined}>
            <header className="pt-studio-header">
                {data.profile.avatarUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={data.profile.avatarUrl} alt="" className="pt-avatar" loading="lazy" />
                )}
                <div>
                    <h1 className="pt-studio-name">{data.profile.name}</h1>
                    {data.profile.headline && <p className="pt-studio-headline">{data.profile.headline}</p>}
                    {data.profile.bio && <p className="pt-studio-bio">{data.profile.bio}</p>}
                    {data.profile.location && <p className="pt-meta">{data.profile.location}</p>}
                </div>
            </header>
            {data.settings.sectionVisibility.projects && (
                <section id="projects" className="pt-studio-section" aria-label="Projects">
                    <h2 className="pt-section-heading">Selected work <span className="pt-count">{data.projects.length}</span></h2>
                    <div className="pt-studio-grid">
                        {data.projects.map((project) => (
                            <article key={project.id} className="pt-studio-card">
                                <a href={hrefForProject(project)} className="pt-studio-card-media"><CoverImage project={project} className="pt-studio-card-image" /></a>
                                <div className="pt-studio-card-body">
                                    <h3><a href={hrefForProject(project)}>{project.title}</a></h3>
                                    <ProjectMeta project={project} />
                                    {project.description && <p className="pt-clamp-4">{project.description}</p>}
                                    {project.softwareUsed.length > 0 && <ul className="pt-tag-list">{project.softwareUsed.slice(0, 5).map((tool) => <li key={tool} className="pt-tag">{tool}</li>)}</ul>}
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
            )}
            <AboutSection data={data} />
            <ContactSection data={data} />
            <footer className="pt-footer">{data.profile.name} · Built with ArchiCareer</footer>
        </div>
    );
}

/* TEMPLATE 03 · MINIMAL — restrained, neutral, generous spacing. */
function MinimalTemplate(props: ChromeProps) {
    const { data, hrefForProject } = props;
    return (
        <div className="pt pt-minimal" id="top" style={data.settings.accentColor ? ({ ["--pt-accent" as string]: data.settings.accentColor }) : undefined}>
            <header className="pt-minimal-hero">
                <h1>{data.profile.name}</h1>
                {data.profile.headline && <p>{data.profile.headline}</p>}
                {data.profile.bio && <p className="pt-minimal-bio">{data.profile.bio}</p>}
            </header>
            {data.settings.sectionVisibility.projects && (
                <section id="projects" className="pt-minimal-list" aria-label="Projects">
                    {data.projects.map((project) => (
                        <article key={project.id} className="pt-minimal-item">
                            <a href={hrefForProject(project)} className="pt-minimal-item-link">
                                <span className="pt-minimal-item-title">{project.title}</span>
                                <span className="pt-meta">{[project.projectType, project.year].filter(Boolean).join(" · ")}</span>
                            </a>
                            {project.cover?.kind === "image" && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <a href={hrefForProject(project)}><img src={project.cover.url} alt={`${project.title} cover image`} loading="lazy" className="pt-minimal-image" /></a>
                            )}
                            {project.description && <p className="pt-minimal-description">{project.description}</p>}
                        </article>
                    ))}
                </section>
            )}
            <AboutSection data={data} className="pt-minimal-about" />
            <ContactSection data={data} />
            <footer className="pt-footer">{data.profile.name} · Built with ArchiCareer</footer>
        </div>
    );
}

/* TEMPLATE 04 · EXPERIMENTAL — asymmetry and offsets. */
function ExperimentalTemplate(props: ChromeProps) {
    const { data, hrefForProject } = props;
    return (
        <div className="pt pt-experimental" id="top" style={data.settings.accentColor ? ({ ["--pt-accent" as string]: data.settings.accentColor }) : undefined}>
            <header className="pt-experimental-hero">
                <h1 className="pt-experimental-name"><span>{data.profile.name.split(" ")[0]}</span><em>{data.profile.name.split(" ").slice(1).join(" ")}</em></h1>
                {data.profile.bio && <p className="pt-experimental-bio">{data.profile.bio}</p>}
                {data.profile.avatarUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={data.profile.avatarUrl} alt="" className="pt-experimental-avatar" loading="lazy" />
                )}
            </header>
            {data.settings.sectionVisibility.projects && (
                <section id="projects" className="pt-experimental-grid" aria-label="Projects">
                    {data.projects.map((project, index) => (
                        <article key={project.id} className={`pt-experimental-item pt-experimental-item--${index % 3}`}>
                            <a href={hrefForProject(project)} className="pt-experimental-media"><CoverImage project={project} className="pt-experimental-image" /></a>
                            <div className="pt-experimental-copy">
                                <h3><a href={hrefForProject(project)}>{project.title}</a></h3>
                                <ProjectMeta project={project} />
                                {project.description && <p className="pt-clamp-3">{project.description}</p>}
                            </div>
                        </article>
                    ))}
                </section>
            )}
            <AboutSection data={data} />
            <ContactSection data={data} />
            <footer className="pt-footer">{data.profile.name} · Built with ArchiCareer</footer>
        </div>
    );
}

/* TEMPLATE 05 · PROFESSIONAL — career-oriented catalogue with CV. */
function ProfessionalTemplate(props: ChromeProps) {
    const { data, hrefForProject } = props;
    return (
        <div className="pt pt-professional" id="top" style={data.settings.accentColor ? ({ ["--pt-accent" as string]: data.settings.accentColor }) : undefined}>
            <header className="pt-professional-hero">
                {data.profile.avatarUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={data.profile.avatarUrl} alt="" className="pt-avatar" loading="lazy" />
                )}
                <div>
                    <h1>{data.profile.name}</h1>
                    {data.profile.headline && <p className="pt-professional-headline">{data.profile.headline}</p>}
                    {data.profile.location && <p className="pt-meta">{data.profile.location}</p>}
                </div>
            </header>
            <AboutSection data={data} className="pt-professional-about" />
            {data.settings.sectionVisibility.projects && (
                <section id="projects" className="pt-professional-catalogue" aria-label="Project catalogue">
                    <h2 className="pt-section-heading">Project catalogue</h2>
                    <ol className="pt-professional-list">
                        {data.projects.map((project) => (
                            <li key={project.id} className="pt-professional-row">
                                <a href={hrefForProject(project)} className="pt-professional-row-media"><CoverImage project={project} className="pt-professional-thumb" /></a>
                                <div>
                                    <h3><a href={hrefForProject(project)}>{project.title}</a></h3>
                                    <ProjectMeta project={project} />
                                    {project.role !== "Individual" || project.teamContribution ? <p className="pt-meta">{project.teamContribution ? `Role: ${project.teamContribution}` : project.role}</p> : null}
                                    {project.softwareUsed.length > 0 && <p className="pt-meta">Tools: {project.softwareUsed.join(", ")}</p>}
                                </div>
                            </li>
                        ))}
                    </ol>
                </section>
            )}
            <ContactSection data={data} />
            <footer className="pt-footer">{data.profile.name} · Built with ArchiCareer</footer>
        </div>
    );
}

/* TEMPLATE 06 · ARCHIVE — dense image-led catalogue, chronological. */
function ArchiveTemplate(props: ChromeProps) {
    const { data, hrefForProject } = props;
    const chronological = [...data.projects].sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999));
    return (
        <div className="pt pt-archive" id="top" style={data.settings.accentColor ? ({ ["--pt-accent" as string]: data.settings.accentColor }) : undefined}>
            <header className="pt-archive-hero">
                <h1>{data.profile.name}</h1>
                <p className="pt-meta">{data.projects.length} projects{data.profile.location ? ` · ${data.profile.location}` : ""}</p>
            </header>
            {data.settings.sectionVisibility.projects && (
                <section id="projects" className="pt-archive-grid" aria-label="Project archive">
                    {chronological.map((project) => (
                        <a key={project.id} href={hrefForProject(project)} className="pt-archive-tile">
                            {project.cover?.kind === "image" ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={project.cover.url} alt="" loading="lazy" className="pt-archive-image" />
                            ) : <div className="pt-archive-image pt-archive-image--empty" aria-hidden="true" />}
                            <div className="pt-archive-caption">
                                <span className="pt-archive-title">{project.title}</span>
                                <span className="pt-meta">{[project.projectType, project.year].filter(Boolean).join(" · ")}</span>
                            </div>
                        </a>
                    ))}
                </section>
            )}
            <AboutSection data={data} />
            <ContactSection data={data} />
            <footer className="pt-footer">{data.profile.name} · Built with ArchiCareer</footer>
        </div>
    );
}

const RENDERERS: Record<string, (props: ChromeProps) => React.ReactNode> = {
    editorial: EditorialTemplate,
    studio: StudioTemplate,
    minimal: MinimalTemplate,
    experimental: ExperimentalTemplate,
    professional: ProfessionalTemplate,
    archive: ArchiveTemplate,
};

export interface PortfolioDocumentViewProps {
    data: PortfolioDocumentData;
    /** Template override for live preview/switching. */
    template?: string;
    /** Hide owner chrome inside the editor preview. */
    showChrome?: boolean;
    hrefForProject?: (project: PortfolioDocumentProject) => string;
}

export default function PortfolioDocumentView({ data, template, showChrome = false, hrefForProject }: PortfolioDocumentViewProps) {
    const activeId = template ?? data.settings.template;
    const renderer = RENDERERS[activeId] ?? StudioTemplate;
    return renderer({
        data: { ...data, settings: { ...data.settings, template: (activeId in RENDERERS ? activeId : "studio") as PortfolioDocumentData["settings"]["template"] } },
        hrefForProject: hrefForProject ?? ((project) => `/p/${data.slug}/projects/${project.id}`),
        showChrome,
    });
}