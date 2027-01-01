export default function ArchivePageLoading() {
  return (
    <main
      className="series-page archive-page-loading"
      aria-busy="true"
      aria-label="Loading archive"
    >
      <header className="game-header">
        <span className="wordmark" aria-hidden="true">
          <span className="wordmark-mark">G</span>
          <span>GAMOPEDIA</span>
        </span>
        <span className="archive-loading-status">OPENING ARCHIVE</span>
      </header>
      <section className="series-hero" aria-hidden="true">
        <span className="archive-loading-back" />
        <span className="eyebrow archive-loading-kicker">INDEX ENTRY</span>
        <span className="archive-loading-heading-large" />
        <span className="archive-loading-copy" />
      </section>
      <div className="series-content">
        <section className="series-games-section" aria-hidden="true">
          <div className="section-heading">
            <span className="eyebrow">THE INDEX</span>
            <span className="section-rule" />
          </div>
          <div className="section-title-row related-games-title-row">
            <span className="archive-loading-heading" />
            <span className="archive-loading-count" />
          </div>
          <div className="related-game-grid">
            {Array.from({ length: 12 }, (_, index) => (
              <div className="archive-loading-card" key={index}>
                <span className="archive-loading-cover" />
                <span className="archive-loading-name" />
                <span className="archive-loading-year" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
