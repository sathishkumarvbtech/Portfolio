import type { NavItem } from "@/types";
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
