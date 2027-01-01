import { CountryPage, countryMetadata } from "@/components/listings/CountryPage";

export const generateMetadata = countryMetadata("sa");
export const dynamic = "force-dynamic";

export default function Page({ params }: { params: Promise<{ lang: string }> }) {
  return <CountryPage country="sa" params={params} />;
}
