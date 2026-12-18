"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Photo = { src: string; alt: string; width: number; height: number };
type Album = { photos: Photo[]; position: number };

/** Enhance ordinary image links; the original, uncropped photo still opens without JS. */
export default function Lightbox() {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLAnchorElement | null>(null);
  const [album, setAlbum] = useState<Album | null>(null);
  useEffect(() => {
    function open(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.metaKey ||
        event.button !== 0
      )
        return;
      const link =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>("a.photo-open")
          : null;
      if (!link || !dialog.current) return;
      const group =
        link.closest("[data-photo-gallery]") ??
        link.closest(".role-media,.article-photo,.talk-body");
      const links = group
        ? Array.from(group.querySelectorAll<HTMLAnchorElement>("a.photo-open"))
        : [link];
      const photos = links.map((a) => {
        const img = a.querySelector("img");
        if (!img)
          throw new Error("A gallery link must contain a labeled image.");
        return {
          src: a.href,
          alt: img.alt,
          width: img.naturalWidth || img.width,
          height: img.naturalHeight || img.height,
        };
      });
      event.preventDefault();
      opener.current = link;
      setAlbum({ photos, position: links.indexOf(link) });
      dialog.current.showModal();
      dialog.current.querySelector<HTMLButtonElement>("[data-close]")?.focus();
    }
    document.addEventListener("click", open);
    return () => document.removeEventListener("click", open);
  }, []);

  function move(delta: number) {
    setAlbum(
      (a) =>
        a && {
          ...a,
          position: (a.position + delta + a.photos.length) % a.photos.length,
        },
    );
  }
  const photo = album?.photos[album.position];
  return (
    <dialog
      ref={dialog}
      className="photo-lightbox"
      aria-label="Enlarged photo"
      onClose={() => {
        setAlbum(null);
        opener.current?.focus();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          move(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div className="lightbox-tools">
        <div
          className="lightbox-pager"
          hidden={!album || album.photos.length < 2}
        >
          <button
            type="button"
            aria-label="Previous image"
            onClick={() => move(-1)}
          >
            ←
          </button>
          <span role="status" aria-atomic="true">
            {album && `${album.position + 1} / ${album.photos.length}`}
            <span className="visually-hidden"> {photo?.alt}</span>
          </span>
          <button type="button" aria-label="Next image" onClick={() => move(1)}>
            →
          </button>
        </div>
        <form method="dialog">
          <button data-close type="submit">
            Close
          </button>
        </form>
      </div>
      {photo && (
        <Image
          unoptimized
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
        />
      )}
    </dialog>
  );
}
