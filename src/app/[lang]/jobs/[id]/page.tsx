import type { Metadata } from "next";
import { ArrowLeft, Banknote, Briefcase, Building2, CalendarDays, MapPin } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ApplyBox } from "@/components/jobs/ApplyBox";
import { alternates, langFromParams, lp } from "@/i18n/config";
import { CONTRACT_LABELS, isUuid, jobDate, type ApplicationStatus, type Job } from "@/lib/jobs/types";
import { getSupabaseServer } from "@/lib/supabase/server";

type Props = { params: Promise<{ lang: string; id: string }> };

/** Row Level Security: an open job for everyone; a closed one only for its company and its applicants. */
const getJob = cache(async (id: string): Promise<Job | null> => {
  const sb = await getSupabaseServer();
  if (!sb || !isUuid(id)) return null;
  const { data } = await sb.from("jobs").select("*").eq("id", id).maybeSingle();
  return data as Job | null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langFromParams(params);
  const { id } = await params;
  const job = await getJob(id);
  if (!job) return { title: "404", robots: { index: false } };
  const title = `${job.title} — ${job.company_name}, ${job.wilaya}`;
  const description = job.description.replace(/\s+/g, " ").slice(0, 155);
  return { title, description, alternates: alternates(lang, `/jobs/${id}`), openGraph: { title, description, url: lp(lang, `/jobs/${id}`) } };
}

export const dynamic = "force-dynamic";

export default async function JobPage({ params }: Props) {
  const lang = await langFromParams(params);
  const { id } = await params;
  const fr = lang === "fr";
  const [job, sb] = await Promise.all([getJob(id), getSupabaseServer()]);
  if (!job || !sb) notFound();
  const {
    data: { user },
  } = await sb.auth.getUser();
  const [{ data: profile }, { data: application }] = user
    ? await Promise.all([
        sb.from("candidate_profiles").select("video_path,cv_path").eq("user_id", user.id).maybeSingle(),
        sb.from("applications").select("status").eq("job_id", job.id).eq("candidate_id", user.id).maybeSingle(),
      ])
    : [{ data: null }, { data: null }];

  const facts = [
    { icon: MapPin, text: job.wilaya },
    { icon: Briefcase, text: CONTRACT_LABELS[lang][job.contract] },
    ...(job.salary ? [{ icon: Banknote, text: job.salary }] : []),
    { icon: CalendarDays, text: jobDate(job.created_at, lang) },
  ];

  return (
    <section className="container-page py-10 sm:py-14">
      <Link href={lp(lang, "/jobs/companies")} className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest">
        <ArrowLeft className="h-4 w-4" /> {fr ? "Toutes les offres" : "All jobs"}
      </Link>
      <div className="mt-5 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <article className="min-w-0">
          <h1 className="text-3xl font-extrabold break-words sm:text-4xl">{job.title}</h1>
          <p className="mt-2 flex items-center gap-2 text-lg font-semibold text-forest">
            <Building2 className="h-5 w-5 shrink-0" /> {job.company_name}
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {facts.map((f) => (
              <li key={f.text} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-sm text-muted">
                <f.icon className="h-4 w-4" /> {f.text}
              </li>
            ))}
          </ul>
          <div className="card mt-6 p-6 leading-relaxed break-words whitespace-pre-line text-ink" dir="auto">{job.description}</div>
        </article>
        <aside className="lg:sticky lg:top-24">
          <ApplyBox
            jobId={job.id}
            company={job.company_name}
            open={job.status === "open" && !job.hidden}
            signedIn={!!user}
            own={user?.id === job.employer_id}
            hasVideo={!!profile?.video_path}
            hasCv={!!profile?.cv_path}
            status={(application?.status as ApplicationStatus) ?? null}
          />
        </aside>
      </div>
    </section>
  );
}
