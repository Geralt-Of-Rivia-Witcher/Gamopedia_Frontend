import Link from "next/link";
import Footer from "@/components/Footer/Footer";
import { SearchBar } from "@/components/Search_Bar/SearchBar";
import ThemeToggle from "@/components/ThemeToggle";
import RelatedGamesGrid from "@/components/Game_Page/RelatedGamesGrid";
import type { GameSeriesArchive } from "@/types/game";

export default function SeriesArchive({ archive }: { archive: GameSeriesArchive }) {
  const kindLabel = archive.kind === "franchise" ? "Franchise index" : "Series index";
  const start = archive.totalGames === 0 ? 0 : (archive.page - 1) * archive.pageSize + 1;
  const end = Math.min(archive.page * archive.pageSize, archive.totalGames);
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

      <section className="series-hero" aria-labelledby="series-title">
        <Link className="back-link" href="/">
          ← <span>Search the archive</span>
        </Link>
        <p className="eyebrow">{kindLabel.toUpperCase()}</p>
        <h1 id="series-title">{archive.name}</h1>
        <p className="series-hero-copy">
          Games IGDB groups under this {archive.kind === "franchise" ? "franchise" : "series"}.
          Listed in release order where dates are available.
        </p>
      </section>

      <div className="series-content">
        <section className="series-games-section" aria-labelledby="series-games-title">
          <div className="section-heading">
            <span className="eyebrow">THE INDEX</span>
            <span className="section-rule" />
          </div>
          <div className="section-title-row related-games-title-row">
            <h2 id="series-games-title">Titles in this {archive.kind}</h2>
            <span>
              {archive.totalGames === 0
                ? "No titles indexed"
                : `${start}–${end} of ${archive.totalGames} titles`}
            </span>
          </div>
          <RelatedGamesGrid
            games={archive.games}
            label={`No games are currently listed in this ${archive.kind}.`}
          />
          {archive.totalGames > archive.pageSize && (
            <nav className="series-pagination" aria-label="Series pages">
              {archive.page > 1 ? (
                <Link href={`/series/${archive.kind}/${archive.id}?page=${archive.page - 1}`}>
                  ← Previous titles
                </Link>
              ) : (
                <span aria-hidden="true" />
              )}
              <span>
                Page {archive.page} of {Math.ceil(archive.totalGames / archive.pageSize)}
              </span>
              {archive.page * archive.pageSize < archive.totalGames ? (
                <Link href={`/series/${archive.kind}/${archive.id}?page=${archive.page + 1}`}>
                  More titles →
                </Link>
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
