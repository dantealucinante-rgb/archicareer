import type { MetadataRoute } from "next";
import { SITE_URL, absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: "*",
            allow: ["/"],
            disallow: [
                "/api/",
                "/admin",
                "/dashboard",
                "/messages",
                "/applications",
                "/auth/",
                "/login",
                "/signup",
                "/join",
                "/reset-password",
                "/onboarding",
                "/profile",
                "/settings",
                "/portfolio",
                "/firms/login",
                "/firms/signup",
                "/firms/onboarding",
                "/business/",
                "/jobs/*/edit",
            ],
        },
        sitemap: absoluteUrl("/sitemap.xml"),
        host: SITE_URL,
    };
}
