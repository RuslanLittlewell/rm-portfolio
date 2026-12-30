import { Fragment, useEffect, useRef, useState, type PointerEvent } from "react";
import { useAnimate } from "motion/react";
import Presenter, { type Side } from "./Presenter";

import { ArrowUpRight } from "lucide-react";
import CategoryWheel, { cursorSide, type WheelItem } from "./CategoryWheel";
import ThemeToggle from "../shared/ThemeToggle";
import ProfileModal, { type ModalKind, type OpenModal, type ProfileContent } from "./ProfileModal";
import s from "./Portfolio.module.css";

export type IntroContent = {
  greeting: string;
  name: string;
  role: string;
  roleNote?: string | null;
  links: { label: string; url: string; highlight?: boolean | null }[];
  profile: WheelItem[];
  categories: WheelItem[];
  details: ProfileContent;
};

type Props = {
  content: IntroContent;
  characterAlt?: string;
  onComplete?: () => void;
};

const fall = [0.33, 0, 0.67, 0.33] as const;
const spread = [0.22, 1, 0.36, 1] as const;

const crown = [
  { a: -160, d: 70, s: 8 },
  { a: -130, d: 95, s: 6 },
  { a: -105, d: 60, s: 5 },
  { a: -75, d: 64, s: 5 },
  { a: -50, d: 92, s: 6 },
  { a: -20, d: 74, s: 8 },
];

/** How long the arm stays up after a touch turns a wheel, ms. */
const TOUCH_HOLD = 1400;

const SEEN_KEY = "intro-seen";

function introAlreadySeen() {
  if (document.body.dataset.internalNavigation) return true;
  try {
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const seen = sessionStorage.getItem(SEEN_KEY) === "1";
    sessionStorage.setItem(SEEN_KEY, "1");
    return seen && nav?.type !== "reload";
  } catch {
    return false;
  }
}

function breakAfterSlash(text: string) {
  return text.split("/").map((part, i, all) => (
    <Fragment key={i}>
      {part}
      {i < all.length - 1 && <>/<wbr /></>}
    </Fragment>
  ));
}

