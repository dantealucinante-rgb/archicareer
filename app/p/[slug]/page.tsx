import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentProfile, getProfileBySlug } from "@/lib/queries/profiles";
import { getPortfolioItemsForProfile } from "@/lib/queries/portfolio";
import { getPortfolioSettingsForOwner, getPublishedPortfolioSettings } from "@/lib/queries/portfolio-settings";
import { getPostsForProfile } from "@/lib/queries/posts";
import { getFollowCounts, getFollowState, getProfileOwnerUserId } from "@/lib/queries/follows";
import { getEngagementSummaries } from "@/lib/queries/engagement";
import { cleanDescription, locationLabel, pageMetadata, safeJsonLd } from "@/lib/seo";
import { profilePageSchema, profileRoleTitle } from "@/lib/structured-data";
import type { AccountType, Profile } from "@/types";
import type { PublicProfilePageData } from "@/app/components/profile-experience/ProfilePageData";
import PublicProfileLayout from "@/app/components/profile-experience/PublicProfileLayout";

interface PageProps { params: Promise<{ slug: string }> }
const labels: Record<AccountType, string> = {
student: "Student",
professional: "Individual professional",
firm: "Firm",
business: "Business",
};

function profileMeta(profile: Pick<Profile, "name" | "bio" | "location" | "professional_title" | "role" | "account_type">) {
const roleTitle = profileRoleTitle(profile);
const locationPart = profile.location ? ` in ${profile.location}` : "";
const title = `${profile.name} — ${roleTitle}${locationPart}`;
const article = /^[aeiou]/i.test(roleTitle) ? "an" : "a";
const fallback = `${profile.name} is ${article} ${roleTitle.toLowerCase()}${profile.location ? ` based in ${locationLabel(profile.location)}` : ""} on ArchiCareer. Explore their profile, skills and published projects.`;
const description = cleanDescription(profile.bio, fallback);
return { title, description };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
const { slug } = await params;
const { data: profile } = await getProfileBySlug(slug);
if (!profile) return { title: { absolute: "Portfolio not found | Archicareer" }, robots: { index: false, follow: false } };
const type = profile.account_type in labels ? profile.account_type : "professional";
const isOrganisation = type === "firm" || type === "business";
const { title, description } = profileMeta(profile);
const { data: projects } = await getPortfolioItemsForProfile(profile.id, 1, 0);
const image = projects?.[0]?.images[0]?.image_url || profile.avatar_url || undefined;
return pageMetadata({
title,
description,
path: `/p/${profile.slug}`,
image,
imageAlt: image ? `${profile.name} — architecture portfolio on ArchiCareer` : undefined,
type: isOrganisation ? "website" : "profile",
});
}

export default async function PublicProfilePage({ params }: PageProps) {
const { slug } = await params;
if (!slug) notFound();
const { data: profile } = await getProfileBySlug(slug);
if (!profile) notFound();

const [projectResult, postResult, currentResult, profileOwnerId, publishedSettings] = await Promise.all([
getPortfolioItemsForProfile(profile.id, 24, 0),
getPostsForProfile(profile.id, 12),
getCurrentProfile(),
getProfileOwnerUserId(profile.id),
getPublishedPortfolioSettings(profile.id),
]);
const meta = profileMeta(profile);
const profileSchema = profilePageSchema(profile, meta);
const projects = projectResult.data ?? [];
const posts = postResult.data ?? [];
const currentProfile = currentResult.data;
const isOwner = currentProfile?.id === profile.id;
// The profile page always stays the profile. Owners get their real settings
// to configure here; visitors only ever see a published portfolio.
const portfolioSettings = isOwner ? await getPortfolioSettingsForOwner(profile.id) : publishedSettings;
const [followCounts, followState] = profileOwnerId ? await Promise.all([
getFollowCounts(profileOwnerId),
getFollowState(currentProfile?.user_id ?? null, profileOwnerId),
]) : [{ followers: 0, following: 0 }, { isFollowing: false, isMutual: false }];
const engagement = await getEngagementSummaries({ portfolioItemIds: projects.map((item) => item.id), postIds: posts.map((post) => post.id) }, currentProfile?.user_id);
const data: PublicProfilePageData = {
profile,
projects,
projectCount: projectResult.count ?? projects.length,
posts,
engagement,
currentUserId: currentProfile?.user_id ?? null,
isOwner,
profileOwnerId,
followers: followCounts.followers,
following: followCounts.following,
isFollowing: followState.isFollowing,
isMutual: followState.isMutual,
portfolioSettings,
portfolioPublished: Boolean(publishedSettings),
};

return <>
<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(profileSchema) }} />
<PublicProfileLayout data={data} />
</>;
}
