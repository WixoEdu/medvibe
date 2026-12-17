"use client";

import { useEffect, useState } from "react";
import { useLocalStorage } from "@/lib/useLocalStorage";
import Sidebar from "@/components/Sidebar/Sidebar";
import Topbar from "@/components/Topbar/Topbar";
import AuthGate from "@/components/AuthGate/AuthGate";
import styles from "./AppShell.module.css";

/**
 * Estructura general de la app: menú lateral fijo a la izquierda (colapsa a
 * un cajón deslizante en móvil) + barra superior con la información del
 * usuario a la derecha, tal como en la referencia de diseño.
 */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarMode, setSidebarMode] = useLocalStorage<"expanded" | "collapsed">("medvibe:sidebar", "expanded");

  // Marca <html data-sidebar="collapsed"> para que el CSS reduzca el menú (solo escritorio).
  useEffect(() => {
    const root = document.documentElement;
    if (sidebarMode === "collapsed") root.setAttribute("data-sidebar", "collapsed");
    else root.removeAttribute("data-sidebar");
  }, [sidebarMode]);

  function handleMenuButton() {
    if (window.matchMedia("(min-width: 960px)").matches) {
      setSidebarMode(sidebarMode === "collapsed" ? "expanded" : "collapsed");
    } else {
      setMenuOpen((open) => !open);
    }
  }

  return (
    <div className={styles.shell}>
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className={styles.content}>
        <Topbar onMenuClick={handleMenuButton} />
        <main className={styles.main}>
          <AuthGate>{children}</AuthGate>
        </main>
        <footer className={styles.footer}>
          <p>
            MedVibe · Material de apoyo para el Examen de Oposición Nacional de Primera Especialidad de Medicina
            (Guatemala). No sustituye las guías oficiales de la Facultad de Ciencias Médicas – USAC ni la
            bibliografía de tu programa de estudio.
          </p>
        </footer>
      </div>
    </div>
  );
}
