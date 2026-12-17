import type { Metadata } from "next";
import AhorcadoGame from "./AhorcadoGame";

export const metadata: Metadata = {
  title: "Ahorcado médico | Medvibe",
};

export default function AhorcadoPage() {
  return <AhorcadoGame />;
}
