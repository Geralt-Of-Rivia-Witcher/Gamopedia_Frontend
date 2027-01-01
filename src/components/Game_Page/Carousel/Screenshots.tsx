"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { ApiErrorResponse, Screenshot } from "@/types/game";
import type { ScreenshotResult } from "@/types/game";
import MediaRail from "@/components/Game_Page/MediaRail";

function validImageSource(value: string | null | undefined): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

export default function Screenshots({
  gameName,
  hasVideos = false,
}: {
  gameName: string;
  hasVideos?: boolean;
}) {
  const [shots, setShots] = useState<Screenshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const isOpen = selected !== null;

  useEffect(() => {
    let mounted = true;
    fetch("/api/screenshots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gameName }),
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("Screenshot request failed");
        const payload: ScreenshotResult | ApiErrorResponse = await response.json();
        return "results" in payload ? payload.results : [];
      })
      .then((data: Screenshot[]) => {
        const validShots = data.filter((shot) => validImageSource(shot.image));
        if (mounted) setShots(validShots);
      })
      .catch(() => {
        if (mounted) setShots([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [gameName]);

  const move = useCallback(
    (direction: number) =>
      setSelected((index) => {
        if (!shots.length) return null;
        const current = typeof index === "number" ? index : 0;
        return (current + direction + shots.length) % shots.length;
      }),
    [shots.length],
  );
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog || dialog.open) return undefined;
    dialog.showModal();
    closeRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, move]);

  const close = () => {
    if (dialogRef.current?.open) dialogRef.current.close();
    setSelected(null);
  };
  const open = (index: number) => setSelected(index);
  const selectedShot = typeof selected === "number" ? shots[selected] : null;
  const selectedImage = validImageSource(selectedShot?.image);

  if (loading)
    return (
      <div className="media-state" role="status">
        Loading screenshots…
      </div>
    );
  if (!shots.length)
    return (
      <div className="media-state">
        {hasVideos
          ? "No screenshots are listed for this title."
          : "No media is listed for this title."}
      </div>
    );

  return (
    <>
      <div className="section-title-row media-section-title">
        <h2>Scenes from the game</h2>
        <span>
          {shots.length} {shots.length === 1 ? "frame" : "frames"} · browse horizontally
        </span>
      </div>
      <MediaRail label="Game screenshots">
        <div className="screenshot-grid">
          {shots.map((shot, index) => {
            const imageSource = validImageSource(shot?.image);
            if (!imageSource) return null;
            return (
              <button
                className="screenshot-thumb"
                type="button"
                key={shot.id ?? imageSource}
                onClick={() => open(index)}
                aria-label={`View screenshot ${index + 1}`}
              >
                <Image
                  src={imageSource}
                  alt={`${gameName} screenshot ${index + 1}`}
                  fill
                  sizes="(max-width: 760px) 50vw, 33vw"
                  unoptimized
                />
                <span className="thumb-index">FRAME {String(index + 1).padStart(2, "0")}</span>
              </button>
            );
          })}
        </div>
      </MediaRail>
      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-label="Screenshot viewer"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={() => {
          if (selected !== null) setSelected(null);
        }}
      >
        <button
          ref={closeRef}
          type="button"
          className="lightbox-close"
          onClick={close}
          aria-label="Close screenshot"
        >
          ×
        </button>
        {isOpen && shots.length > 1 && (
          <button
            type="button"
            className="lightbox-arrow lightbox-prev"
            onClick={() => move(-1)}
            aria-label="Previous screenshot"
          >
            ←
          </button>
        )}
        <figure>
          {selectedImage ? (
            <Image
              src={selectedImage}
              alt={`${gameName} screenshot ${(selected ?? 0) + 1}`}
              width={selectedShot?.width || 1920}
              height={selectedShot?.height || 1080}
              unoptimized
            />
          ) : (
            <p className="media-state">This screenshot is unavailable.</p>
          )}
          <figcaption>
            {gameName} · {String((selected ?? 0) + 1).padStart(2, "0")} /{" "}
            {String(shots.length).padStart(2, "0")}
          </figcaption>
        </figure>
        {isOpen && shots.length > 1 && (
          <button
            type="button"
            className="lightbox-arrow lightbox-next"
            onClick={() => move(1)}
            aria-label="Next screenshot"
          >
            →
          </button>
        )}
      </dialog>
    </>
  );
}
