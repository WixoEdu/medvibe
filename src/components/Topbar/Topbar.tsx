"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import Breadcrumbs from "./Breadcrumbs";
import SessionClock from "./SessionClock";
import ThemeToggle from "@/components/ThemeToggle/ThemeToggle";
import styles from "./Topbar.module.css";
import Icon, { Glyph } from "@/components/ui/Icon";

export default function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const router = useRouter();
  const { user, loading, signOut } = useAuth();

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className={styles.header}>
      <button type="button" className={styles.menuButton} onClick={onMenuClick} aria-label="Mostrar u ocultar el menú" title="Mostrar u ocultar el menú">
        <Icon name="panel" size={20} />
      </button>
      <Link href="/" className={styles.brandMobile}>
        <span className={styles.brandMark} aria-hidden="true">
          <Glyph e="⚕" />
        </span>
        Medvibe
      </Link>
      <Breadcrumbs />
      <div className={styles.spacer} />
      <div className={styles.authSection}>
        <SessionClock />
        <button type="button" className={styles.inboxButton} aria-label="Bandeja de entrada" title="Bandeja de entrada (próximamente)">
          <Icon name="inbox" size={20} />
          <span className={styles.inboxDot} aria-hidden="true" />
        </button>
        <ThemeToggle />
        {!loading &&
          (user ? (
            <>
              <span className={styles.userChip} title={user.email}>
                <span className={styles.userAvatar} aria-hidden="true">
                  <Glyph e="👤" />
                </span>
                <span className={styles.userEmailText}>{user.email}</span>
              </span>
              <button type="button" className={styles.signOutButton} onClick={handleSignOut}>
                Salir
              </button>
            </>
          ) : null)}
      </div>
    </header>
  );
}
