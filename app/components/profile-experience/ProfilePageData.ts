import type { EngagementSummary, FeedPost, PortfolioItem, PortfolioSettings, Profile } from "@/types";

export type PublicProfilePageData = {
  profile: Profile;
  projects: PortfolioItem[];
  projectCount: number;
  /** Owner: their real settings. Visitor: the published settings, or null. */
  portfolioSettings: PortfolioSettings | null;
  portfolioPublished: boolean;
  posts: FeedPost[];
  engagement: Record<string, EngagementSummary>;
  currentUserId: string | null;
  isOwner: boolean;
  profileOwnerId: string | null;
  followers: number;
  following: number;
  isFollowing: boolean;
  isMutual: boolean;
};
