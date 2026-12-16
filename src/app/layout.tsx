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
  title: "Sathishkumar V — Senior Software & MERN Developer",
  description:
    "Senior Software Engineer & MERN Stack Developer with 4+ years of hands-on experience engineering high-throughput Next.js, React, Node.js, and TypeScript applications.",
  authors: [{ name: "Sathishkumar V" }],
  keywords: [
    "Sathishkumar V",
    "Senior Software Engineer",
    "MERN Stack Developer",
    "React.js",
    "Next.js",
    "TypeScript",
    "Node.js",
    "MongoDB",
    "Dubai",
  ],
  openGraph: {
    title: "Sathishkumar V — Senior Software & MERN Developer",
    description:
      "Senior Software Engineer & MERN Stack Developer crafting high-throughput React, Next.js, and Node.js systems.",
    url: "https://sathishkumarv.dev",
    siteName: "Sathishkumar V",
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "Sathishkumar V — Senior Software & MERN Developer",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sathishkumar V — Senior Software & MERN Developer",
    description:
      "Senior Software Engineer & MERN Stack Developer crafting high-throughput React, Next.js, and Node.js systems.",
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
