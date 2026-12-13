import Image from "next/image";
import Link from "next/link";
import Footer from "@/components/Footer/Footer";
import { SearchBar } from "@/components/Search_Bar/SearchBar";
import ThemeToggle from "@/components/ThemeToggle";
import type { CompanyArchive } from "@/types/game";

export default function CompanyArchivePage({ archive }: { archive: CompanyArchive }) {
  const start = archive.totalGames === 0 ? 0 : (archive.page - 1) * archive.pageSize + 1;
  const end = Math.min(archive.page * archive.pageSize, archive.totalGames);
  const totalPages = Math.ceil(archive.totalGames / archive.pageSize);

  return (
    <main className="company-page">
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

      <section className="series-hero" aria-labelledby="company-title">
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
            <p className="eyebrow">DEVELOPER &amp; PUBLISHER INDEX</p>
            <h1 id="company-title">{archive.name}</h1>
          </div>
        </div>
        <p className="series-hero-copy">
          Games credited to this company as developer or publisher in the IGDB catalogue.
        </p>
      </section>

      <div className="series-content">
        <section className="series-games-section" aria-labelledby="company-games-title">
          <div className="section-heading">
            <span className="eyebrow">THE CREDITS</span>
            <span className="section-rule" />
          </div>
          <div className="section-title-row related-games-title-row">
            <h2 id="company-games-title">Games by {archive.name}</h2>
            <span>
              {archive.totalGames === 0
                ? "No titles indexed"
                : `${start}–${end} of ${archive.totalGames} titles`}
            </span>
          </div>
          {archive.games.length > 0 ? (
            <ol className="company-game-list">
              {archive.games.map((game) => (
                <li key={game.id}>
                  <Link className="company-game-link" href={`/game/${game.slug}`}>
                    <span className="company-game-title">{game.name}</span>
                    <span className="company-game-meta">
                      <span className="company-game-year">
                        {game.released?.slice(0, 4) || "Year not listed"}
                      </span>
                      <span className="company-game-roles">
                        {game.roles
                          .map((role) => (role === "developer" ? "Developer" : "Publisher"))
                          .join(" · ")}
                      </span>
                      <span className="company-game-arrow" aria-hidden="true">
                        ↗
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <p className="muted-copy company-empty-state">
              No developer or publisher titles are listed for this company yet.
            </p>
          )}
          {archive.totalGames > archive.pageSize && (
            <nav className="series-pagination" aria-label="Company pages">
              {archive.page > 1 ? (
                <Link href={`/company/${archive.id}?page=${archive.page - 1}`}>
                  ← Previous titles
                </Link>
              ) : (
                <span aria-hidden="true" />
              )}
              <span>
                Page {archive.page} of {totalPages}
              </span>
              {archive.page < totalPages ? (
                <Link href={`/company/${archive.id}?page=${archive.page + 1}`}>More titles →</Link>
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
