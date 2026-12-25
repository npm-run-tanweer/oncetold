import { product } from "@/configuration/product";

/**
 * Names the browser's tab after something that is only
 * known once the page has loaded it.
 */
export function DocumentTitle({ text }: { text: string }) {
  return <title>{`${text} | ${product.name}`}</title>;
}
