export interface ResourceSection {
    heading: string;
    paragraphs?: string[];
    bullets?: string[];
}

export interface ResourceFaq {
    question: string;
    answer: string;
}

export interface ResourceGuide {
    slug: string;
    eyebrow: string;
    title: string;
    seoTitle: string;
    description: string;
    published: string;
    updated: string;
    intro: string[];
    sections: ResourceSection[];
    faq: ResourceFaq[];
    related: Array<{ label: string; href: string }>;
}

/**
 * Editorial guides published under /resources. Adding a guide here makes it
 * available on the index page, the article route, the XML sitemap and llms.txt.
 */
export const RESOURCES: ResourceGuide[] = [
    {
        slug: "how-to-build-an-architecture-portfolio",
        eyebrow: "Portfolio guide",
        title: "How to build an architecture portfolio that shows how you think",
        seoTitle: "How to Build an Architecture Portfolio: A Practical Guide",
        description: "A practical guide to structuring an architecture portfolio: choosing projects, presenting drawings and process, writing project notes and sharing your work online.",
        published: "2026-12-19",
        updated: "2026-12-19",
        intro: [
            "An architecture portfolio has one job: help a reader understand how you think, what you can make and whether you would be a good fit for a studio, a school or a project. That is true whether you are a student preparing for an internship, a graduate applying for your first role or a practising architect changing direction.",
            "This guide walks through a simple, repeatable way to build a portfolio from real work, without turning it into a design competition of its own.",
        ],
        sections: [
            {
                heading: "1. Decide who the portfolio is for",
                paragraphs: [
                    "Before you choose a template or a single image, write down who will read it and what you want them to conclude. A studio hiring an intern wants evidence of curiosity, drawing and modelling ability and the capacity to take feedback. A client or collaborator wants proof that you can carry a project from brief to delivery. A master's programme may want to see a clear position and a research interest.",
                    "Once you know the reader, choose the projects that speak directly to that conclusion. A portfolio is a curated argument, not an archive.",
                ],
            },
            {
                heading: "2. Choose a small number of strong projects",
                paragraphs: [
                    "Most readers will spend only a few minutes on a first pass. Fewer, well-documented projects usually communicate more than a long list of everything you have ever made.",
                ],
                bullets: [
                    "Lead with your strongest and most relevant project.",
                    "Mix project types and scales so the reader sees range — for example a building, an interior or adaptive reuse piece, and a research or speculative study.",
                    "Include at least one project that shows process: sketches, iterations, physical models or drawings.",
                    "Leave out studio work you cannot explain confidently, and leave out projects you cannot credit honestly.",
                ],
            },
            {
                heading: "3. Give every project the same useful structure",
                paragraphs: [
                    "A consistent structure makes a portfolio easy to scan and easy to remember. For each project, include the essentials a reader needs to make sense of the work.",
                ],
                bullets: [
                    "Title and project type — is it a residence, a commercial scheme, an interior or an academic studio?",
                    "Location and year, if the work has them.",
                    "Your role and contribution — individual or team, and what specifically you did.",
                    "The brief or question: what problem was the project trying to answer?",
                    "The idea, in one or two sentences written in plain language.",
                    "Process work that explains how the idea developed.",
                    "Resolved drawings or images, plus tools used if they help the reader understand the work.",
                ],
            },
            {
                heading: "4. Show process, not only final renders",
                paragraphs: [
                    "Final renders attract attention, but process work is what tells a reader how you think. A small selection of conceptual sketches, a diagram that explains the parti, a sequence showing how a plan changed, or a photograph of a study model can be more persuasive than another polished image.",
                    "Aim for a balance: some work that shows the result and some that shows the reasoning behind it.",
                ],
            },
            {
                heading: "5. Write plainly and specifically",
                paragraphs: [
                    "Portfolio text should sound like a confident colleague explaining a project, not like a press release. Describe what the project is, what you decided and why. Short paragraphs and clear captions do more than long walls of jargon.",
                    "If a drawing needs a caption to be understood, add one. A reader who has to guess what they are looking at will usually move on.",
                ],
            },
            {
                heading: "6. Present images with care",
                bullets: [
                    "Use a consistent aspect ratio and set of margins so projects feel like one body of work.",
                    "Export images at a size that looks sharp on a laptop screen without making the page slow to load.",
                    "Keep each page or section focused on one idea; do not crowd every drawing onto a single sheet.",
                    "Make sure text is readable on a phone as well as on a desktop.",
                ],
            },
            {
                heading: "7. Publish, share and keep it current",
                paragraphs: [
                    "A portfolio that lives only as a PDF is hard for people to find and harder to update. Publishing selected projects on a public profile gives you a shareable link you can send after a conversation, include in an application or add to your CV.",
                    "Update the portfolio as your work develops. Add new projects when they are ready, retire weaker ones and keep your profile and contact links current so the right people can reach you.",
                ],
            },
            {
                heading: "8. Common mistakes to avoid",
                bullets: [
                    "Trying to show everything instead of choosing the strongest work.",
                    "Unfocused project descriptions that list software instead of explaining decisions.",
                    "Reusing other people's drawings or images without clear credit.",
                    "Inconsistent layouts that change style from project to project with no reason.",
                    "Broken links, unreadable text or images that take too long to load.",
                ],
            },
        ],
        faq: [
            {
                question: "How many projects should an architecture portfolio include?",
                answer: "There is no fixed number. Start with your strongest work and include only as many projects as you can present clearly. For most students and early-career designers, a focused selection of well-documented projects communicates more than a long archive.",
            },
            {
                question: "Should an architecture portfolio include student work?",
                answer: "Yes. Academic studio projects, competitions and self-initiated studies are valid portfolio work, especially when you explain the brief, your role and the decisions you made. Label academic work clearly so readers understand the context.",
            },
            {
                question: "Can I publish my architecture portfolio on ArchiCareer?",
                answer: "Yes. Create a profile, add projects with images and descriptions, and publish them. Each published project gets its own public page that you can share with studios, collaborators or clients.",
            },
        ],
        related: [
            { label: "Architecture projects on ArchiCareer", href: "/discover" },
            { label: "Architecture internships in Nigeria: a practical guide", href: "/resources/architecture-internships-in-nigeria" },
            { label: "Architecture careers in Nigeria: pathways and next steps", href: "/resources/architecture-careers-in-nigeria" },
        ],
    },
    {
        slug: "architecture-careers-in-nigeria",
        eyebrow: "Career guide",
        title: "Architecture careers in Nigeria: pathways, roles and next steps",
        seoTitle: "Architecture Careers in Nigeria: Pathways, Roles and Next Steps",
        description: "An overview of where architecture and built-environment professionals work in Nigeria, the routes into practice, and how students and graduates can build experience and find opportunities.",
        published: "2026-12-19",
        updated: "2026-12-19",
        intro: [
            "Architecture in Nigeria is practised in many settings, from small design studios and established practices to developers, construction companies, public agencies and academic institutions. Understanding the range of routes available can help students and early-career professionals make better decisions about where to start.",
            "This guide outlines common pathways and practical steps. It is general careers information, not a substitute for current regulatory or academic advice.",
        ],
        sections: [
            {
                heading: "Where built-environment professionals work",
                paragraphs: [
                    "Training in architecture, design and construction can lead to a wider set of workplaces than many students expect. The roles below often overlap, and professionals move between them over a career.",
                ],
                bullets: [
                    "Architecture and multidisciplinary design practices, working on residential, commercial, institutional and public projects.",
                    "Interior design and space-planning studios.",
                    "Landscape and urban design teams within practices, developers or planning bodies.",
                    "Real estate developers and property companies with in-house design and project teams.",
                    "Construction and engineering firms that coordinate design, documentation and site delivery.",
                    "Government and public agencies involved in planning, infrastructure and public buildings.",
                    "Visualisation, architectural media and design communication studios.",
                    "Manufacturers, suppliers and material businesses serving the construction industry.",
                ],
            },
            {
                heading: "Common entry points for students and graduates",
                paragraphs: [
                    "Most careers begin with some combination of studio experience, internships and a portfolio that demonstrates judgement. Typical entry points include:",
                ],
                bullets: [
                    "Studio internships and industrial attachment placements during study.",
                    "Graduate or assistant roles in architecture practices, where you support drawings, models, documentation and site coordination.",
                    "Technical and documentation roles that build familiarity with construction systems and regulations.",
                    "Visualisation or design-assistance roles that can sit alongside study or practice.",
                    "Research, teaching assistant or studio support roles in academic settings.",
                ],
            },
            {
                heading: "What employers and studios look for",
                paragraphs: [
                    "Job descriptions vary, but the same signals appear repeatedly in applications for design roles.",
                ],
                bullets: [
                    "A portfolio that explains your thinking, not just finished images.",
                    "Clear, accurate drawings and an understanding of how things are built.",
                    "Comfort with relevant software and willingness to learn new tools.",
                    "Written communication that is concise and professional.",
                    "Reliability, curiosity and the ability to respond to feedback.",
                    "Evidence of teamwork, including honest description of your contribution to group projects.",
                ],
            },
            {
                heading: "Registration, education and professional bodies",
                paragraphs: [
                    "Architecture education and professional registration are regulated differently depending on the route you take and the stage of your career. The Architects Registration Council of Nigeria (ARCON) is responsible for registration of architects in Nigeria, and the Nigerian Institute of Architects (NIA) is the professional institute for architects.",
                    "Requirements, examinations and documentation can change, and they differ for students, graduates and professionals trained outside Nigeria. Always confirm the current requirements directly with ARCON, the NIA and your institution before making decisions.",
                ],
            },
            {
                heading: "Building experience early",
                paragraphs: [
                    "Experience is cumulative. Even before graduation, you can build a record of work that shows how you operate: document studio projects properly, volunteer for a student publication or exhibition, enter design competitions, or contribute to a community or campus project.",
                    "After graduation, look for opportunities to see projects through different stages — briefing and concept, developed design, documentation and construction. A role that exposes you to the whole process often teaches more than a narrow task, even if the title is modest.",
                ],
            },
            {
                heading: "Finding opportunities",
                paragraphs: [
                    "Opportunities in Nigeria are shared through practices' own channels, professional networks, schools and job boards. ArchiCareer brings public architecture and built-environment listings, including internships and competitions, into one place so you can browse current openings and apply with a profile that already shows your work.",
                ],
            },
        ],
        faq: [
            {
                question: "What jobs can an architecture graduate do in Nigeria?",
                answer: "Graduates commonly work in design practices, developers, construction firms, interior and landscape teams, planning and public agencies, visualisation studios and material businesses. Some pursue further study, research or teaching.",
            },
            {
                question: "Do I need a portfolio to apply for architecture roles?",
                answer: "For most design-focused roles, yes. A portfolio showing your projects, process and role is often the main way employers assess applicants. A clear online portfolio makes applications and conversations easier.",
            },
            {
                question: "Where can I find architecture jobs and internships in Nigeria?",
                answer: "ArchiCareer lists public architecture jobs, internships and competitions from studios and organisations. You can browse the jobs board and filter by opportunity type, location and pay.",
            },
        ],
        related: [
            { label: "Browse architecture jobs and internships", href: "/jobs" },
            { label: "Architecture internships in Nigeria: a practical guide", href: "/resources/architecture-internships-in-nigeria" },
            { label: "How to build an architecture portfolio", href: "/resources/how-to-build-an-architecture-portfolio" },
        ],
    },
    {
        slug: "architecture-internships-in-nigeria",
        eyebrow: "Internship guide",
        title: "Architecture internships in Nigeria: how to find one and make it count",
        seoTitle: "Architecture Internships in Nigeria: How to Find One and Make It Count",
        description: "What architecture internships involve, how to prepare your portfolio, CV and application, and how to turn an internship in a Nigerian practice into a strong start to your career.",
        published: "2026-12-19",
        updated: "2026-12-19",
        intro: [
            "An internship is often the first real bridge between architecture school and professional practice. It is where students learn how a studio actually runs, how drawings become buildings and how to work alongside clients, consultants and contractors.",
            "This guide covers what to expect, how to prepare and how to make the most of the experience.",
        ],
        sections: [
            {
                heading: "What architecture internships involve",
                paragraphs: [
                    "The day-to-day work depends on the practice and the stage of its projects. Common tasks include:",
                ],
                bullets: [
                    "Producing and revising drawings and models under supervision.",
                    "Assisting with concept studies, diagrams and presentation material.",
                    "Site visits and observation of construction progress.",
                    "Preparing schedules, research on materials and building regulations, or supporting documentation.",
                    "Participating in studio meetings, design reviews and coordination with other disciplines.",
                ],
            },
            {
                heading: "When to start looking",
                paragraphs: [
                    "Start preparing well before your school's attachment period. Some practices plan their intake around academic calendars, while smaller studios hire when a project requires extra hands. Checking early gives you time to improve your portfolio and ask supervisors and lecturers for advice.",
                    "Your school may have specific rules about the duration, supervision and reporting of industrial attachment. Confirm those requirements first so your placement counts.",
                ],
            },
            {
                heading: "What to prepare",
                bullets: [
                    "A short portfolio: a strong selection of academic or personal projects with clear role descriptions and process work.",
                    "A one-page CV that lists education, software, relevant experience and references.",
                    "A brief, specific introduction explaining why you are interested in that practice and what you would like to learn.",
                    "Links to your public profile or online portfolio so a busy reader can review your work without opening large files.",
                    "Samples of drawings, models or visualisations that are genuinely yours, with team contributions stated honestly.",
                ],
            },
            {
                heading: "How to approach practices",
                paragraphs: [
                    "A short, well-researched message works better than a mass email. Mention a project or type of work the practice does, say which stage of study you are in and what you can offer. Attach or link your portfolio and CV, and keep the message easy to forward to the person who makes decisions.",
                    "Follow up once after a reasonable period if you have not heard back. Keep a simple record of where you applied so you do not apply twice by accident.",
                ],
            },
            {
                heading: "Making the most of the internship",
                bullets: [
                    "Ask questions early and write down answers; it shows initiative and saves the team time.",
                    "Keep a weekly log of what you worked on, the drawings you produced and what you learned.",
                    "Ask for feedback on your work and act on it visibly.",
                    "Offer to help with studio tasks that need doing, including model-making, printing and organising reference material.",
                    "At the end, ask whether you can use selected work in your portfolio and how your contribution should be credited. Respect confidentiality and get permission before publishing client material.",
                ],
            },
            {
                heading: "Turning an internship into a next step",
                paragraphs: [
                    "A good internship gives you more than a line on a CV. It gives you a supervisor who knows your work, a clearer sense of the kind of practice you want to join and concrete material for your portfolio. Ask about graduate roles or part-time opportunities before you finish, and stay in touch with the people you worked with.",
                    "If your internship confirms that a different direction suits you better — interior design, visualisation, construction or urban planning — that is useful information too. The experience still counts.",
                ],
            },
        ],
        faq: [
            {
                question: "What should be in an architecture internship application?",
                answer: "Typically a short portfolio, a one-page CV, a brief tailored introduction and links to your online profile or portfolio. Show your own contribution to team work honestly and keep files easy to open.",
            },
            {
                question: "Can I find architecture internships in Nigeria on ArchiCareer?",
                answer: "Yes. ArchiCareer's jobs board includes internships posted by studios and organisations. Public internship listings are collected in one place and updated as new opportunities are posted.",
            },
            {
                question: "Can I use internship work in my portfolio?",
                answer: "Often yes, but ask first. Client projects may be confidential, and practices may ask you to credit the team or omit certain drawings. Get permission in writing where practical and follow the terms of your internship.",
            },
        ],
        related: [
            { label: "Browse architecture internships and opportunities", href: "/jobs" },
            { label: "How to build an architecture portfolio", href: "/resources/how-to-build-an-architecture-portfolio" },
            { label: "Architecture careers in Nigeria: pathways and next steps", href: "/resources/architecture-careers-in-nigeria" },
        ],
    },
];

export function getResource(slug: string): ResourceGuide | undefined {
    return RESOURCES.find((resource) => resource.slug === slug);
}
