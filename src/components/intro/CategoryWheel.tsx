import { useEffect, useRef, useState } from "react";
import { navigate } from "astro:transitions/client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowUp, ArrowUpRight, Mouse } from "lucide-react";
import { iconFor } from "../../lib/icons";
import { toneVars } from "../../lib/tone";
import s from "./Portfolio.module.css";

export type WheelItem = {
  label: string;
  icon: string;
  color: string;
  href?: string | null;
  modal?: string | null;
};

function open(href: string) {
  if (/^https?:/.test(href)) window.open(href, "_blank", "noopener");
  else void navigate(href);
}

export function cursorSide(x: number) {
  const offset = x - window.innerWidth / 2;
  return Math.abs(offset) < 16 ? null : offset < 0 ? "left" : "right";
}

type WheelProps = {
  side: "left" | "right";
  activeSide: ReturnType<typeof cursorSide>;
  items: WheelItem[];
  label: string;
  onOpen?: (item: WheelItem) => void;
  onTurn?: (side: "left" | "right") => void;
};

export default function CategoryWheel({ side, activeSide, items, label, onOpen, onTurn }: WheelProps) {
  const left = side === "left";
  const categories = items;
  const wrap = (index: number) => ((index % categories.length) + categories.length) % categories.length;
  const [position, setPosition] = useState(0);
  const reduce = useReducedMotion();
  const wheel = useRef<HTMLDivElement>(null);
  const turn = (step: number) => {
    setPosition(p => p + step);
    onTurn?.(side);
  };

  useEffect(() => {
    const scene = wheel.current!.closest("section")!;

    let last = 0, switched = 0, distance = 0;
    function scroll(e: WheelEvent) {
      if (cursorSide(e.clientX) !== side || e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      const now = performance.now();
      const pause = now - last;
      last = now;
      if (pause > 140 || Math.sign(distance) !== Math.sign(e.deltaY)) distance = 0;
      if (pause < 140 && now - switched < 380) return;
      if (pause < 140 && Math.abs(e.deltaY) < 4 && now - switched < 850) return;
      distance += e.deltaY * (e.deltaMode ? 30 : 1);
      if (Math.abs(distance) < 24) return;
      turn(Math.sign(distance));
      distance = 0;
      switched = now;
    }
    let start: number | null = null;
    let swiped = false;
    function down(e: PointerEvent) {
      swiped = false;
      if (e.isPrimary) start = e.pointerType !== "mouse" && cursorSide(e.clientX) === side ? e.clientY : null;
    }
    function up(e: PointerEvent) {
      if (start === null || !e.isPrimary) return;
      const delta = start - e.clientY;
      start = null;
      swiped = Math.abs(delta) > 28;
      if (swiped) turn(Math.sign(delta));
    }
    function suppressSwipeClick(e: MouseEvent) {
      if (!swiped || !e.detail) return;
      swiped = false;
      e.preventDefault();
      e.stopPropagation();
    }
    function key(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (document.querySelector("dialog[open]")) return;
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const selected = activeSide ?? scene.querySelector<HTMLElement>("[data-wheel]:focus-within")?.dataset.wheel;
      if (selected !== side) return;
      e.preventDefault();
      turn(e.key === "ArrowDown" ? 1 : -1);
    }
    scene.addEventListener("click", suppressSwipeClick, true);
    scene.addEventListener("wheel", scroll, { passive: false });
    scene.addEventListener("pointerdown", down);
    scene.addEventListener("pointerup", up);
    window.addEventListener("keydown", key);
    return () => {
      scene.removeEventListener("click", suppressSwipeClick, true);
      scene.removeEventListener("wheel", scroll);
      scene.removeEventListener("pointerdown", down);
      scene.removeEventListener("pointerup", up);
      window.removeEventListener("keydown", key);
    };
  }, [side, activeSide]);

  if (!categories.length) return <div ref={wheel} hidden />;

  return (
    <div ref={wheel} className={s.wheel} data-wheel={side} data-active={activeSide === side} role="group" aria-label={label}>
      <span className="sr-only" aria-live="polite">{categories[wrap(position)].label}</span>
      <AnimatePresence initial={false}>
        {[-2, -1, 0, 1, 2].map(offset => {
          const index = position + offset;
          const item = categories[wrap(index)];
          const { label: name, icon, color, href, modal } = item;
          const opens = !!(href || (modal && onOpen));
          const Icon = iconFor(icon);
          const depth = Math.abs(offset);
          return (
            <motion.button
              key={index}
              className={s.row}
              aria-pressed={!depth}
              aria-haspopup={!depth && modal ? "dialog" : undefined}
              onClick={() => {
                if (depth || !opens) return turn(offset);
                if (href) open(href);
                else onOpen?.(item);
              }}
              initial={{ opacity: 0, y: offset * 110 + "%", scale: 0.62 }}
              animate={{
                y: offset * (depth === 2 ? 99 : 108) + "%",
                x: depth * depth * (left ? -2.4 : 2.4) + "%",
                scale: 1 - depth * 0.145,
                rotateX: -offset * 15,
                opacity: 1 - depth * 0.19,
              }}
              exit={{ opacity: 0, scale: 0.55 }}
              transition={{ duration: reduce ? 0 : 0.36, ease: [0.22, 0.7, 0.25, 1] }}
            >
              <span className={`${s.tile} tone`} style={toneVars(color)}><Icon strokeWidth={1.7} /></span>
              {name}
              {!depth && opens && <ArrowUpRight className={s.go} aria-hidden />}
            </motion.button>
          );
        })}
      </AnimatePresence>
      <div className={s.controls}>
        <button aria-label="Previous category" onClick={() => turn(-1)}><ArrowUp /></button>
        <span><Mouse size={16}/> Scroll</span>
        <button aria-label="Next category" onClick={() => turn(1)}><ArrowDown /></button>
      </div>
    </div>
  );
}
