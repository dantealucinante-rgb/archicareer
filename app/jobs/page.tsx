import Link from "next/link";
import type { Metadata } from "next";
import type { JobListing, JobType, JobPayType } from "@/types";
import { getJobListings, getApplicationCounts } from "@/lib/queries/jobs";
import { getCurrentUser } from "@/lib/auth";
import { SortingOptions } from "@/lib/queries/profiles";
import { absoluteUrl, pageMetadata, safeJsonLd } from "@/lib/seo";
import { breadcrumbNode, jsonLdGraph, webPageNode } from "@/lib/structured-data";
import { createPublicClient } from "@/lib/supabase/server";
import Image from "next/image";
import { MarketingHeader } from "@/app/components/MarketingChrome";
import { formatCommunityDate } from "@/lib/date-format";
import JobFilterForm from "@/app/components/jobs/JobFilterForm";
import styles from "@/app/(marketing)/landing.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
 title: "Architecture and Construction Jobs",
 description: "Find architecture and construction jobs, internships, competitions, and opportunities from studios and companies across Nigeria.",
 path: "/jobs",
});

function firmInitials(name: string) {
 return name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join("").toUpperCase() || "AC";
}

function payLabel(value: JobPayType) {
 return value === "paid" ? "Paid" : value === "unpaid" ? "Unpaid" : "Pay not disclosed";
}

function formatApplicantCount(n: number): string {
 if (n >= 20) return "20+ applicants";
 if (n >= 5) return "5+ applicants";
 return `${n} applicant${n === 1 ? "" : "s"}`;
}

interface JobsPageProps {
 searchParams: Promise<{
  search?: string;
  location?: string;
  pay?: string;
  type?: string;
  sort?: string;
 }>;
}

