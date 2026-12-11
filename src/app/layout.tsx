import type { Metadata } from "next";
import type { ReactNode } from "react";
import { APP_CONFIG } from "@/config";
import { AppProviders } from "@/providers";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: {
    default: APP_CONFIG.name,
    template: `%s | ${APP_CONFIG.name}`,
  },
  description: "Reusable production-grade Next.js App Router frontend foundation.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
