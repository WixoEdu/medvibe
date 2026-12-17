"use client";

import { useEffect } from "react";

/**
 * Modo de enfoque: mientras `active` es true se marca <html data-focus="true">
 * y el CSS oculta el menú lateral y el pie, dejando solo la pregunta.
 */
export function useFocusMode(active: boolean) {
  useEffect(() => {
    const root = document.documentElement;
    if (active) root.setAttribute("data-focus", "true");
    else root.removeAttribute("data-focus");
    return () => root.removeAttribute("data-focus");
  }, [active]);
}
