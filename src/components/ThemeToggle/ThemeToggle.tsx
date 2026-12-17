"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
import styles from "./ThemeToggle.module.css";

type Mode = "auto" | "light" | "dark";
const NEXT: Record<Mode, Mode> = { auto: "light", light: "dark", dark: "auto" };
const LABEL: Record<Mode, string> = { auto: "Tema: automático", light: "Tema: claro", dark: "Tema: oscuro" };
const ICON: Record<Mode, string> = { auto: "half", light: "sun", dark: "moon" };

function applyTheme(mode: Mode) {
  const dark = mode === "dark" || (mode === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

/** Alterna automático → claro → oscuro y recuerda la elección. */
export default function ThemeToggle() {
  const [mode, setMode] = useState<Mode>("auto");

  useEffect(() => {
    const t = setTimeout(() => setMode((localStorage.getItem("medvibe.theme") as Mode) || "auto"), 0);
    return () => clearTimeout(t);
  }, []);

  return (
    <button
      type="button"
      className={styles.toggle}
      title={LABEL[mode]}
      aria-label={LABEL[mode]}
      onClick={() => {
        const n = NEXT[mode];
        setMode(n);
        localStorage.setItem("medvibe.theme", n);
        applyTheme(n);
      }}
    >
      <Icon name={ICON[mode]} size={18} />
    </button>
  );
}
