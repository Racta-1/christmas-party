import type { Metadata } from "next";
import { party } from "@/lib/config";
import "./globals.css";

export const metadata: Metadata = {
  title: party.title,
  description: `You're invited! ${party.date} at ${party.time}.`,
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="snow" aria-hidden="true" />
        <main className="page">{children}</main>
      </body>
    </html>
  );
}
