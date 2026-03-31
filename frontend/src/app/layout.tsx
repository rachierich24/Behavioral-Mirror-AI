import type { Metadata } from "next";
import "./globals.css";
import { BehavioralProvider } from "@/context/BehavioralContext";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Behavioral Mirror AI — Emotion-Aware Financial Agent",
  description:
    "An AI-powered financial gatekeeping agent that detects emotional states like panic, anxiety, and overconfidence to improve decision quality.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen" style={{ background: "#050B18" }}>
        <BehavioralProvider>
          <Navbar />
          <main className="pt-16">{children}</main>
        </BehavioralProvider>
      </body>
    </html>
  );
}
