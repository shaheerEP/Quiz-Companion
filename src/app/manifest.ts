import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Quiz Companion",
    short_name: "Quiz Companion",
    description: "Live Class Quiz Companion & Spaced-Repetition Revision Cards",
    start_url: "/revision",
    shortcuts: [
      { name: "World Builder", url: "/student/builder", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
    ],
    display: "standalone",
    background_color: "#030712",
    theme_color: "#7c3aed",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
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
