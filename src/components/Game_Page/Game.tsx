"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SearchBar } from "../Search_Bar/SearchBar";
import Screenshots from "./Carousel/Screenshots";
import VideoGallery from "./VideoGallery";
import RelatedGamesGrid from "./RelatedGamesGrid";
import Footer from "../Footer/Footer";
import ThemeToggle from "../ThemeToggle";
import { formatDate } from "../../utils/formatDate";
import type { ReactNode } from "react";
import type {
  GameDetails,
  GameEdition,
  GameLanguageSupport,
  NamedEntity,
  RelatedGame,
  StoreListing,
} from "@/types/game";

interface StoreGroupListing {
  id: number | string;
  url: string;
  label: string;
}
interface StoreGroup {
  name: string;
  listings: StoreGroupListing[];
}

function listNames(items?: NamedEntity[]) {
  if (!items?.length) return "Not listed";
  return items
    .map((item) => item.name)
    .filter(Boolean)
    .join(", ");
}

function groupStoreListings(stores: StoreListing[] = [], gameName = ""): StoreGroup[] {
  const groupsByName = new Map<string, StoreGroup & { urls: Set<string> }>();

  stores.forEach((listing) => {
    if (!listing?.url) return;
    const name = listing.store?.name || "Store";
    const groupKey = name.trim().toLocaleLowerCase();
    if (!groupsByName.has(groupKey)) {
      groupsByName.set(groupKey, { name: name.trim(), listings: [], urls: new Set() });
    }
    const group = groupsByName.get(groupKey);
    if (!group) return;
    if (group.urls.has(listing.url)) return;
    group.urls.add(listing.url);

    const title = listing.title?.trim();
    const descriptors = [
      title && title.toLocaleLowerCase() !== gameName.trim().toLocaleLowerCase() ? title : null,
      listing.platform,
      listing.releaseFormat,
      listing.year,
    ].filter(Boolean);
    group.listings.push({
      id: listing.id || listing.url,
      url: listing.url,
      label: descriptors.join(" · ") || "View listing",
    });
  });

  return Array.from(groupsByName.values()).map(({ name, listings }) => {
    const labelCounts = new Map();
    return {
      name,
      listings: listings.map((listing) => {
        const count = (labelCounts.get(listing.label) || 0) + 1;
        labelCounts.set(listing.label, count);
        return count > 1 ? { ...listing, label: `${listing.label} · ${count}` } : listing;
      }),
    };
  });
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="detail-row">
      <dt>{label}</dt>
      <dd>{children || "Not listed"}</dd>
    </div>
  );
}

function CompanyCredits({ companies }: { companies: NamedEntity[] }) {
  return (
    <ul className="company-credit-list">
      {companies.map((company) => (
        <li key={company.id}>
          <Link href={`/company/${company.id}`}>{company.name}</Link>
        </li>
      ))}
    </ul>
  );
}

