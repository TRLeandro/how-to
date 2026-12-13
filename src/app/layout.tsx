import type { Metadata } from "next";
import {
  Atkinson_Hyperlegible_Next,
  JetBrains_Mono,
  Source_Serif_4,
} from "next/font/google";
import type { ReactNode } from "react";
import { ThemeProvider } from "@/core/theme/theme-provider";
import "./globals.css";

const sourceSerif = Source_Serif_4({
  subsets: ["latin", "latin-ext"],
  variable: "--font-howto-display",
  display: "swap",
});

const atkinsonSans = Atkinson_Hyperlegible_Next({
  subsets: ["latin", "latin-ext"],
  variable: "--font-howto-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-howto-mono",
  display: "swap",
});

const ANTI_FOUC_THEME_SCRIPT = `(function(){try{var r=localStorage.getItem("howto:user-state:v1");if(!r)return;var s=JSON.parse(r);if(s&&s.schemaVersion===1&&(s.theme==="light"||s.theme==="dark"||s.theme==="system")){document.documentElement.setAttribute("data-theme",s.theme);}}catch(e){}})();`;

export const metadata: Metadata = {
  title: {
    default: "How To — Aprenda praticando no navegador",
    template: "%s | How To",
  },
  description:
    "Plataforma educacional com explicações diretas, animações passo a passo e exercícios práticos no navegador, em português.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="pt-BR"
      data-theme="light"
      data-subdomain="hub"
      suppressHydrationWarning
      className={`${sourceSerif.variable} ${atkinsonSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{ __html: ANTI_FOUC_THEME_SCRIPT }}
        />
      </head>
      <body className="min-h-screen bg-bg text-text antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
