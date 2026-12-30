import { Moon, Sun } from "lucide-react";
import s from "./ThemeToggle.module.css";

/** Static markup: the click is handled in lib/theme.ts, the visible icon is chosen in CSS. */
export default function ThemeToggle() {
  return (
    <button type="button" className={s.toggle} data-theme-toggle>
      <span className={s.toNight}>
        <Moon aria-hidden />
        <span className="sr-only">Switch to dark theme</span>
      </span>
      <span className={s.toPaper}>
        <Sun aria-hidden />
        <span className="sr-only">Switch to light theme</span>
      </span>
    </button>
  );
}
