import Link from "next/link";
import Image from "next/image";
import Footer from "@/components/Footer/Footer";
import RelatedGamesGrid from "@/components/Game_Page/RelatedGamesGrid";
import { SearchBar } from "@/components/Search_Bar/SearchBar";
import ThemeToggle from "@/components/ThemeToggle";
import type { PlatformArchive } from "@/types/game";

export default function PlatformArchivePage({ archive }: { archive: PlatformArchive }) {
  const start = archive.totalGames ? (archive.page - 1) * archive.pageSize + 1 : 0;
  const end = Math.min(archive.page * archive.pageSize, archive.totalGames);
  const totalPages = Math.ceil(archive.totalGames / archive.pageSize);
  return (
    <main className="series-page">
      <header className="game-header">
        <Link className="wordmark" href="/" aria-label="Gamopedia home">
          <span className="wordmark-mark">G</span>
          <span>GAMOPEDIA</span>
        </Link>
        <div className="game-header-tools">
          <div className="game-header-search">
            <SearchBar compact />
          </div>
          <ThemeToggle compact />
        </div>
      </header>
      <section className="series-hero" aria-labelledby="platform-title">
        <Link className="back-link" href="/">
          ← <span>Search the archive</span>
        </Link>
        <div className="company-identity">
          {archive.logo_image && (
            <div className="company-logo-frame">
              <Image
                src={archive.logo_image}
                alt={`${archive.name} logo`}
                width={284}
                height={160}
                unoptimized
              />
            </div>
          )}
          <div className="company-identity-copy">
            <p className="eyebrow">
              PLATFORM INDEX{archive.generation ? ` · GENERATION ${archive.generation}` : ""}
            </p>
            <h1 id="platform-title">{archive.name}</h1>
          </div>
        </div>
        <p className="series-hero-copy">
          {archive.summary || `Games released for ${archive.name}, listed newest first.`}
        </p>
      </section>
      <div className="series-content">
        <section className="series-games-section" aria-labelledby="platform-games-title">
          <div className="section-heading">
            <span className="eyebrow">THE LIBRARY</span>
            <span className="section-rule" />
          </div>
          <div className="section-title-row related-games-title-row">
            <h2 id="platform-games-title">Games for {archive.abbreviation || archive.name}</h2>
            <span>
              {archive.totalGames
                ? `${start}–${end} of ${archive.totalGames} titles`
                : "No titles indexed"}
            </span>
          </div>
          <RelatedGamesGrid
            games={archive.games}
            label={`No games are currently listed for ${archive.name}.`}
          />
          {archive.totalGames > archive.pageSize && (
            <nav className="series-pagination" aria-label="Platform game pages">
              {archive.page > 1 ? (
                <Link href={`/platform/${archive.id}?page=${archive.page - 1}`}>
                  ← Previous titles
                </Link>
              ) : (
                <span aria-hidden="true" />
              )}
              <span>
                Page {archive.page} of {totalPages}
              </span>
              {archive.page < totalPages ? (
                <Link href={`/platform/${archive.id}?page=${archive.page + 1}`}>More titles →</Link>
              ) : (
                <span aria-hidden="true" />
              )}
            </nav>
          )}
        </section>
      </div>
      <Footer />
    </main>
  );
}
