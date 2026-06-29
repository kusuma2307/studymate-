import type { MetadataRoute } from "next";

/** Next serves this at /manifest.webmanifest and injects the <link> automatically. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "StudyMate",
    short_name: "StudyMate",
    description: "Turn your notes into answers, flashcards and quizzes.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#FBF1EC",
    theme_color: "#7B61FF",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
