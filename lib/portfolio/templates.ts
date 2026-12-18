import type { PortfolioTemplateId } from "@/types";

export interface PortfolioTemplateMeta {
    id: PortfolioTemplateId;
    number: string;
    name: string;
    direction: string;
    characteristics: string;
}

/**
 * The six launch templates. Presentation only — every template renders the
 * same PortfolioDocumentData derived from portfolio_items and profiles, so
 * switching templates never copies or loses project data.
 */
export const PORTFOLIO_TEMPLATES: readonly PortfolioTemplateMeta[] = [
    { id: "editorial", number: "01", name: "Editorial", direction: "Contemporary architecture and design publication.", characteristics: "Large typography, generous whitespace, image-focused project presentation." },
    { id: "studio", number: "02", name: "Studio", direction: "Professional architecture studio.", characteristics: "Structured grids, strong project organisation, prominent project imagery." },
    { id: "minimal", number: "03", name: "Minimal", direction: "Understated and sophisticated.", characteristics: "Restrained typography, neutral backgrounds, clean project presentation." },
    { id: "experimental", number: "04", name: "Experimental", direction: "Contemporary creative portfolio.", characteristics: "Asymmetrical layouts, unconventional image arrangements." },
    { id: "professional", number: "05", name: "Professional", direction: "Career-oriented professional portfolio.", characteristics: "About section, project catalogue, experience and contact information." },
    { id: "archive", number: "06", name: "Archive", direction: "Visual catalogue.", characteristics: "Dense project grid, image-led, chronological organisation." },
] as const;

export const DEFAULT_TEMPLATE: PortfolioTemplateId = "studio";

export function isPortfolioTemplateId(value: unknown): value is PortfolioTemplateId {
    return typeof value === "string" && PORTFOLIO_TEMPLATES.some((template) => template.id === value);
}

export function getPortfolioTemplate(id: unknown): PortfolioTemplateMeta {
    return PORTFOLIO_TEMPLATES.find((template) => template.id === id) ?? PORTFOLIO_TEMPLATES.find((template) => template.id === DEFAULT_TEMPLATE)!;
}