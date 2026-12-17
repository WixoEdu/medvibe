import type { Metadata } from "next";
import MemoriaGame from "./MemoriaGame";

export const metadata: Metadata = {
  title: "Memoria | Medvibe",
};

export default function MemoriaPage() {
  return <MemoriaGame />;
}