export default async function JobsPage({ searchParams }: JobsPageProps) {
 const params = await searchParams;
 const search = params.search?.trim() || undefined;
 const location = params.location?.trim() || undefined;
 const payType = ["paid", "unpaid", "not_disclosed"].includes(params.pay ?? "") ? (params.pay as JobPayType) : undefined;
 const type = ["internship", "job", "competition"].includes(params.type ?? "") ? (params.type as JobType) : undefined;
 const sort = ["newest", "oldest"].includes(params.sort ?? "") ? params.sort : "newest";

 const sorting: SortingOptions =
  sort === "oldest" ? { sortBy: "created_at", ascending: true }
  : { sortBy: "created_at", ascending: false };

 const [{ data: jobs, error: jobsError }, { user }, applicationCounts] = await Promise.all([
  getJobListings({ type, location, pay_type: payType, search }, { limit: 50, offset: 0 }, sorting),
  getCurrentUser(),
  getApplicationCounts(),
 ]);

 const firmUserIds = [...new Set((jobs ?? []).map((job) => job.user_id).filter((userId): userId is string => Boolean(userId)))];
 const { data: firmProfiles } = firmUserIds.length > 0
  ? await createPublicClient().from("profiles").select("user_id, avatar_url").in("user_id", firmUserIds)
  : { data: [] as { user_id: string; avatar_url: string | null }[] };
 const firmAvatars = new Map((firmProfiles ?? []).map((firmProfile) => [firmProfile.user_id, firmProfile.avatar_url]));

 const activeFilters = [Boolean(search), Boolean(location), Boolean(payType), Boolean(type)].filter(Boolean).length;
 const counts = applicationCounts.data ?? {};
 const totalApplications = Object.values(counts).reduce((sum, n) => sum + n, 0);

 const jobsSchema = jsonLdGraph([
  webPageNode({
   path: "/jobs",
   name: "Architecture Jobs and Internships in Nigeria",
   description: "Current architecture jobs, internships, competitions, and opportunities across Nigeria.",
   type: "CollectionPage",
  }),
  {
   "@type": "ItemList",
   "@id": `${absoluteUrl("/jobs")}#listings`,
   name: "Open architecture and construction opportunities in Nigeria",
   numberOfItems: jobs?.length ?? 0,
   itemListElement: (jobs ?? []).map((job, index) => ({
    "@type": "ListItem",
    position: index + 1,
    url: absoluteUrl(`/jobs/${job.id}`),
    name: `${job.title} at ${job.firm_name}`,
   })),
  },
  breadcrumbNode([
   { name: "Home", path: "/" },
   { name: "Jobs and opportunities", path: "/jobs" },
  ]),
 ]);

 return (
  <>
   <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jobsSchema) }} />
   <div className={styles.landingPage}>
    <MarketingHeader authenticated={Boolean(user)} />

    <main id="home" className="min-h-screen bg-paper text-ink font-sans selection:bg-redline selection:text-paper pb-16 sm:pb-0">
     <div className={styles.opportunities}>
      <div className={styles.opportunityHeading}>
       <h1 id="opportunities-title">Jobs</h1>
      </div>

      <JobFilterForm
       type={type ?? ""}
       location={location ?? ""}
       pay={payType ?? ""}
       sort={sort ?? "newest"}
       search={search ?? ""}
      />

      {activeFilters > 0 ? (
       <div className={styles.jobFilterActions}>
        <span className={styles.jobClearFilters}>{activeFilters} active</span>
        <Link href="/jobs" className={`${styles.pillButton} ${styles.jobBrowse}`}>Clear</Link>
       </div>
      ) : null}

      <h2 className="sr-only">Current architecture and construction job listings</h2>
      <div className={styles.jobBoard}>
       {jobsError ? (
        <div className={styles.jobEmpty}>
         <p>The current listings could not load.</p>
         <span>Visit the jobs board to check available opportunities.</span>
        </div>
       ) : jobs && jobs.length > 0 ? (
        <>
         {jobs.map((job: JobListing) => {
          const count = counts[job.id] ?? 0;
          const avatarUrl = firmAvatars.get(job.user_id ?? "");
          return (
           <article key={job.id} className={styles.jobRow}>
            <div className={styles.jobLogo}>
             {avatarUrl ? <Image src={avatarUrl} alt="" width={44} height={44} className="object-cover" /> : <span className={styles.jobLogoFallback}>{firmInitials(job.firm_name)}</span>}
            </div>
            <div className={styles.jobTitle}>
             <p className="font-mono text-[10px] uppercase tracking-widest text-graphite">{job.firm_name} · {job.type}</p>
             <Link href={`/jobs/${job.id}`} className="text-ink font-display text-lg font-semibold leading-tight hover:text-blue">{job.title}</Link>
             {job.description && <p className="mt-1 text-sm text-graphite line-clamp-2">{job.description}</p>}
            </div>
            <p className={styles.jobMeta}>
             <span>{job.location}</span>
             <span>{payLabel(job.pay_type)}</span>
             <span className={styles.jobApplied}>{formatApplicantCount(count)}</span>
             <span className="text-graphite">{formatCommunityDate(job.created_at)}</span>
            </p>
            <Link href={`/jobs/${job.id}`} className={`${styles.jobAction} ${styles.jobBrowse}`}>View</Link>
           </article>
          );
         })}
         <div className={styles.jobBoardFooter}>
          <span>{activeFilters > 0 ? `${totalApplications} total application${totalApplications === 1 ? "" : "s"} across results` : jobs?.length ? "Recently posted openings" : "No open listings are posted right now"}</span>
          <Link href="/jobs" className={`${styles.pillButton} ${styles.jobBrowse}`}>Browse the jobs board</Link>
         </div>
        </>
       ) : (
        <div className={styles.jobEmpty}>
         <p>There are no open opportunities listed right now.</p>
         <span>Visit the jobs board for updates.</span>
        </div>
       )}
      </div>
     </div>

    </main>
   </div>
  </>
 );
}
