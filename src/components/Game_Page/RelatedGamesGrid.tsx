import Image from "next/image";
import Link from "next/link";
import type { RelatedGame } from "@/types/game";

export default function RelatedGamesGrid({
  games,
  label,
  captions,
}: {
  games: RelatedGame[];
  label: string;
  captions?: Readonly<Record<number, string>>;
}) {
  return (
    <div className="related-game-grid">
      {games.map((game) => (
        <Link
          className="related-game-card"
          href={`/game/${game.slug}`}
          key={game.id}
          aria-label={`View ${game.name}`}
        >
          <span className="related-game-cover">
            {game.cover_image ? (
              <Image
                src={game.cover_image}
                alt=""
                fill
                sizes="(max-width: 600px) 44vw, (max-width: 900px) 28vw, 16vw"
                unoptimized
              />
            ) : (
              <span className="related-game-cover-mark" aria-hidden="true">
                G
              </span>
            )}
            <span className="related-game-open" aria-hidden="true">
              ↗
            </span>
          </span>
          <span className="related-game-name">{game.name}</span>
          {game.released && <span className="related-game-year">{game.released.slice(0, 4)}</span>}
          {captions?.[game.id] && <span className="related-game-caption">{captions[game.id]}</span>}
        </Link>
      ))}
      {games.length === 0 && <p className="muted-copy">{label}</p>}
    </div>
  );
}
