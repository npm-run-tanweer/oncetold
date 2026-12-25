import type { MetadataRoute } from "next";

import { BRAND_INK } from "@/configuration/brand";
import { product } from "@/configuration/product";
import { websitePages } from "@/configuration/website-pages";

/** How the website looks when a phone installs it. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: product.name,
    short_name: product.name,
    description: product.description,
    start_url: websitePages.home,
    display: "standalone",
    background_color: BRAND_INK,
    theme_color: BRAND_INK,
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
