import Link from "next/link";
import { CORE_PROJECTS, PROFILE } from "@/constants";

const project = CORE_PROJECTS.find(({ mockType }) => mockType === "cloud")!;
const url = "/case-studies/cloud-portals";
const title = "Cloud Portals — Case Study";
const description = "How I built enterprise portals at Cloudgate and improved page loads and role-based access at Cloudrevel.";
const images = [project.poster];

export const metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, images },
  twitter: { card: "summary_large_image", title, description, images },
};

export default function CloudPortals() {
  return (
    <main className="min-h-dvh bg-surface text-ink px-6 py-12">
      <article className="mx-auto max-w-3xl space-y-8">
        <Link href="/" className="text-accent">← {PROFILE.name} · Portfolio</Link>
        <header>
          <p className="font-mono-label text-ink-muted">Case study · Next.js &amp; React</p>
          <h1 className="font-serif-display text-6xl sm:text-8xl mt-4 text-gradient-blue">{project.title}</h1>
          <p className="text-xl">{project.hook}</p>
        </header>
        {project.beats.map(({ label, text }) => (
          <section key={label} className="border-t border-border-token pt-5">
            <h2 className="font-serif-display text-3xl italic text-accent">{label}</h2>
            <p className="text-lg leading-relaxed">{text}</p>
          </section>
        ))}
        <a className="inline-block underline" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
      </article>
    </main>
  );
}