function Scene({ side, skip, content, characterAlt, onComplete }: Props & { side: Side; skip: boolean }) {
  const [scope, animate] = useAnimate<HTMLDivElement>();

  useEffect(() => {
    let cancelled = false;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    async function play() {
      if (skip) {
        onComplete?.();
        return;
      }
      if (reduce) {
        animate("[data-drop]", { opacity: 0 }, { duration: 0 });
        animate("[data-hero]", { opacity: 1 }, { duration: 0 });
        onComplete?.();
        return;
      }

      await animate(
        "[data-drop]",
        { y: ["-51vh", "0vh"], scaleY: [1, 1.25], scaleX: [1, 0.85], opacity: [1, 1] },
        { duration: 1, ease: fall },
      );
      if (cancelled) return;

      animate(
        "[data-drop]",
        { scaleY: 0.25, scaleX: 2.4, opacity: 0 },
        { duration: 0.12, ease: "easeOut" },
      );

      crown.forEach((c, i) => {
        const rad = (c.a * Math.PI) / 180;
        const x = Math.cos(rad) * c.d;
        const y = Math.sin(rad) * c.d;
        animate(
          `[data-crown="${i}"]`,
          {
            x: [0, x * 0.6, x],
            y: [0, y, y + 40],
            opacity: [1, 1, 0],
            scale: [0.4, 1, 0.6],
          },
          { duration: 0.5, ease: "easeOut" },
        );
      });

      animate("[data-sky]", { opacity: 0 }, { duration: 0.4, ease: "easeOut" });
      animate(
        "[data-ring]",
        { scale: [0, 1], opacity: [1, 0] },
        { duration: 1.1, ease: spread },
      );

      await new Promise((r) => setTimeout(r, 280));
      if (cancelled) return;
      animate("[data-hero]", { opacity: [0, 1] }, { duration: 0.35, ease: "easeOut" });
      onComplete?.();
    }

    play();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div ref={scope} className="absolute inset-0 overflow-hidden">
      {!skip && <div data-sky aria-hidden className="absolute inset-0 bg-(--sky) motion-reduce:hidden" />}
      <div
        data-ring
        aria-hidden
        className="absolute top-1/2 left-1/2 rounded-full"
        style={{
          width: "320vmax",
          height: "320vmax",
          marginLeft: "-160vmax",
          marginTop: "-160vmax",
          border: "2px solid var(--accent)",
          transform: "scale(0)",
          opacity: 0,
        }}
      />

      <div className="absolute top-1/2 left-1/2" aria-hidden>
        {crown.map((c, i) => (
          <span
            key={i}
            data-crown={i}
            className="absolute rounded-full"
            style={{
              width: c.s,
              height: c.s,
              left: -c.s / 2,
              top: -c.s / 2,
              background: "var(--accent)",
              opacity: 0,
            }}
          />
        ))}

        <svg
          data-drop
          viewBox="0 0 20 28"
          width="40"
          height="56"
          className="absolute"
          style={{ left: -20, top: -56, transformOrigin: "50% 100%", opacity: 0 }}
        >
          <path
            d="M10 0C10 0 20 12.5 20 18a10 10 0 0 1-20 0C0 12.5 10 0 10 0Z"
            fill="var(--accent)"
          />
        </svg>
      </div>

      <div
        data-hero
        className={s.hero}
        style={{ aspectRatio: "1300 / 1500", opacity: skip ? 1 : 0 }}
      >
        <div
          aria-hidden
          className="absolute left-1/2 rounded-[50%]"
          style={{
            bottom: "-1.5%",
            width: "40%",
            height: "4%",
            marginLeft: "-20%",
            background: "var(--floor)",
          }}
        />
        <div className={s.intro}>
          <h1>{content.greeting} <b>{content.name}</b></h1>
          <p className={s.role}>
            {breakAfterSlash(content.role)}
            {content.roleNote && <> <span>{content.roleNote}</span></>}
          </p>
        </div>
        <Presenter side={side} alt={characterAlt} />
      </div>
    </div>
  );
}

export default function IntroScene(props: Props) {
  const [skip] = useState(introAlreadySeen);
  const [done, setDone] = useState(skip);
  const [side, setSide] = useState<Side>(null);
  const [modal, setModal] = useState<OpenModal | null>(null);
  const touch = useRef(false);
  const lowering = useRef(0);

  const track = (next: Side) => {
    touch.current = false;
    clearTimeout(lowering.current);
    setSide(modal ? null : next);
  };
  const release = (event: PointerEvent) => {
    if (event.pointerType !== "touch") track(null);
  };
  // A finger leaves no cursor to follow, so the turn itself raises the arm for a moment.
  const pointAtTurn = (turned: Side) => {
    if (!touch.current) return;
    clearTimeout(lowering.current);
    setSide(turned);
    lowering.current = window.setTimeout(() => setSide(null), TOUCH_HOLD);
  };

  useEffect(() => {
    const reset = () => setSide(null);
    window.addEventListener("blur", reset);
    return () => {
      window.removeEventListener("blur", reset);
      clearTimeout(lowering.current);
    };
  }, []);

  return (
    <section
      className={s.scene}
      aria-label="Intro"
      onPointerDownCapture={(event) => {
        touch.current = event.pointerType === "touch";
      }}
      onPointerMove={(event) => {
        if (event.pointerType !== "touch") track(cursorSide(event.clientX));
      }}
      onWheelCapture={(event) => {
        if (!event.ctrlKey) track(cursorSide(event.clientX));
      }}
      onPointerLeave={release}
      onPointerCancel={release}
    >
      <Scene
        {...props}
        side={done ? side : null}
        skip={skip}
        onComplete={() => {
          setDone(true);
          props.onComplete?.();
        }}
      />
      {done && (
        <div className={s.portfolio}>
          <header className={s.header}>
            {props.content.links.map((link) => (
              <a key={link.url} className={link.highlight ? s.contact : undefined} href={link.url}>
                {link.label} <ArrowUpRight />
              </a>
            ))}
            <ThemeToggle />
          </header>
          <svg className={s.spark} viewBox="0 0 64 64" aria-hidden>
            <path d="M32 2Q36 27 62 32Q36 37 32 62Q27 37 2 32Q27 27 32 2Z" />
          </svg>
          <CategoryWheel
            activeSide={side}
            side="left"
            items={props.content.profile}
            label="Profile sections"
            onOpen={(item) =>
              item.modal &&
              setModal({ kind: item.modal as ModalKind, title: item.label, icon: item.icon, color: item.color })
            }
            onTurn={pointAtTurn}
          />
          <CategoryWheel activeSide={side} side="right" items={props.content.categories} label="Project categories" onTurn={pointAtTurn} />
          <ProfileModal open={modal} profile={props.content.details} onClose={() => setModal(null)} />
        </div>
      )}
    </section>
  );
}
