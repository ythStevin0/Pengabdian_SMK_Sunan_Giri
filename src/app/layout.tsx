import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import {
  PROGRAM_DESCRIPTION,
  PROGRAM_NAME,
  PROGRAM_TAGLINE,
} from "@/lib/constants";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${PROGRAM_NAME} — ${PROGRAM_TAGLINE}`,
    template: `%s · ${PROGRAM_NAME}`,
  },
  description: PROGRAM_DESCRIPTION,
  applicationName: PROGRAM_NAME,
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/favicon.png",
    apple: "/icon-192.png",
  },
};

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: "#7136e8",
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
    <html
      lang="id"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${inter.variable} ${poppins.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
