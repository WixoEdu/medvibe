import { Suspense } from "react";
import type { Metadata } from "next";
import TablasApp from "./TablasApp";

export const metadata: Metadata = {
  title: "Tablas | Medvibe",
};

export default function TablasPage() {
  return (
    <Suspense fallback={null}>
      <TablasApp />
    </Suspense>
  );
}
