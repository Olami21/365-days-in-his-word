
import type { Metadata } from "next";
import { Geist, Instrument_Serif } from "next/font/google";
import "./globals.css";
import "./theme.css";
import RegisterWorker from "@/components/register-worker";
import ProgressSyncProvider from "@/components/progress-sync-provider";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "365 Days in His Word",
    template: "%s | 365 Days in His Word",
  },
  description:
    "A Scripture reading and study platform for reading, reflection, prayer and understanding.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className={`${geist.variable} ${instrumentSerif.variable}`}>
        <RegisterWorker />
        <ProgressSyncProvider>{children}</ProgressSyncProvider>
      </body>
    </html>
  );
}
