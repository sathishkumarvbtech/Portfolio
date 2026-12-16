import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sathishkumar V — Senior Software Engineer & Development Services",
    short_name: "Sathishkumar V",
    description:
      "Software engineering, custom web apps, websites, APIs, Agentic AI & DevOps services by Senior Software Engineer Sathishkumar V.",
    start_url: "/",
    display: "standalone",
    background_color: "#07080c",
    theme_color: "#84afe5",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
