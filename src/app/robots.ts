import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { websitePages } from "@/configuration/website-pages";
import { getApplication } from "@/server/get-application";

/** Pages behind the sign-in are nothing for a search. */
const PRIVATE_PAGES = [
  websitePages.home,
  websitePages.aboutYou,
  websitePages.search,
  websitePages.connections,
  websitePages.import,
  websitePages.activity,
  websitePages.settings,
  websitePages.project(""),
  websitePages.approval,
  websitePages.connectionProblem,
  "/api/",
];

export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection();
  const { applicationUrl } = getApplication();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: PRIVATE_PAGES,
    },
    sitemap: `${applicationUrl}/sitemap.xml`,
  };
}
