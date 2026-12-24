
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Archi Pure | Architecture & 3D Visualization",
    short_name: "Archi Pure",
    description:
      "Architectural design, 3D modeling and photorealistic visualization.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f5f4f0",
    theme_color: "#242521",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
