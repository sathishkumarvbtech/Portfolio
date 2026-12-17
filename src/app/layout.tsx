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
  metadataBase: new URL("https://www.sathishkumarv.dev"),
  alternates: {
    canonical: "/",
  },
  title: {
    default: "Sathishkumar V — Senior Software Developer | MERN & Python Fast API",
    template: "%s | Sathishkumar V",
  },
  applicationName: "Sathishkumar V Portfolio & Software Services",
  description:
    "Senior Software Engineer delivering full-stack software engineering & development services: custom web apps, business websites, Next.js, React.js, TypeScript, Node.js, Express.js, NestJS, Python, FastAPI APIs, MongoDB, MySQL, DSA, Agentic AI, and DevOps CI/CD.",
  authors: [{ name: "Sathishkumar V", url: "https://www.sathishkumarv.dev" }],
  creator: "Sathishkumar V",
  publisher: "Sathishkumar V",
  category: "Software Engineering & Development Services",
  classification: "Software Development Services, Full-Stack Engineering, Web & API Consulting",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  keywords: [
    "Sathishkumar V",
    "Senior Software Engineer",
    "Software Engineering Services",
    "Software Development Services",
    "Software Development Department Services",
    "Full-Stack Web App Development",
    "Website Development Services",
    "Custom Web Application Development",
    "Backend & REST API Development Services",
    "Freelance Software Engineer",
    "Next.js Developer",
    "React.js Developer",
    "TypeScript Engineer",
    "Node.js Express.js NestJS Developer",
    "Python FastAPI Backend Developer",
    "MongoDB & MySQL Database Architect",
    "Data Structures & Algorithms",
    "Agentic AI Development Services",
    "DevOps & CI/CD Cloud Services",
    "Software Engineer Dubai UAE",
    "Hire Senior Software Engineer",
  ],
  openGraph: {
    title: "Sathishkumar V — Senior Software Developer | MERN & Python Fast API",
    description:
      "Hiring & freelance software development services: Next.js & React web applications, websites, NestJS & FastAPI APIs, MongoDB/MySQL, DSA, Agentic AI, and DevOps.",
    url: "https://www.sathishkumarv.dev",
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
    title: "Sathishkumar V — Senior Software Developer | MERN & Python Fast API",
    description:
      "Full-stack engineering, custom web apps, websites, NestJS & FastAPI APIs, Agentic AI, and DevOps services.",
    images: ["/og.jpg"],
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-dark-32.png", type: "image/png", sizes: "32x32", media: "(prefers-color-scheme: dark)" },
      { url: "/icon-light-32.png", type: "image/png", sizes: "32x32", media: "(prefers-color-scheme: light)" },
      { url: "/favicon.ico", sizes: "48x48" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://www.sathishkumarv.dev/#website",
      url: "https://www.sathishkumarv.dev",
      name: "Sathishkumar V — Senior Software Developer | MERN & Python Fast API",
      description:
        "Portfolio and software engineering service offerings for full-time hiring teams and freelance clients globally.",
    },
    {
      "@type": "Person",
      "@id": "https://www.sathishkumarv.dev/#person",
      name: "Sathishkumar V",
      url: "https://www.sathishkumarv.dev",
      image: "https://www.sathishkumarv.dev/og.jpg",
      email: "mailto:contact@sathishkumarv.dev",
      jobTitle: "Senior Software Engineer",
      worksFor: {
        "@type": "Organization",
        name: "Cloudgate Host Solution",
      },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "K.S.R. Institute for Engineering and Technology",
      },
      sameAs: ["https://linkedin.com/in/sathishkumar-v-5537b8148"],
      knowsAbout: [
        "Next.js",
        "React.js",
        "TypeScript",
        "JavaScript ES6+",
        "Tailwind CSS",
        "Ant Design",
        "Node.js",
        "Express.js",
        "NestJS",
        "Python",
        "FastAPI",
        "MongoDB",
        "MySQL",
        "Data Structures and Algorithms",
        "Agentic AI",
        "DevOps",
        "CI/CD",
        "RESTful APIs",
        "Microservices",
      ],
    },
    {
      "@type": "ProfessionalService",
      "@id": "https://www.sathishkumarv.dev/#service",
      name: "Sathishkumar V — Software Engineering & Development Services",
      url: "https://www.sathishkumarv.dev",
      image: "https://www.sathishkumarv.dev/og.jpg",
      email: "contact@sathishkumarv.dev",
      provider: { "@id": "https://www.sathishkumarv.dev/#person" },
      serviceType: [
        "Software Engineering Services",
        "Custom Web Application Development",
        "Website Design & Development",
        "API & Backend Development",
        "Agentic AI Automation",
        "DevOps & Cloud Deployment",
      ],
      areaServed: ["Global", "United Arab Emirates", "India", "Remote"],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Software Engineering & Freelance Development Services",
        itemListElement: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Custom Web Application Development",
              description: "End-to-end Next.js, React.js & TypeScript web apps built for production scale.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Business & Marketing Website Development",
              description: "Fast SSR/SSG SEO-ready responsive websites engineered for Core Web Vitals.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Backend & RESTful API Engineering",
              description: "Scalable Node.js, Express.js, NestJS, Python & FastAPI APIs with MongoDB and MySQL.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Agentic AI & Workflow Automation",
              description: "Intelligent AI agent workflows, tool integration, and automated pipelines.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "DevOps & CI/CD Cloud Engineering",
              description: "Automated deployment pipelines, performance optimization, and reliable hosting.",
            },
          },
        ],
      },
    },
  ],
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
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
