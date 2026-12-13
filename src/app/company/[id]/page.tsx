import Link from "next/link";
import { notFound } from "next/navigation";
import CompanyArchivePage from "@/components/Game_Page/CompanyArchive";
import { getCompanyArchive } from "@/lib/igdb";
import type { Metadata } from "next";

interface CompanyPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}

function parsePage(value: string | undefined): number {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export async function generateMetadata({ params }: CompanyPageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const archive = await getCompanyArchive(id);
    return archive
      ? {
          title: `${archive.name} — Gamopedia`,
          description: `Games developed or published by ${archive.name}.`,
        }
      : { title: "Company credits — Gamopedia" };
  } catch {
    return { title: "Company credits — Gamopedia" };
  }
}

export default async function Page({ params, searchParams }: CompanyPageProps) {
  const [{ id }, { page: requestedPage }] = await Promise.all([params, searchParams]);
  let archive: Awaited<ReturnType<typeof getCompanyArchive>>;
  try {
    archive = await getCompanyArchive(id, parsePage(requestedPage));
  } catch {
    return (
      <main className="state-page">
        <div className="state-mark">!</div>
        <p className="eyebrow">CATALOGUE UNAVAILABLE</p>
        <h1>We couldn’t reach the archive.</h1>
        <p className="state-copy">
          The IGDB catalogue may be temporarily unavailable. Try these company credits again in a
          moment.
        </p>
        <Link className="text-link" href="/">
          ← Back to search
        </Link>
      </main>
    );
  }
  if (!archive) notFound();
  return <CompanyArchivePage archive={archive} />;
}
