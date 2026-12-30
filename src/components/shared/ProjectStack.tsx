import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Matter from "matter-js";
import type { Body as MatterBody } from "matter-js";

const {
  Bodies,
  Body,
  Engine,
  Events,
  Mouse,
  MouseConstraint,
  Runner,
  World,
} = Matter;

export type StackItem = {
  label: string;
  slug: string;
  background: string;
  color: string;
  iconUrl?: string;
};

const CHIP_RADIUS = 14;
const ICON_RADIUS = 10;
const WALL_PADDING = 12;

type ChipState = {
  body: MatterBody;
  width: number;
  height: number;
};

type ProjectStackProps = {
  items: StackItem[];
  height?: number;
  variant?: "glass" | "paper";
};

const frame = {
  glass: "rounded-3xl border border-white/15 bg-black/10",
  paper: "rounded-2xl border-2 border-(--line) bg-(--surface) shadow-[6px_7px_var(--shadow)]",
};
const resetButton = {
  glass:
    "rounded-xl border border-white/20 bg-black/20 text-white/80 hover:bg-black/30 hover:text-white focus-visible:ring-white",
  paper:
    "rounded-full border-2 border-(--line) bg-(--surface) text-(--ink) shadow-[1px_2px_var(--shadow)] hover:bg-(--accent) hover:text-(--on-accent) focus-visible:ring-(--ink)",
};

