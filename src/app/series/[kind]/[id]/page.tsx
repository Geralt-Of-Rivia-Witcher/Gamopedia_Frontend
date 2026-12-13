import Link from "next/link";
import { notFound } from "next/navigation";
import SeriesArchive from "@/components/Game_Page/SeriesArchive";
import { getSeriesArchive } from "@/lib/igdb";
import type { GameSeriesKind } from "@/types/game";
import type { Metadata } from "next";

interface SeriesPageProps {
  params: Promise<{ kind: string; id: string }>;
  searchParams: Promise<{ page?: string }>;
}

function isGameSeriesKind(value: string): value is GameSeriesKind {
  return value === "franchise" || value === "collection";
}

function parsePage(value: string | undefined): number {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export async function generateMetadata({ params }: SeriesPageProps): Promise<Metadata> {
  const { kind, id } = await params;
  if (!isGameSeriesKind(kind)) return { title: "Game series — Gamopedia" };
  try {
    const archive = await getSeriesArchive(kind, id);
    return archive
      ? { title: `${archive.name} — Gamopedia`, description: `Games in ${archive.name}.` }
      : { title: "Game series — Gamopedia" };
  } catch {
    return { title: "Game series — Gamopedia" };
  }
}

export default async function Page({ params, searchParams }: SeriesPageProps) {
  const [{ kind, id }, { page: requestedPage }] = await Promise.all([params, searchParams]);
  if (!isGameSeriesKind(kind)) notFound();

  let archive: Awaited<ReturnType<typeof getSeriesArchive>>;
  try {
    archive = await getSeriesArchive(kind, id, parsePage(requestedPage));
  } catch {
    return (
      <main className="state-page">
        <div className="state-mark">!</div>
        <p className="eyebrow">CATALOGUE UNAVAILABLE</p>
        <h1>We couldn’t reach the archive.</h1>
        <p className="state-copy">
          The IGDB catalogue may be temporarily unavailable. Try this series again in a moment.
        </p>
        <Link className="text-link" href="/">
          ← Back to search
        </Link>
      </main>
    );
  }
  if (!archive) notFound();
  return <SeriesArchive archive={archive} />;
}
