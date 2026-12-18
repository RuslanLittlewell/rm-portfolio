import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export type PreviewSlide = {
  src: string;
  alt: string;
};

type ImagePreviewProps = {
  slides: PreviewSlide[];
  index: number;
  onClose: () => void;
  onIndexChange: (index: number) => void;
};

export default function ImagePreview({
  slides,
  index,
  onClose,
  onIndexChange,
}: ImagePreviewProps) {
  const isOpen = index >= 0 && index < slides.length;
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const go = useCallback(
    (step: number) => {
      if (slides.length < 2) return;
      onIndexChange((index + step + slides.length) % slides.length);
    },
    [index, onIndexChange, slides.length],
  );

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowRight") go(1);
      else if (event.key === "ArrowLeft") go(-1);
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, go, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    openerRef.current = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();
    return () => openerRef.current?.focus?.();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || slides.length < 2) return;
    for (const step of [1, -1]) {
      const preload = new window.Image();
      preload.src = slides[(index + step + slides.length) % slides.length].src;
    }
  }, [isOpen, index, slides]);

  if (!isOpen || typeof document === "undefined") return null;

  const slide = slides[index];
  const controlClass =
    "inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 " +
    "bg-white/10 text-white backdrop-blur-sm transition hover:border-white/40 hover:bg-white/20 " +
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70";

  return createPortal(
    <div
      className="preview-backdrop fixed inset-0 z-100 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={slide.alt}
      onClick={onClose}
    >
      <button
        ref={closeButtonRef}
        type="button"
        className={`${controlClass} absolute right-4 top-4 sm:right-6 sm:top-6`}
        onClick={onClose}
        aria-label="Закрыть превью"
      >
        <X className="h-5 w-5" />
      </button>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            className={`${controlClass} absolute left-4 top-1/2 -translate-y-1/2 sm:left-6`}
            onClick={(event) => {
              event.stopPropagation();
              go(-1);
            }}
            aria-label="Предыдущий кадр"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            className={`${controlClass} absolute right-4 top-1/2 -translate-y-1/2 sm:right-6`}
            onClick={(event) => {
              event.stopPropagation();
              go(1);
            }}
            aria-label="Следующий кадр"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      <figure
        className="preview-figure m-0 flex max-h-full flex-col items-center gap-4"
        onClick={(event) => event.stopPropagation()}
      >
        <img
          key={slide.src}
          src={slide.src}
          alt={slide.alt}
          draggable={false}
          className="max-h-[82vh] w-auto max-w-[86vw] rounded-2xl object-contain shadow-2xl"
        />
        <figcaption className="flex items-center gap-3 text-sm text-zinc-300">
          <span>{slide.alt}</span>
          {slides.length > 1 && (
            <span className="tabular-nums text-zinc-500">
              {index + 1} / {slides.length}
            </span>
          )}
        </figcaption>
      </figure>
    </div>,
    document.body,
  );
}
