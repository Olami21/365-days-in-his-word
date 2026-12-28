import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "365 Days in His Word",
    short_name: "365 Days",
    start_url: "/",
    display: "standalone",
    background_color: "#f2f4ef",
    theme_color: "#2f5d46",
    icons: [{ src: "/app-icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
