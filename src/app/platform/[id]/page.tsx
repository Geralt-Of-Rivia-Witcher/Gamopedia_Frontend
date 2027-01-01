import Link from "next/link";
import { notFound } from "next/navigation";
import PlatformArchivePage from "@/components/Game_Page/PlatformArchive";
import { getPlatformArchive } from "@/lib/igdb";
import type { Metadata } from "next";

interface PlatformPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}

function parsePage(value: string | undefined): number {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export async function generateMetadata({ params }: PlatformPageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const archive = await getPlatformArchive(id);
    return archive
      ? {
          title: `${archive.name} games — Gamopedia`,
          description: `Browse games released for ${archive.name}.`,
        }
      : { title: "Platform index — Gamopedia" };
  } catch {
    return { title: "Platform index — Gamopedia" };
  }
}

export default async function Page({ params, searchParams }: PlatformPageProps) {
  const [{ id }, { page }] = await Promise.all([params, searchParams]);
  let archive: Awaited<ReturnType<typeof getPlatformArchive>>;
  try {
    archive = await getPlatformArchive(id, parsePage(page));
  } catch (error: unknown) {
    console.error("Platform archive request failed:", error);
    return (
      <main className="state-page">
        <div className="state-mark">!</div>
        <p className="eyebrow">CATALOGUE UNAVAILABLE</p>
        <h1>We couldn’t reach the archive.</h1>
        <p className="state-copy">
          The IGDB catalogue may be temporarily unavailable. Try this platform index again in a
          moment.
        </p>
        <Link className="text-link" href="/">
          ← Back to search
        </Link>
      </main>
    );
  }
  if (!archive) notFound();
  return <PlatformArchivePage archive={archive} />;
}
