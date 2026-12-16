import type { NavItem, ScrollSectionMeta } from "@/types";
import { SECTION_IDS } from "./theme";

export const NAV_ITEMS: NavItem[] = [
  { id: "about", label: "About", sectionSelector: `#${SECTION_IDS.whyDoor}`, progressOffset: 0.62 },
  { id: "work", label: "Work", sectionSelector: `#${SECTION_IDS.work}`, progressOffset: 0.06 },
  {
    id: "projects",
    label: "Projects",
    sectionSelector: `#${SECTION_IDS.coreProjects}`,
    progressOffset: 0.04,
  },
  { id: "skills", label: "Skills", sectionSelector: `#${SECTION_IDS.skills}`, progressOffset: 0.25 },
  { id: "journey", label: "Journey", sectionSelector: `#${SECTION_IDS.journey}`, progressOffset: 0.06 },
  { id: "contact", label: "Contact", sectionSelector: `#${SECTION_IDS.contact}`, progressOffset: 0 },
];

export const SCROLL_SECTIONS: ScrollSectionMeta[] = [
  {
    id: SECTION_IDS.hero,
    label: "Intro",
    scrollHint: "Scroll to explore",
    sectionSelector: `#${SECTION_IDS.hero}`,
    progressOffset: 0,
  },
  {
    id: SECTION_IDS.whyDoor,
    label: "Why & About",
    scrollHint: "Scroll to open door",
    sectionSelector: `#${SECTION_IDS.whyDoor}`,
    progressOffset: 0.14,
  },
  {
    id: SECTION_IDS.work,
    label: "Selected Work",
    scrollHint: "Scroll · Selected work",
    sectionSelector: `#${SECTION_IDS.work}`,
    progressOffset: 0.06,
  },
  {
    id: SECTION_IDS.coreProjects,
    label: "Projects",
    scrollHint: "Scroll · Core projects",
    sectionSelector: `#${SECTION_IDS.coreProjects}`,
    progressOffset: 0.04,
  },
  {
    id: SECTION_IDS.skills,
    label: "Skills",
    scrollHint: "Scroll · Continue to journey",
    sectionSelector: `#${SECTION_IDS.skills}`,
    progressOffset: 0.25,
  },
  {
    id: SECTION_IDS.journey,
    label: "Journey",
    scrollHint: "Scroll · Timeline dial",
    sectionSelector: `#${SECTION_IDS.journey}`,
    progressOffset: 0.06,
  },
  {
    id: SECTION_IDS.recognition,
    label: "Recognition",
    scrollHint: "Scroll · Achievements",
    sectionSelector: `#${SECTION_IDS.recognition}`,
    progressOffset: 0.08,
  },
  {
    id: SECTION_IDS.contact,
    label: "Contact",
    scrollHint: "Reach out",
    sectionSelector: `#${SECTION_IDS.contact}`,
    progressOffset: 0,
  },
];
