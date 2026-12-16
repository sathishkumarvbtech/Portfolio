import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://sathishkumarv.dev",
      lastModified: new Date("2026-12-16T00:00:00Z"),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
