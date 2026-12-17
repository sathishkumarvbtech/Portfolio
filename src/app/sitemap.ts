import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://www.sathishkumarv.dev",
      changeFrequency: "monthly",
      priority: 1,
    },
    { url: "https://www.sathishkumarv.dev/case-studies/cloud-portals" },
  ];
}
