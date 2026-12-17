import type { Metadata } from "next";
import { Inter } from "next/font/google";
import AppShell from "@/components/AppShell/AppShell";
import { AuthProvider } from "@/contexts/AuthContext";
import { ContentProvider } from "@/contexts/ContentContext";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

// Aplica el tema guardado antes de pintar (evita parpadeo). "auto" sigue al sistema.
const themeScript = `try{var m=localStorage.getItem("medvibe.theme")||"auto";var d=m==="dark"||(m==="auto"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=d?"dark":"light";if(localStorage.getItem("medvibe:sidebar")==='"collapsed"')document.documentElement.setAttribute("data-sidebar","collapsed")}catch(e){}`;

export const metadata: Metadata = {
  title: "Medvibe — Estudia para tu oposición de residencia médica",
  description:
    "App de estudio para el Examen de Oposición Nacional de Primera Especialidad de Medicina en Guatemala: quiz, flashcards, juegos, nemotecnias y tablas de valores con fuentes citadas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <AuthProvider>
          <ContentProvider>
            <AppShell>{children}</AppShell>
          </ContentProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
