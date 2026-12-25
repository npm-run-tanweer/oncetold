import Link from "next/link";
import type { ComponentProps } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import { product } from "@/configuration/product";

import { ProductMark } from "./product-mark";

/** Our logo and name, which lead back to a first page. */
export function ProductName({
  address,
  className,
  ...props
}: Omit<ComponentProps<typeof Link>, "href"> & {
  address: string;
}) {
  return (
    <Link
      {...props}
      href={address}
      className={combineClassNames(
        "inline-flex items-center gap-2.5 rounded-md text-[1.0625rem] tracking-[-0.03em] whitespace-nowrap",
        className,
      )}
    >
      <ProductMark />
      {product.name}
    </Link>
  );
}
