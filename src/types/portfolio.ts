export interface ProfileData {
  name: string;
  wordmark: string;
  roleLine1: string;
  roleLine2: string;
  email: string;
  secondaryEmail: string;
  linkedin: string;
  resumePath: string;
  location: string;
  timeZone: string;
  timeLabel: string;
  quoteStart: string;
  quoteHighlight1: string;
  quoteMid: string;
  quoteHighlight2: string;
}

export interface NavItem {
  id: string;
  label: string;
  sectionSelector: string;
  progressOffset?: number;
}

export interface ScrollSectionMeta {
  id: string;
  label: string;
  scrollHint: string;
  sectionSelector: string;
  progressOffset: number;
}

export interface CounterMetric {
  id: string;
  position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  target: number;
  decimals: number;
  suffix: string;
  caption: string;
}

export interface AboutFact {
  label: string;
  value: string;
}

export interface WorkFilm {
  id: string;
  index: string;
  kind: string;
  title: string;
  summary: string;
  desktopVideo: string;
  mobileVideo: string;
  poster: string;
}

export interface CoreProjectBeat {
  label: "The problem" | "What I built" | "The result";
  text: string;
}

export interface CoreProject {
  id: string;
  index: string;
  tabLabel: string;
  kind: string;
  title: string;
  hook: string;
  beats: [CoreProjectBeat, CoreProjectBeat, CoreProjectBeat];
  stack: string[];
  urlPill: string;
  poster: string;
  video: string;
  mockType: "lms" | "myledger" | "cloud";
}

export interface SkillBallItem {
  id: string;
  name: string;
  tone: "black" | "blue" | "white";
  family: string;
}

export interface JourneyMilestone {
  id: string;
  yearMarker: number;
  displayYear: string;
  period: string;
  title: string;
  place: string;
  summary: string;
  kind: "education" | "work" | "next";
}

export interface RecognitionAchievement {
  id: string;
  index: string;
  target: number;
  suffix: string;
  caption: string;
  subline: string;
}

export interface CredentialRow {
  number: string;
  title: string;
  issuer: string;
}