export function ProjectStack({ items, height = 240, variant = "glass" }: ProjectStackProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const measureRef = useRef<HTMLDivElement | null>(null);
  const chipRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [resetKey, setResetKey] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    const measure = measureRef.current;
    if (!container || !measure) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    void (async () => {
      while (
        !cancelled &&
        (container.clientWidth < 100 || container.clientHeight < 100)
      ) {
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      }
      if (cancelled) return;

      const dimensions = Array.from(measure.children).map((element) => {
        const bounds = element.getBoundingClientRect();
        return {
          width: Math.max(80, bounds.width),
          height: Math.max(28, bounds.height),
        };
      });

      let width = container.clientWidth;
      let height = container.clientHeight;
      const engine = Engine.create();
      engine.gravity.y = 1;
      const wallThickness = 400;
      const floor = Bodies.rectangle(
        width / 2,
        height - WALL_PADDING + wallThickness / 2,
        width * 3,
        wallThickness,
        { isStatic: true },
      );
      const leftWall = Bodies.rectangle(
        WALL_PADDING - wallThickness / 2,
        height / 2,
        wallThickness,
        height * 4,
        { isStatic: true },
      );
      const rightWall = Bodies.rectangle(
        width - WALL_PADDING + wallThickness / 2,
        height / 2,
        wallThickness,
        height * 4,
        { isStatic: true },
      );
      World.add(engine.world, [floor, leftWall, rightWall]);

      const states: ChipState[] = items.map((_, index) => {
        const size = dimensions[index] ?? { width: 120, height: 36 };
        const halfWidth = size.width / 2;
        const minimumX = WALL_PADDING + halfWidth + 4;
        const maximumX = width - WALL_PADDING - halfWidth - 4;
        const body = Bodies.rectangle(
          minimumX + Math.random() * Math.max(1, maximumX - minimumX),
          -40 - index * 35 - Math.random() * 70,
          size.width,
          size.height,
          {
            chamfer: { radius: CHIP_RADIUS },
            restitution: 0.35,
            friction: 0.5,
            frictionAir: 0.025,
            density: 0.0018,
            angle: (Math.random() - 0.5) * 0.4,
          },
        );
        World.add(engine.world, body);
        return { body, width: size.width, height: size.height };
      });

      const mouse = Mouse.create(container);
      const wheelTarget = mouse.element as HTMLElement & {
        mousewheel?: EventListener;
      };
      if (wheelTarget.mousewheel) {
        wheelTarget.removeEventListener("wheel", wheelTarget.mousewheel);
        wheelTarget.removeEventListener("DOMMouseScroll", wheelTarget.mousewheel);
      }
      const mouseConstraint = MouseConstraint.create(engine, {
        mouse,
        constraint: {
          stiffness: 0.2,
          damping: 0.2,
          render: { visible: false },
        },
      });
      World.add(engine.world, mouseConstraint);
      Events.on(mouseConstraint, "startdrag", () => {
        container.style.cursor = "grabbing";
      });
      Events.on(mouseConstraint, "enddrag", () => {
        container.style.cursor = "grab";
      });

      const runner = Runner.create();
      Runner.run(runner, engine);
      let animationFrame = 0;
      const render = () => {
        states.forEach((state, index) => {
          const element = chipRefs.current[index];
          if (!element) return;
          const { x, y } = state.body.position;
          element.style.transform = `translate3d(${x - state.width / 2}px, ${y - state.height / 2}px, 0) rotate(${state.body.angle}rad)`;
        });
        animationFrame = requestAnimationFrame(render);
      };
      animationFrame = requestAnimationFrame(render);

      const resizeObserver = new ResizeObserver(() => {
        const newWidth = container.clientWidth;
        const newHeight = container.clientHeight;
        if (newWidth === width && newHeight === height) return;
        Body.setPosition(floor, {
          x: newWidth / 2,
          y: newHeight - WALL_PADDING + wallThickness / 2,
        });
        Body.setPosition(leftWall, {
          x: WALL_PADDING - wallThickness / 2,
          y: newHeight / 2,
        });
        Body.setPosition(rightWall, {
          x: newWidth - WALL_PADDING + wallThickness / 2,
          y: newHeight / 2,
        });
        width = newWidth;
        height = newHeight;
      });
      resizeObserver.observe(container);

      cleanup = () => {
        cancelAnimationFrame(animationFrame);
        resizeObserver.disconnect();
        Runner.stop(runner);
        World.clear(engine.world, false);
        Engine.clear(engine);
      };
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [items, resetKey]);

  return (
    <div
      className={`relative overflow-hidden ${frame[variant]}`}
      style={{ height }}
    >
      <button
        type="button"
        onClick={() => setResetKey((key) => key + 1)}
        aria-label="Reset tech stack"
        title="Reset tech stack"
        className={`absolute right-3 top-3 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 ${resetButton[variant]}`}
      >
        <RotateCcw className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
      </button>

      <div
        ref={measureRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute left-0 top-0 flex flex-wrap gap-2"
      >
        {items.map((chip) => (
          <ChipPill key={`measure-${chip.label}`} chip={chip} />
        ))}
      </div>

      <div
        ref={containerRef}
        className="absolute inset-0 cursor-grab select-none"
        style={{ touchAction: "none" }}
      >
        {items.map((chip, index) => (
          <div
            key={`${resetKey}-${chip.label}`}
            ref={(element) => {
              chipRefs.current[index] = element;
            }}
            className="pointer-events-none absolute left-0 top-0 will-change-transform"
            style={{ transform: "translate3d(-9999px, -9999px, 0)" }}
          >
            <ChipPill chip={chip} />
          </div>
        ))}
      </div>
    </div>
  );
}

function ChipPill({ chip }: { chip: StackItem }) {
  return (
    <div
      className="inline-flex items-center gap-2 p-1 pr-3 text-[15px] font-medium"
      style={{
        backgroundColor: chip.background,
        color: chip.color,
        borderRadius: `${CHIP_RADIUS}px`,
      }}
    >
      <span
        className="inline-flex h-8 w-8 items-center justify-center bg-white/95"
        style={{ borderRadius: `${ICON_RADIUS}px` }}
        aria-hidden="true"
      >
        <img
          src={chip.iconUrl ?? `https://cdn.simpleicons.org/${chip.slug}`}
          alt=""
          width={20}
          height={20}
          className="h-5 w-5"
          draggable={false}
        />
      </span>
      <span>{chip.label}</span>
    </div>
  );
}
