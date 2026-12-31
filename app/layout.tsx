import type { Metadata } from "next";
import "./globals.css";
import { MapProvider } from "@/components/map/MapProvider";
import { AppStateProvider } from "@/components/AppState";
import { SavedProvider } from "@/components/SavedState";
import { JourneyPanel } from "@/components/JourneyPanel";

export const metadata: Metadata = {
  title: "Breezy · Web prototype",
  description: "Onboarding, activation and the Home Web experience on one shared map.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* The icon fonts up front, so icons don't appear after the text around them (31 Dec, Jimsy). */}
        <link rel="preload" href="/vendor/phosphor/regular/Phosphor.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/vendor/phosphor/bold/Phosphor-Bold.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/vendor/phosphor/fill/Phosphor-Fill.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="stylesheet" href="/vendor/phosphor/regular/style.css" />
        <link rel="stylesheet" href="/vendor/phosphor/bold/style.css" />
        <link rel="stylesheet" href="/vendor/phosphor/fill/style.css" />
      </head>
      <body>
        <AppStateProvider>
          <SavedProvider>
            <MapProvider>{children}</MapProvider>
            <JourneyPanel />
          </SavedProvider>
        </AppStateProvider>
      </body>
    </html>
  );
}
