import { useEffect, useId } from "react";
import { type MotionStyle, animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import sprite from "../../assets/me/presenter.webp?url";
import portrait from "../../assets/me/portrait.webp?url";
import styles from "./Presenter.module.css";

export type Side = "left" | "right" | null;

export default function Presenter({ side, alt }: { side: Side; alt?: string }) {
  const id = useId();
  const sheet = `#${id}-sheet`;
  const url = (part: string) => `url(#${id}-${part})`;
  const gesture = useMotionValue(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    const target = side === "left" ? -1 : side === "right" ? 1 : 0;
    const current = gesture.get();
    if (reduce || current === target) {
      gesture.jump(target);
      return;
    }

    const ease = [0.38, 0, 0.2, 1] as const;
    const lower = 0.36 * Math.abs(current);
    const lift = 0.44;
    const duration = lower + 0.05 + lift;
    const animation = current * target < 0
      ? animate(gesture, [current, 0, 0, target], {
          duration,
          times: [0, lower / duration, (lower + 0.05) / duration, 1],
          ease,
        })
      : animate(gesture, target, {
          duration: target === 0 ? lower : lift * Math.abs(target - current),
          ease,
        });
    return () => animation.stop();
  }, [gesture, reduce, side]);

  return (
    <motion.svg
      style={{ "--gesture": gesture } as MotionStyle}
      viewBox="-326 18 1300 1500"
      className={`relative block h-full w-full ${styles.figure}`}
      role={alt ? "img" : undefined}
      aria-label={alt}
      aria-hidden={!alt}
    >
      <defs>
        <image id={`${id}-sheet`} href={sprite} width="1024" height="1536" />
        <clipPath id={`${id}-body`}>
          <path d="M70 219H278V179L371 183V219H565V561A46 46 0 0 1 473 561H471V574L475 607L490 681L486 720L478 766V918H580V1536H70V918H170V766L162 720L162 677L176 605L181 574V548H181L175 561A46 46 0 0 1 83 561V516H70Z" />
        </clipPath>
        <clipPath id={`${id}-forearm`}>
          <path d="M473 561A46 46 0 0 1 565 561L573 615L590 800H561Q557 769 505 773L490 682L475 610Z" />
        </clipPath>
        <radialGradient id={`${id}-fold`} gradientUnits="userSpaceOnUse" cx="553" cy="535" r="40">
          <stop offset="0" stopColor="black" />
          <stop offset="1" stopColor="white" />
        </radialGradient>
        <mask id={`${id}-blend`} maskUnits="userSpaceOnUse" x="460" y="500" width="140" height="310">
          <rect x="460" y="500" width="140" height="310" fill={url("fold")} />
        </mask>
        <clipPath id={`${id}-hand`}>
          <path d="M494 765H572V916H480V810Z" />
        </clipPath>
        <clipPath id={`${id}-palm`}>
          <path d="M834 451L870 398H1016V488L855 488L845 492Q835 481 834 451Z" />
        </clipPath>
      </defs>

      <use href={sheet} clipPath={url("body")} />
      <image href={portrait} x="210" y="6" width="258" height="258" />
      {(["left", "right"] as const).map((direction) => (
        <g
          key={direction}
          transform={direction === "left" ? "translate(648 0) scale(-1 1)" : undefined}
          data-arm={direction}
        >
          <g className={styles.elbow}>
            <use className={styles.hand} href={sheet} clipPath={url("hand")} />
            <g transform="translate(533 773) rotate(110) scale(0.94 1.14) translate(-840 -470)">
              <use className={styles.palm} href={sheet} clipPath={url("palm")} />
            </g>
            <use href={sheet} clipPath={url("forearm")} mask={url("blend")} />
          </g>
        </g>
      ))}
    </motion.svg>
  );
}
