import { product } from "@/configuration/product";

/** Tells search engines the name of the website. */
export function WebsiteDescription({
  applicationUrl,
}: {
  applicationUrl: string;
}) {
  const description = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: product.name,
    url: applicationUrl,
    description: product.description,
  });
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        // Nothing in it can end the script early.
        __html: description.replaceAll(
          "<",
          String.raw`\u003c`,
        ),
      }}
    />
  );
}
