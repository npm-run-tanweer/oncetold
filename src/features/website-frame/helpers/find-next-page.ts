import {
  MENU_PAGES,
  type MenuPageKey,
} from "@/configuration/public-pages";

/** The page after this one in the menu, in a circle. */
export function findNextPage(
  pageKey: MenuPageKey,
): MenuPageKey {
  const position = MENU_PAGES.indexOf(pageKey) + 1;
  return MENU_PAGES[position] ?? MENU_PAGES[0];
}
