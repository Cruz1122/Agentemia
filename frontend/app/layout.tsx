import type { Metadata } from "next";
import { DM_Sans, JetBrains_Mono } from "next/font/google";
import "../src/styles/globals.css";
import { ToastProviderWrapper } from "@/components/common/ToastProviderWrapper";

const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Agentemia",
  description: "Aplicación de estudio con IA",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`dark ${dmSans.variable} ${jetbrainsMono.variable}`}>
      <body className="bg-background-light dark:bg-background-dark text-slate-900 dark:text-white font-sans antialiased">
        <ToastProviderWrapper>
          {children}
        </ToastProviderWrapper>
      </body>
    </html>
  );
}

