import type { Metadata, Viewport } from "next";
import { Lora, Nunito } from "next/font/google";
import "./globals.css";
import { Providers } from "@/app/providers";
import { SideDock } from "@/components/SideDock";
import { AgentInspectorDrawer } from "@/components/AgentInspectorDrawer";
import { AuthModal } from "@/components/AuthModal";
import { BeginnerTutorialModal } from "@/components/BeginnerTutorialModal";
import { SpeechStatusPill } from "@/components/SpeechStatusPill";

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "ilm.io v2 — Universal Inclusive Agentic AI Learning Platform",
  description:
    "Grounded, tool-calling Agentic AI platform for neurodivergent, Blind/Low-Vision, Deaf/DHH, and Non-Speaking (AAC) learners in Malaysia.",
};

const initPrefsScript = `
try {
  var darkThemes = { espresso: 1, "midnight-calm": 1, "forest-night": 1, "high-contrast-obsidian": 1 };
  var t = localStorage.getItem('ilm-theme');
  if (!t) {
    t = localStorage.getItem('ilm-dark') === 'true' ? 'espresso' : 'parchment';
  }
  document.documentElement.dataset.theme = t;
  if (darkThemes[t]) document.documentElement.classList.add('dark');
  var f = parseInt(localStorage.getItem('ilm-font-px') || '17', 10);
  if (f >= 14 && f <= 24) document.documentElement.style.fontSize = f + 'px';
} catch(e) {}
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${lora.variable} ${nunito.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initPrefsScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-cream text-bark-deep">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <Providers>
          {children}
          <SideDock />
          <AgentInspectorDrawer />
          <AuthModal />
          <BeginnerTutorialModal />
          <SpeechStatusPill />
        </Providers>
      </body>
    </html>
  );
}
