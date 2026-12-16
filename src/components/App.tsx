"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PageLoader, ScrollActivityIndicator } from "./common";
import {
  Contact,
  CoreProjects,
  Hero,
  JourneyDial,
  Navigation,
  Recognition,
  SkillsPhysics,
  WhyDoorAbout,
  WorkStudio,
} from "./modules";

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  useEffect(() => {
    const t1 = setTimeout(() => ScrollTrigger.refresh(), 80);
    const t2 = setTimeout(() => ScrollTrigger.refresh(), 350);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <main className="relative w-full bg-surface text-ink transition-colors duration-300">
      <PageLoader />
      <Navigation />
      <ScrollActivityIndicator />
      <Hero />
      <WhyDoorAbout />
      <WorkStudio />
      <CoreProjects />
      <SkillsPhysics />
      <JourneyDial />
      <Recognition />
      <Contact />
    </main>
  );
}
