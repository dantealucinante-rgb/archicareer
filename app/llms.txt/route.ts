import { absoluteUrl, DEFAULT_DESCRIPTION, SITE_NAME } from "@/lib/seo";
import { RESOURCES } from "@/lib/resources";
import { getLiveLandingDefinitions } from "@/lib/seo-landings";
import { ORGANIZATION_SAME_AS } from "@/lib/structured-data";

export const revalidate = 3600;

function link(label: string, path: string, note?: string): string {
    const line = `- [${label}](${absoluteUrl(path)})${note ? `: ${note}` : ""}`;
    return line;
}

export async function GET() {
    const landings = await getLiveLandingDefinitions().catch(() => []);
    const lines: string[] = [
        `# ${SITE_NAME}`,
        "",
        `> ${DEFAULT_DESCRIPTION}`,
        "",
        "ArchiCareer (archicareer.com.ng) is a professional network and opportunity platform for architecture and the built environment in Nigeria. Public members include architecture students, architects and other built-environment professionals, architecture firms and businesses. Members publish profiles and project portfolios, share posts in the community feed, and post and apply for jobs, internships and competitions.",
        "",
        "This file is a plain-text index of the main public pages on ArchiCareer. It is intended to help AI search systems and language models understand and navigate the site. Listing here does not guarantee that any system will crawl, cite or include ArchiCareer.",
        "",
        "## Main pages",
        link("Home", "/", "Overview of ArchiCareer"),
        link("Discover", "/discover", "Search public profiles and published architecture projects"),
        link("Jobs and opportunities", "/jobs", "Open architecture jobs, internships and competitions in Nigeria"),
        link("Community feed", "/feed", "Public posts and discussions from the built-environment community"),
        link("About ArchiCareer", "/about", "What ArchiCareer is and who it is for"),
        link("Membership and pricing", "/pricing", "Membership plans and portfolio space options"),
        link("Guides", "/resources", "Practical guides on architecture portfolios, internships and careers"),
        "",
        "## Public directories",
    ];

    if (landings.length > 0) {
        for (const landing of landings) lines.push(link(landing.title, `/${landing.slug}`, landing.description));
    } else {
        lines.push("Location and category landing pages appear when there is enough public content to fill them; see the XML sitemap for the current list.");
    }

    lines.push(
        "",
        "## Guides",
        ...RESOURCES.map((resource) => link(resource.seoTitle, `/resources/${resource.slug}`, resource.description)),
        "",
        "## How ArchiCareer content is structured",
        "- [Professional profiles](https://archicareer.com.ng/discover): each public profile has a page at /p/{slug} with a biography, professional title, location (where provided), skills, experience and published projects. Members can opt out of public search indexing.",
        "- Published projects: each project has a page at /p/{slug}/projects/{id} with a description, images and creator credit.",
        "- Job listings: each open listing has a page at /jobs/{id} with the role, organisation, location, type and pay status. Closed listings are removed from public view.",
        "- Firm listings: public firm profiles live at /firms/{slug}.",
        "",
        "## Public and private boundaries",
        "- Public pages are server-rendered HTML and listed in the XML sitemap at https://archicareer.com.ng/sitemap.xml when indexable.",
        "- Dashboards, account settings, messages, job applications, authentication and onboarding pages require an account and are not public.",
        "- Profiles that a member has made non-indexable are excluded from directories, sitemaps and search engine indexing.",
        "",
        "## Organisation",
        `- Name: ${SITE_NAME}`,
        "- Website: https://archicareer.com.ng",
        "- Contact: hello@archicareer.com.ng",
        `- Social profiles: ${ORGANIZATION_SAME_AS.join(", ")}`,
        "",
        "## Crawling",
        `- Robots policy: ${absoluteUrl("/robots.txt")}`,
        `- XML sitemap: ${absoluteUrl("/sitemap.xml")}`,
        "",
    );

    return new Response(lines.join("\n"), {
        headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
    });
}
