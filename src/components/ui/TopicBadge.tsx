import type { Topic } from "@/types/content";
import styles from "./TopicBadge.module.css";
import { Glyph } from "@/components/ui/Icon";

export default function TopicBadge({ topic }: { topic: Topic }) {
  return (
    <span
      className={styles.badge}
      style={{ background: `${topic.color}1a`, color: topic.color }}
    >
      <span aria-hidden="true"><Glyph e={topic.icon} /></span>
      {topic.shortName}
    </span>
  );
}
