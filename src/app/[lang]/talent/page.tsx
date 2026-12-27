import { redirect } from "next/navigation";
import { langFromParams, lp } from "@/i18n/config";

/** Companies used to browse every candidate here. Now candidates apply to jobs: old links go to the company's jobs. */
export default async function TalentPage({ params }: { params: Promise<{ lang: string }> }) {
  redirect(lp(await langFromParams(params), "/employers/jobs"));
}
