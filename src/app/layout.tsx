import type { Metadata, Viewport } from "next";
import { PROGRAM_NAME, PROGRAM_TAGLINE } from "@/lib/constants";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${PROGRAM_NAME} — ${PROGRAM_TAGLINE}`,
    template: `%s · ${PROGRAM_NAME}`,
  },
  description:
    "Platform pelatihan website edukasi interaktif dan pengembangan diri untuk siswa SMK Sunan Giri Menganti.",
  applicationName: PROGRAM_NAME,
  manifest: "/manifest.webmanifest",
  icons: { icon: "/favicon.svg" },
};

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: "#247230",
  width: "device-width",
  initialScale: 1,
};

const themeScript = `
(function(){
  try {
    var stored = localStorage.getItem('ruang-theme');
    var dark = stored ? stored === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.classList.toggle('dark', dark);
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
