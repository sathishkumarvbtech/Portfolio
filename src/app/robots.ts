import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
    ],
    sitemap: "https://www.sathishkumarv.dev/sitemap.xml",
    host: "https://www.sathishkumarv.dev",
  };
}
