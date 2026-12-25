import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { assistants } from "@/configuration/assistants";
import { publicPages } from "@/configuration/public-pages";
import { websitePages } from "@/configuration/website-pages";
import { getApplication } from "@/server/get-application";

/** Every page that a search engine may show. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const { applicationUrl } = getApplication();
  return [
    ...Object.values(publicPages).map(
      ({ address }) => address,
    ),
    ...Object.keys(assistants).map((key) =>
      websitePages.publicGuide(key),
    ),
  ].map((address) => ({
    url: new URL(address, applicationUrl).href,
  }));
}
