export default function GamePageLoading() {
  return (
    <main className="game-page game-loading" aria-busy="true" aria-label="Loading game page">
      <header className="game-header">
        <span className="wordmark">
          <span className="wordmark-mark">G</span>
          <span>GAMOPEDIA</span>
        </span>
        <span className="archive-loading-status">OPENING GAME FILE</span>
      </header>
      <section className="game-hero game-loading-hero">
        <div className="game-hero-content">
          <div className="hero-game-copy">
            <span className="game-loading-eyebrow" />
            <span className="game-loading-title" />
            <div className="hero-meta">
              <span className="game-loading-tag" />
              <span className="game-loading-tag short" />
              <span className="game-loading-tag tiny" />
            </div>
          </div>
          <div className="hero-release">
            <span className="game-loading-date-label" />
            <span className="game-loading-date" />
          </div>
        </div>
        <span className="game-loading-progress">OPENING GAME FILE</span>
      </section>
      <div className="game-content">
        <section className="game-overview">
          <div className="section-heading">
            <span className="eyebrow">THE STORY SO FAR</span>
            <span className="section-rule" />
          </div>
          <div className="overview-grid">
            <span className="game-loading-subhead" />
            <div className="game-loading-lines">
              <i />
              <i />
              <i />
              <i />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
