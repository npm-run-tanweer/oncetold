"use client";

import { Menu, X } from "lucide";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "radix-ui";
import { useEffect, useState } from "react";

import { ChangingIcon } from "@/components/icons/changing-icon";
import { ProductName } from "@/components/layout/product-name";
import { pageShapes } from "@/components/shapes/flat-shapes";
import { MorphingShape } from "@/components/shapes/morphing-shape";
import { ThemeSwitch } from "@/components/theme/theme-switch";
import { PrimaryButton } from "@/components/user-interface/primary-button";
import {
  MENU_PAGES,
  type MenuPageKey,
  publicPages,
} from "@/configuration/public-pages";

import {
  callsToAction,
  frameTexts,
} from "../content/frame-texts";

const PANEL_CURVE = [0.77, 0, 0.175, 1] as const;
const LINK_CURVE = [0.23, 1, 0.32, 1] as const;

const toggleStyle =
  "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground transition-[transform,background-color] duration-150 ease-out hover:bg-panel-strong active:scale-95";

/**
 * Every page of the website, on a panel that comes down
 * over the page. The page itself moves a little with it.
 */
export function SiteMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const [shownPage, setShownPage] = useState<MenuPageKey>(
    () => findMenuPage(pathname),
  );

  // globals.css moves the page behind the panel.
  useEffect(() => {
    document.documentElement.toggleAttribute(
      "data-menu-open",
      isOpen,
    );
  }, [isOpen]);

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(isOpening) => {
        setShownPage(findMenuPage(pathname));
        setIsOpen(isOpening);
      }}
    >
      <Dialog.Trigger
        aria-label={frameTexts.openMenu}
        className={toggleStyle}
      >
        <ChangingIcon icon={Menu} size={20} />
      </Dialog.Trigger>
      <AnimatePresence>
        {isOpen ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay forceMount asChild>
              <motion.div
                data-lenis-prevent
                className="fixed inset-0 z-40 bg-ink/60"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
              />
            </Dialog.Overlay>
            <Dialog.Content
              forceMount
              asChild
              aria-describedby={undefined}
            >
              <motion.div
                data-lenis-prevent
                className="fixed inset-x-0 top-0 z-50 flex h-[min(100dvh,54rem)] flex-col overflow-hidden rounded-b-xl bg-background outline-none"
                initial={{ y: "-100%" }}
                animate={{ y: "0%" }}
                exit={{ y: "-100%" }}
                transition={{
                  duration: 0.6,
                  ease: PANEL_CURVE,
                }}
              >
                <Dialog.Title className="sr-only">
                  {frameTexts.menuTitle}
                </Dialog.Title>
                <div className="mx-auto flex h-18 w-full max-w-[96rem] shrink-0 items-center justify-between px-5 sm:px-8 lg:px-12">
                  <Dialog.Close asChild>
                    <ProductName
                      address={publicPages.landing.address}
                    />
                  </Dialog.Close>
                  <Dialog.Close
                    aria-label={frameTexts.closeMenu}
                    className={toggleStyle}
                  >
                    <ChangingIcon icon={X} size={20} />
                  </Dialog.Close>
                </div>
                <div className="mx-auto grid min-h-0 w-full max-w-[96rem] flex-1 content-between gap-6 overflow-y-auto overscroll-contain px-5 pt-4 pb-7 sm:px-8 lg:grid-cols-[1fr_auto_1fr] lg:grid-rows-[1fr_auto] lg:px-12">
                  <div className="hidden content-start justify-items-start gap-5 pt-4 lg:grid">
                    <PrimaryButton
                      address={
                        callsToAction.createAccount.address
                      }
                      onClick={() => setIsOpen(false)}
                    >
                      {callsToAction.createAccount.label}
                    </PrimaryButton>
                    <Link
                      href={callsToAction.signIn.address}
                      onClick={() => setIsOpen(false)}
                      className="rounded-md text-[0.9375rem] text-muted-foreground hover:text-foreground"
                    >
                      {callsToAction.signIn.label}
                    </Link>
                  </div>
                  <nav
                    aria-label={frameTexts.menuNavigation}
                    className="lg:w-[34rem]"
                  >
                    <ul className="menu-links">
                      {MENU_PAGES.map((key, index) => (
                        <MenuLink
                          key={key}
                          pageKey={key}
                          order={index}
                          isCurrent={
                            pathname ===
                            publicPages[key].address
                          }
                          onShow={() => setShownPage(key)}
                          onChoose={() => setIsOpen(false)}
                        />
                      ))}
                    </ul>
                  </nav>
                  <motion.div
                    className="hidden self-end justify-self-end lg:block"
                    initial={{
                      clipPath: "inset(100% 0% 0% 0%)",
                    }}
                    animate={{
                      clipPath: "inset(0% 0% 0% 0%)",
                    }}
                    transition={{
                      duration: 0.6,
                      delay: 0.3,
                      ease: PANEL_CURVE,
                    }}
                  >
                    <MorphingShape
                      shape={pageShapes[shownPage]}
                      className="size-[min(17rem,30vh)] text-accent"
                    />
                  </motion.div>
                  <div className="flex items-end justify-between gap-6 lg:col-span-3">
                    <p className="max-w-[34rem] text-sm leading-relaxed text-muted-foreground max-sm:hidden">
                      {frameTexts.independence}
                    </p>
                    <div className="flex flex-1 items-center justify-between gap-3 sm:hidden">
                      <PrimaryButton
                        address={
                          callsToAction.createAccount
                            .address
                        }
                        onClick={() => setIsOpen(false)}
                      >
                        {callsToAction.createAccount.label}
                      </PrimaryButton>
                    </div>
                    <ThemeSwitch />
                  </div>
                </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}

function MenuLink({
  pageKey,
  order,
  isCurrent,
  onShow,
  onChoose,
}: {
  pageKey: MenuPageKey;
  order: number;
  isCurrent: boolean;
  onShow: () => void;
  onChoose: () => void;
}) {
  const { address, name } = publicPages[pageKey];
  return (
    <li className="overflow-hidden">
      <motion.div
        initial={{ y: "105%" }}
        animate={{ y: "0%" }}
        exit={{ y: "-105%", transition: { duration: 0.3 } }}
        transition={{
          duration: 0.7,
          delay: 0.22 + order * 0.04,
          ease: LINK_CURVE,
        }}
      >
        <Link
          href={address}
          aria-current={isCurrent ? "page" : undefined}
          onPointerEnter={onShow}
          onFocus={onShow}
          onClick={onChoose}
          className="block rounded-lg py-[0.06em] text-[clamp(2.25rem,min(5vw,7.6vh),4.25rem)] leading-[1.08] tracking-[-0.045em] transition-opacity duration-200 focus-visible:-outline-offset-2"
        >
          {name}
        </Link>
      </motion.div>
    </li>
  );
}

/** The page a visitor is on, or the first of the menu. */
function findMenuPage(pathname: string): MenuPageKey {
  return (
    MENU_PAGES.find(
      (key) => publicPages[key].address === pathname,
    ) ?? MENU_PAGES[0]
  );
}
