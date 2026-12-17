import styles from "./Skeleton.module.css";

/** Bloque gris pulsante para estados de carga. */
export function Skeleton({ width, height = 16, radius, className = "" }: {
  width?: number | string;
  height?: number | string;
  radius?: number | string;
  className?: string;
}) {
  return (
    <span
      className={`${styles.skeleton} ${className}`}
      style={{ width, height, borderRadius: radius }}
      aria-hidden="true"
    />
  );
}

/** Esqueleto de página: título, subtítulo y tarjeta de contenido. */
export function PageSkeleton() {
  return (
    <div className={styles.page} role="status" aria-busy="true" aria-label="Cargando">
      <Skeleton width="min(380px, 70%)" height={34} radius={10} />
      <Skeleton width="min(560px, 90%)" height={16} />
      <Skeleton width="min(460px, 75%)" height={16} />
      <div className={styles.card}>
        <div className={styles.row}>
          <Skeleton width={36} height={36} radius="50%" />
          <Skeleton width={90} height={14} />
          <Skeleton width={90} height={14} />
          <Skeleton width={90} height={14} />
        </div>
        <Skeleton width="45%" height={20} />
        <div className={styles.grid}>
          <Skeleton height={64} radius={14} />
          <Skeleton height={64} radius={14} />
          <Skeleton height={64} radius={14} />
          <Skeleton height={64} radius={14} />
        </div>
        <div className={styles.end}>
          <Skeleton width={130} height={44} radius={999} />
        </div>
      </div>
    </div>
  );
}
