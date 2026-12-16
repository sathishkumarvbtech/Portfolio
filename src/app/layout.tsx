import type { Metadata, Viewport } from "next";
import "@fontsource-variable/newsreader/index.css";
import "@fontsource-variable/newsreader/wght-italic.css";
import "@fontsource-variable/inter-tight/index.css";
import "@fontsource/space-mono/400.css";
import "@fontsource/space-mono/700.css";
import "@fontsource/mrs-saint-delafield/400.css";
import "./globals.css";
import { ScrollProvider, ThemeProvider } from "@/utils";

export const metadata: Metadata = {
  metadataBase: new URL("https://sathishkumarv.dev"),
  title: "Sathishkumar V — Senior Software Engineer",
  description:
    "Senior Software Engineer available for full-time roles and freelance services: Next.js, React.js, TypeScript, Node.js, Express.js, NestJS, Python, FastAPI, MongoDB, MySQL, DSA, Agentic AI, and DevOps.",
  authors: [{ name: "Sathishkumar V" }],
  keywords: [
    "Sathishkumar V",
    "Senior Software Engineer",
    "Freelance Software Engineer",
    "Next.js",
    "React.js",
    "Node.js",
    "Express.js",
    "NestJS",
    "Python",
    "FastAPI",
    "MongoDB",
    "MySQL",
    "Data Structures & Algorithms",
    "Agentic AI",
    "DevOps",
    "Web Apps & APIs",
  ],
  openGraph: {
    title: "Sathishkumar V — Senior Software Engineer",
    description:
      "Senior Software Engineer for hiring teams & freelance clients—building Next.js/React web apps, websites, NestJS & FastAPI APIs, MongoDB/MySQL, Agentic AI, and DevOps.",
    url: "https://sathishkumarv.dev",
    siteName: "Sathishkumar V",
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "Sathishkumar V — Senior Software Engineer",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sathishkumar V — Senior Software Engineer",
    description:
      "Senior Software Engineer for hiring teams & freelance clients—web apps, websites, NestJS & FastAPI APIs, Agentic AI, and DevOps.",
    images: ["/og.jpg"],
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-dark-32.png", type: "image/png" },
      { url: "/favicon.ico" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#07080c" },
    { media: "(prefers-color-scheme: light)", color: "#f4f4f2" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" className="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var m=localStorage.getItem('portfolio-theme-mode');if(m==='light'||m==='dark'){var r=document.documentElement;r.setAttribute('data-theme',m);r.classList.toggle('dark',m==='dark');r.classList.toggle('light',m==='light');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="antialiased">
        <ThemeProvider>
          <ScrollProvider>{children}</ScrollProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
