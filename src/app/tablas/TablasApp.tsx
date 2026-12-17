"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { TopicId } from "@/types/content";
import TableCard from "@/components/TableCard/TableCard";
import ContentGate from "@/components/ui/ContentGate";
import type { ContentBundle } from "@/contexts/ContentContext";
import styles from "./tablas.module.css";
import Icon, { Glyph } from "@/components/ui/Icon";

const PAGE_SIZE = 10;

/** Minúsculas y sin acentos, para buscar sin importar tildes. */
function normalize(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

/** Números de página con elipsis: 1 … 4 5 6 … 12 */
function pageList(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push("…");
    out.push(n);
  });
  return out;
}

export default function TablasApp() {
  return <ContentGate>{(content) => <TablasInner content={content} />}</ContentGate>;
}

function TablasInner({ content }: { content: ContentBundle }) {
  const searchParams = useSearchParams();
  const presetTopic = searchParams.get("tema") as TopicId | null;
  const getTopic = (id: string) => content.topics.find((t) => t.id === id);
  const [filter, setFilter] = useState<TopicId | "todos">(
    presetTopic && getTopic(presetTopic) ? presetTopic : "todos"
  );

  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const items = useMemo(() => {
    const q = normalize(query.trim());
    return content.tables.filter((t) => {
      if (filter !== "todos" && t.topicId !== filter) return false;
      if (!q) return true;
      const haystack = normalize(
        [t.title, t.subtopic, t.description ?? "", ...t.columns, ...t.rows.flat()].join(" ")
      );
      return haystack.includes(q);
    });
  }, [content.tables, filter, query]);

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const visible = items.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  function goTo(n: number) {
    setPage(Math.min(Math.max(1, n), totalPages));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div>
      <header className={styles.pageHeader}>
        <h1 className={styles.title}>Tablas de valores importantes</h1>
        <p className={styles.subtitle}>
          Escalas, clasificaciones y valores normales que más se preguntan en el examen, listos para
          consulta rápida antes de tu práctica.
        </p>
      </header>

      <label className={styles.search}>
        <Icon name="search" size={18} />
        <input
          type="search"
          value={query}
          placeholder="Buscar tablas, valores, escalas…"
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          aria-label="Buscar tablas"
        />
      </label>

      <div className={styles.pillRow}>
        <button
          type="button"
          className={`${styles.pillButton} ${filter === "todos" ? styles.pillButtonActive : ""}`}
          onClick={() => {
            setFilter("todos");
            setPage(1);
          }}
        >
          Todos ({content.tables.length})
        </button>
        {content.topics.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`${styles.pillButton} ${filter === t.id ? styles.pillButtonActive : ""}`}
            onClick={() => {
              setFilter(t.id);
              setPage(1);
            }}
          >
            <Glyph e={t.icon} /> {t.shortName}
          </button>
        ))}
      </div>

      <p className={styles.count}>
        {items.length === 0
          ? "No se encontraron tablas."
          : `Mostrando ${(current - 1) * PAGE_SIZE + 1}–${Math.min(current * PAGE_SIZE, items.length)} de ${items.length} tablas`}
      </p>

      <div className={styles.list}>
        {visible.map((tbl) => (
          <TableCard key={tbl.id} table={tbl} topic={getTopic(tbl.topicId)} />
        ))}
      </div>

      {totalPages > 1 && (
        <nav className={styles.pagination} aria-label="Paginación">
          <button type="button" className={styles.pageButton} disabled={current === 1} onClick={() => goTo(current - 1)}>
            ← Anterior
          </button>
          <span className={styles.pageNumbers}>
            {pageList(current, totalPages).map((n, i) =>
              n === "…" ? (
                <span key={`e${i}`} className={styles.ellipsis}>
                  …
                </span>
              ) : (
                <button
                  key={n}
                  type="button"
                  className={`${styles.pageNumber} ${n === current ? styles.pageNumberActive : ""}`}
                  aria-current={n === current ? "page" : undefined}
                  onClick={() => goTo(n)}
                >
                  {n}
                </button>
              )
            )}
          </span>
          <button
            type="button"
            className={styles.pageButton}
            disabled={current === totalPages}
            onClick={() => goTo(current + 1)}
          >
            Siguiente →
          </button>
        </nav>
      )}
    </div>
  );
}
