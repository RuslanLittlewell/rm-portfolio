import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Expand } from "lucide-react";
import ImagePreview from "../shared/ImagePreview";
import type { Slide } from "../../lib/projects";
import s from "./ProjectSlider.module.css";

const BEZEL = 0.045;

type Props = {
  slides: Slide[];
  title: string;
  background: string;
};

export default function ProjectSlider({ slides, title, background }: Props) {
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });
  const [preview, setPreview] = useState(-1);
  const pending = useRef<number | null>(null);

  const images = slides.flatMap((slide) => (slide.type === "image" ? [slide] : []));
  const video = slides.find((slide) => slide.type === "video");

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const items = [...el.children] as HTMLElement[];
    const left = el.scrollLeft;
    let nearest = 0;
    items.forEach((item, i) => {
      if (Math.abs(item.offsetLeft - el.offsetLeft - left) < Math.abs(items[nearest].offsetLeft - el.offsetLeft - left)) {
        nearest = i;
      }
    });
    const end = left + el.clientWidth >= el.scrollWidth - 2;
    const current = end ? items.length - 1 : nearest;
    if (end || pending.current === current) pending.current = null;
    setIndex(current);
    setEdges({ start: left <= 2, end });
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const go = (step: number) => {
    const el = track.current;
    if (!el) return;
    const items = [...el.children] as HTMLElement[];
    const to = Math.max(0, Math.min(items.length - 1, (pending.current ?? index) + step));
    pending.current = to;
    const target = items[to];
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: target.offsetLeft - el.offsetLeft, behavior: smooth ? "smooth" : "auto" });
  };

  if (video) return <VideoStage video={video} background={background} />;
  if (!images.length) return null;

  return (
    <div className={s.slider}>
      <div className={s.stage} style={{ background }}>
        <ul
          ref={track}
          className={s.track}
          onScroll={measure}
          onPointerDown={() => (pending.current = null)}
          onWheel={() => (pending.current = null)}
          tabIndex={0}
          role="region"
          aria-label={`${title} screenshots`}
          aria-roledescription="carousel"
        >
          {images.map((slide, i) => {
            const phone = slide.thumb.height > slide.thumb.width * 1.6;
            const ratio = phone
              ? 1 / ((1 - 2 * BEZEL) * (slide.thumb.height / slide.thumb.width) + 2 * BEZEL)
              : slide.thumb.width / slide.thumb.height;
            return (
              <li
                key={slide.thumb.src}
                className={phone ? `${s.slide} ${s.phoneSlide}` : s.slide}
                style={{ aspectRatio: ratio, "--ratio": ratio } as CSSProperties}
              >
                <button
                  type="button"
                  className={phone ? `${s.shot} ${s.phone}` : s.shot}
                  onClick={() => setPreview(i)}
                  aria-label={`Open screenshot ${i + 1} of ${images.length}`}
                >
                  <img
                    src={slide.thumb.src}
                    width={slide.thumb.width}
                    height={slide.thumb.height}
                    alt={slide.thumb.alt}
                    loading={i < 3 ? "eager" : "lazy"}
                    decoding="async"
                    draggable={false}
                  />
                  <span className={s.zoom} aria-hidden>
                    <Expand />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {images.length > 1 && (
        <div className={s.controls}>
          <span className={s.counter} aria-live="polite">
            {String(index + 1).padStart(2, "0")}
            <span> / {String(images.length).padStart(2, "0")}</span>
          </span>
          <button type="button" onClick={() => go(-1)} disabled={edges.start} aria-label="Previous screenshot">
            <ArrowLeft />
          </button>
          <button type="button" onClick={() => go(1)} disabled={edges.end} aria-label="Next screenshot">
            <ArrowRight />
          </button>
        </div>
      )}

      <ImagePreview
        slides={images.map((slide) => ({ src: slide.full.src, alt: slide.full.alt }))}
        index={preview}
        onClose={() => setPreview(-1)}
        onIndexChange={setPreview}
      />
    </div>
  );
}

function VideoStage({ video, background }: { video: Extract<Slide, { type: "video" }>; background: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.controls = true;
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.preload = "auto";
          el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={s.slider}>
      <div className={`${s.stage} ${s.videoStage}`} style={{ background }}>
        <div className={s.browser}>
          <div className={s.bar} aria-hidden>
            <i />
            <i />
            <i />
            {video.siteUrl && <span>{video.siteUrl}</span>}
          </div>
          <video
            ref={ref}
            poster={video.poster}
            preload="none"
            muted
            loop
            playsInline
            aria-label={video.alt}
          >
            <source src={video.src} type={video.mimeType} />
          </video>
        </div>
      </div>
    </div>
  );
}
