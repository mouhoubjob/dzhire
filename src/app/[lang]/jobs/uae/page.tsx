import { CountryPage, countryMetadata } from "@/components/listings/CountryPage";

export const generateMetadata = countryMetadata("ae");
export const dynamic = "force-dynamic";

export default function Page({ params }: { params: Promise<{ lang: string }> }) {
  return <CountryPage country="ae" params={params} />;
}