function LanguageSupportList({ languages }: { languages: GameLanguageSupport[] }) {
  const hasSupportDetails = languages.some((language) => language.supportTypes.length > 0);

  return (
    <div className="language-support">
      <span>{languages.map((language) => language.name).join(" · ")}</span>
      {hasSupportDetails && (
        <details className="language-support-disclosure">
          <summary>Show support details</summary>
          <ul>
            {languages.map((language) => (
              <li key={language.name}>
                <strong>{language.name}</strong>
                {language.supportTypes.length > 0 && (
                  <span>{language.supportTypes.join(", ")}</span>
                )}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function CompletionTime({ data }: { data: GameDetails["game_time_to_beat"] }) {
  if (!data) return null;
  const estimates: Array<[string, number | undefined]> = [
    ["Hastily", data.hastily],
    ["Normally", data.normally],
    ["Completionist", data.completely],
  ];
  const available = estimates.filter(
    (estimate): estimate is [string, number] => typeof estimate[1] === "number" && estimate[1] > 0,
  );
  if (available.length === 0) return null;
  const formatDuration = (seconds: number) => {
    const minutes = Math.round(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const remainder = minutes % 60;
    if (hours === 0) return `${minutes} min`;
    return remainder ? `${hours} hr ${remainder} min` : `${hours} hr`;
  };
  return (
    <section className="completion-time-section" aria-labelledby="completion-time-title">
      <div className="section-heading">
        <span className="eyebrow">THE TIME COMMITMENT</span>
        <span className="section-rule" />
      </div>
      <div className="completion-time-layout">
        <div className="completion-time-intro">
          <h2 id="completion-time-title">How long to beat?</h2>
          <p>Community estimates for different ways to play.</p>
        </div>
        <div>
          <dl className="completion-time-estimates">
            {available.map(([label, seconds]) => (
              <div className="completion-time-estimate" key={label}>
                <dt>{label}</dt>
                <dd>{formatDuration(seconds)}</dd>
                <p>
                  {label === "Hastily"
                    ? "Main story, few extras"
                    : label === "Normally"
                      ? "Main story and some extras"
                      : "All optional content"}
                </p>
              </div>
            ))}
          </dl>
          {typeof data.count === "number" && data.count > 0 && (
            <p className="completion-time-count">
              Based on {data.count.toLocaleString()} submissions
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function ConnectionGroup({ title, games }: { title: string; games: RelatedGame[] }) {
  if (!games.length) return null;
  return (
    <div className="connection-group">
      <h3>{title}</h3>
      <ul className="connection-list">
        {games.map((relatedGame) => (
          <li key={relatedGame.id}>
            <Link className="connection-link" href={`/game/${relatedGame.slug}`}>
              <span>{relatedGame.name}</span>
              <span className="connection-meta">
                {relatedGame.released?.slice(0, 4) || "Release year not listed"}
                <span aria-hidden="true">↗</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Game({ game, editions = [] }: { game: GameDetails; editions?: GameEdition[] }) {
  const [expanded, setExpanded] = useState(false);
  if (!game) return null;
  const ratings = (() => {
    const values: Array<{ label: string; value: number; url?: string; suffix?: string }> = [];
    if (game.aggregated_rating != null)
      values.push({ label: "IGDB critic score", value: Math.round(game.aggregated_rating) });
    if (game.rating != null)
      values.push({ label: "IGDB user score", value: Math.round(game.rating) });
    return values;
  })();

  const description = game.description_raw.replace(/<[^>]*>/g, "").trim();
  const clipped = description.length > 560 && !expanded;
  const storeGroups = groupStoreListings(game.stores, game.name);
  const connections = game.connections;
  const hasConnections =
    connections.series.length > 0 ||
    connections.parent !== null ||
    connections.expansions.length > 0 ||
    connections.downloadable_content.length > 0 ||
    connections.remakes.length > 0 ||
    connections.remasters.length > 0 ||
    connections.ports.length > 0 ||
    connections.standalone_expansions.length > 0;
  const relatedGames: RelatedGame[] = [];
  const relatedGameIds = new Set([game.id]);
  game.similar_games.forEach((relatedGame) => {
    if (!relatedGame.slug || relatedGameIds.has(relatedGame.id) || relatedGames.length >= 6) return;
    relatedGameIds.add(relatedGame.id);
    relatedGames.push(relatedGame);
  });
  const details: Array<[string, ReactNode]> = [
    ["Release date", game.tba ? "To be announced" : formatDate(game.released)],
    [
      "Developer",
      game.developers.length ? <CompanyCredits companies={game.developers} /> : "Not listed",
    ],
    [
      "Publisher",
      game.publishers.length ? <CompanyCredits companies={game.publishers} /> : "Not listed",
    ],
    ["Genres", listNames(game.genres)],
    [
      "Platforms",
      game.platforms.length ? (
        <span className="detail-link-list">
          {game.platforms.map((platform, index) => (
            <span key={platform.id}>
              {index > 0 && ", "}
              <Link href={`/platform/${platform.id}`}>{platform.name}</Link>
            </span>
          ))}
        </span>
      ) : (
        "Not listed"
      ),
    ],
    ["Age rating", game.esrb_rating?.name],
  ];
  const additionalDetails: Array<[string, ReactNode]> = [];
  if (game.themes.length) additionalDetails.push(["Themes", listNames(game.themes)]);
  if (game.game_modes.length) additionalDetails.push(["Game modes", listNames(game.game_modes)]);
  if (game.player_perspectives.length)
    additionalDetails.push(["Player perspective", listNames(game.player_perspectives)]);
  if (game.languages.length)
    additionalDetails.push(["Languages", <LanguageSupportList languages={game.languages} />]);
  details.splice(4, 0, ...additionalDetails);

  return (
    <main className="game-page">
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

      <section
        className="game-hero"
        style={
          game.background_image
            ? {
                "--hero-image": `url("${game.background_image.replace(/"/g, '\\"')}")`,
              }
            : undefined
        }
      >
        <div className="game-hero-content">
          <Link href="/" className="back-link">
            ← <span>All games</span>
          </Link>
          <div className="hero-game-copy">
            <p className="eyebrow">
              {game.tba
                ? "COMING SOON"
                : game.released
                  ? `RELEASED ${game.released.slice(0, 4)}`
                  : "GAME INDEX"}
            </p>
            <h1>{game.name}</h1>
            <div className="hero-meta">
              {game.genres?.slice(0, 3).map((genre) => (
                <span key={genre.id}>{genre.name}</span>
              ))}
              {game.esrb_rating?.name && (
                <span className="age-rating">{game.esrb_rating.name}</span>
              )}
            </div>
          </div>
          <div className="hero-release">
            <span>RELEASE DATE</span>
            <strong>{game.tba ? "TBA" : formatDate(game.released)}</strong>
          </div>
        </div>
        <span className="hero-index">G / {String(game.id || "—").padStart(5, "0")}</span>
      </section>

      <div className="game-content">
        {ratings.length > 0 && (
          <section className="rating-strip" aria-label="Game ratings">
            {ratings.slice(0, 4).map((rating, index) => {
              const card = (
                <span className="rating-card">
                  <span className="rating-number">{rating.suffix || rating.value}</span>
                  <span className="rating-label">{rating.label}</span>
                </span>
              );
              return (
                <div
                  className={`rating-cell${index === 0 ? " rating-cell-featured" : ""}`}
                  key={`${rating.label}-${index}`}
                >
                  {rating.url ? (
                    <a
                      href={rating.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${rating.label}: ${rating.value}`}
                    >
                      {card}
                    </a>
                  ) : (
                    card
                  )}
                </div>
              );
            })}
          </section>
        )}

        <section className="game-overview">
          <div className="section-heading">
            <span className="eyebrow">THE STORY SO FAR</span>
            <span className="section-rule" />
          </div>
          <div className="overview-grid">
            <h2>
              A world
              <br />
              worth knowing.
            </h2>
            <div className="overview-text">
              {description ? (
                <p>{clipped ? `${description.slice(0, 560).trim()}…` : description}</p>
              ) : (
                <p className="muted-copy">No overview has been added for this title yet.</p>
              )}
              {description.length > 560 && (
                <button className="inline-button" onClick={() => setExpanded((value) => !value)}>
                  {expanded ? "Show less ↑" : "Read the full overview ↓"}
                </button>
              )}
            </div>
          </div>
        </section>

        <section className="screenshots-section">
          <div className="section-heading">
            <span className="eyebrow">A CLOSER LOOK</span>
            <span className="section-rule" />
          </div>
          {game.videos?.length > 0 && (
            <>
              <div className="section-title-row">
                <h2>Videos</h2>
                <span>Select a preview to play</span>
              </div>
              <VideoGallery videos={game.videos} />
            </>
          )}
          <div className="section-title-row">
            <h2>Scenes from the game</h2>
            <span>Click an image to enlarge</span>
          </div>
          <Screenshots
            key={game.slug}
            gameName={game.slug}
            hasVideos={Boolean(game.videos?.length)}
          />
        </section>

        <section className="details-section">
          <div className="section-heading">
            <span className="eyebrow">THE RECORD</span>
            <span className="section-rule" />
          </div>
          <div className="details-grid">
            <div className="details-intro">
              <h2>
                Game
                <br />
                details
              </h2>
              <p>The people, dates, and places behind the title.</p>
            </div>
            <dl className="details-list">
              {details.map(([label, value]) => (
                <Detail key={label} label={label}>
                  {value}
                </Detail>
              ))}
            </dl>
          </div>
        </section>

        <CompletionTime data={game.game_time_to_beat} />

        {game.release_timeline.length > 0 && (
          <section className="release-timeline-section" aria-labelledby="release-timeline-title">
            <div className="section-heading">
              <span className="eyebrow">THE RELEASE RECORD</span>
              <span className="section-rule" />
            </div>
            <div className="release-timeline-layout">
              <div className="release-timeline-intro">
                <h2 id="release-timeline-title">
                  A release
                  <br />
                  through time.
                </h2>
                <p>Launch dates across platforms and regions, as listed in IGDB.</p>
              </div>
              <div className="release-timeline-list">
                <ol className="release-timeline">
                  {game.release_timeline.slice(0, 8).map((release) => (
                    <li key={release.id}>
                      <time dateTime={release.date || undefined}>
                        {release.human ||
                          (release.date ? formatDate(release.date) : "Date not listed")}
                      </time>
                      <span className="release-timeline-platform">
                        {release.platform || "Platform not listed"}
                      </span>
                      <span className="release-timeline-region">
                        {release.region || "Region not listed"}
                      </span>
                    </li>
                  ))}
                </ol>
                {game.release_timeline.length > 8 && (
                  <details className="release-timeline-disclosure">
                    <summary>View all {game.release_timeline.length} releases</summary>
                    <ol className="release-timeline release-timeline-extra">
                      {game.release_timeline.slice(8).map((release) => (
                        <li key={release.id}>
                          <time dateTime={release.date || undefined}>
                            {release.human ||
                              (release.date ? formatDate(release.date) : "Date not listed")}
                          </time>
                          <span className="release-timeline-platform">
                            {release.platform || "Platform not listed"}
                          </span>
                          <span className="release-timeline-region">
                            {release.region || "Region not listed"}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </details>
                )}
              </div>
            </div>
          </section>
        )}

        <section className="availability-section">
          <div className="section-heading">
            <span className="eyebrow">WHERE TO FIND IT</span>
            <span className="section-rule" />
          </div>
          <div className="availability-grid">
            <div>
              <h2>Available at</h2>
              {storeGroups.length ? (
                <ul className="link-list">
                  {storeGroups.map((group) => (
                    <li key={group.name}>
                      {group.listings.length === 1 ? (
                        <a href={group.listings[0].url} target="_blank" rel="noreferrer">
                          {group.name}
                          <span>↗</span>
                        </a>
                      ) : (
                        <details className="store-disclosure">
                          <summary>
                            <span>{group.name}</span>
                            <span className="store-disclosure-meta">
                              {group.listings.length} listings
                              <span className="store-disclosure-icon" aria-hidden="true">
                                ⌄
                              </span>
                            </span>
                          </summary>
                          <ul className="store-listings">
                            {group.listings.map((listing) => (
                              <li key={listing.id}>
                                <a href={listing.url} target="_blank" rel="noreferrer">
                                  {listing.label}
                                  <span>↗</span>
                                </a>
                              </li>
                            ))}
                          </ul>
                        </details>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted-copy">No store links listed.</p>
              )}
            </div>
            <div>
              <h2>Related editions</h2>
              {editions.length ? (
                <ul className="edition-list">
                  {editions.slice(0, 8).map((edition) => (
                    <li key={edition.id}>
                      {edition.slug ? (
                        <Link className="edition-link" href={`/game/${edition.slug}`}>
                          {edition.name}
                          <span aria-hidden="true">↗</span>
                        </Link>
                      ) : (
                        edition.name
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted-copy">No related editions listed.</p>
              )}
            </div>
            <div>
              <h2>On the web</h2>
              <ul className="link-list">
                {game.websites?.length ? (
                  game.websites.slice(0, 6).map((site) => (
                    <li key={site.url}>
                      <a href={site.url} target="_blank" rel="noreferrer">
                        {site.type}
                        <span>↗</span>
                      </a>
                    </li>
                  ))
                ) : (
                  <li className="muted-copy">No community links listed.</li>
                )}
              </ul>
            </div>
          </div>
        </section>
        {hasConnections && (
          <section className="connections-section" aria-labelledby="connections-title">
            <div className="section-heading">
              <span className="eyebrow">LINKED IN THE ARCHIVE</span>
              <span className="section-rule" />
            </div>
            <div className="connections-layout">
              <div className="connections-intro">
                <h2 id="connections-title">
                  <span>Connected</span>
                  <span>games.</span>
                </h2>
                <p>Series, continuations, and alternate versions linked to this title.</p>
              </div>
              <div className="connections-groups">
                {connections.series.length > 0 && (
                  <div className="connection-group">
                    <h3>Series &amp; collections</h3>
                    <ul className="connection-list">
                      {connections.series.map((series) => (
                        <li key={`${series.kind}:${series.id}`}>
                          <Link
                            className="connection-link"
                            href={`/series/${series.kind}/${series.id}`}
                          >
                            <span>{series.name}</span>
                            <span className="connection-meta">
                              {series.kind === "franchise" ? "Franchise" : "Series"}
                              <span aria-hidden="true">↗</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {connections.parent && (
                  <ConnectionGroup title="Parent game" games={[connections.parent]} />
                )}
                <ConnectionGroup title="Expansions" games={connections.expansions} />
                <ConnectionGroup
                  title="Additional content"
                  games={connections.downloadable_content}
                />
                <ConnectionGroup title="Remakes" games={connections.remakes} />
                <ConnectionGroup title="Remasters" games={connections.remasters} />
                <ConnectionGroup title="Ports" games={connections.ports} />
                <ConnectionGroup
                  title="Standalone expansions"
                  games={connections.standalone_expansions}
                />
              </div>
            </div>
          </section>
        )}
        <div className="game-data-note">
          GAME INFORMATION PROVIDED BY{" "}
          <a href="https://www.igdb.com/" target="_blank" rel="noreferrer">
            IGDB
          </a>
        </div>
        {relatedGames.length > 0 && (
          <section className="related-games-section" aria-labelledby="related-games-title">
            <div className="section-heading">
              <span className="eyebrow">MORE WORLDS TO EXPLORE</span>
              <span className="section-rule" />
            </div>
            <div className="section-title-row related-games-title-row">
              <h2 id="related-games-title">Similar games</h2>
              <span>Picked from the IGDB catalogue</span>
            </div>
            <RelatedGamesGrid games={relatedGames} label="No similar games are listed." />
          </section>
        )}
      </div>
      <Footer />
    </main>
  );
}

export default Game;
