"use client";

import { Menu, X } from "lucide";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "radix-ui";
import { useEffect, useState } from "react";

import { ChangingIcon } from "@/components/icons/changing-icon";
import { ProductName } from "@/components/layout/product-name";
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
  "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground transition-[transform,background-color] duration-150 ease-out hover:bg-panel-strong active:scale-95";

const PAGE_NOTES: Record<MenuPageKey, string> = {
  howItWorks:
    "How facts are captured, checked, versioned, and served across assistants.",
  assistants:
    "Step-by-step setup guides for Claude, ChatGPT, Gemini, Grok, Claude Code, and Codex.",
  documentation:
    "Reference guides for the MCP connector, HTTP summary endpoint, and terminal tool.",
  trust:
    "What Oncetold stores, what it refuses, and how spaces stay isolated.",
  status:
    "Live service health and 90-day uptime recorded every minute.",
  commandLine:
    "Install and use the zero-dependency terminal client and folder hooks.",
  connectorReference:
    "The five MCP tools, input schemas, and outcome contract.",
  apiReference:
    "The read-only summary HTTP endpoint used by coding tool hooks.",
};

/** Full navigation overlay without simple decorative SVGs. */
export function SiteMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const [shownPage, setShownPage] = useState<MenuPageKey>(
    () => findMenuPage(pathname),
  );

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
        <ChangingIcon icon={Menu} size={18} />
      </Dialog.Trigger>
      <AnimatePresence>
        {isOpen ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay forceMount asChild>
              <motion.div
                data-lenis-prevent
                className="fixed inset-0 z-40 bg-ink/70 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              />
            </Dialog.Overlay>
            <Dialog.Content
              forceMount
              asChild
              aria-describedby={undefined}
            >
              <motion.div
                data-lenis-prevent
                className="fixed inset-x-0 top-0 z-50 flex h-[min(100dvh,44rem)] flex-col overflow-hidden rounded-b-xl border-b bg-background outline-none"
                initial={{ y: "-100%" }}
                animate={{ y: "0%" }}
                exit={{ y: "-100%" }}
                transition={{
                  duration: 0.5,
                  ease: PANEL_CURVE,
                }}
              >
                <Dialog.Title className="sr-only">
                  {frameTexts.menuTitle}
                </Dialog.Title>
                <div className="mx-auto flex h-14 w-full max-w-[74rem] shrink-0 items-center justify-between px-5 sm:px-8 lg:px-10">
                  <Dialog.Close asChild>
                    <ProductName
                      address={publicPages.landing.address}
                    />
                  </Dialog.Close>
                  <Dialog.Close
                    aria-label={frameTexts.closeMenu}
                    className={toggleStyle}
                  >
                    <ChangingIcon icon={X} size={18} />
                  </Dialog.Close>
                </div>
                <div className="mx-auto grid min-h-0 w-full max-w-[74rem] flex-1 content-between gap-6 overflow-y-auto overscroll-contain px-5 pt-6 pb-8 sm:px-8 lg:grid-cols-[1fr_auto_1fr] lg:grid-rows-[1fr_auto] lg:px-10">
                  <div className="hidden content-start justify-items-start gap-4 pt-2 lg:grid">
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
                      className="rounded-md text-sm text-muted-foreground hover:text-foreground"
                    >
                      {callsToAction.signIn.label}
                    </Link>
                  </div>
                  <nav
                    aria-label={frameTexts.menuNavigation}
                    className="lg:w-[26rem]"
                  >
                    <ul className="menu-links grid gap-1">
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
                  <div className="hidden content-end justify-self-end pb-2 lg:grid">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={shownPage}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2 }}
                        className="max-w-[16rem] border-l border-accent-border pl-4"
                      >
                        <p className="font-mono text-[0.6875rem] tracking-[0.04em] text-accent uppercase">
                          {publicPages[shownPage].name}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                          {PAGE_NOTES[shownPage]}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                  <div className="flex items-end justify-between gap-6 border-t pt-5 lg:col-span-3">
                    <p className="max-w-[34rem] text-xs leading-relaxed text-muted-foreground max-sm:hidden">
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
        initial={{ y: "100%" }}
        animate={{ y: "0%" }}
        exit={{
          y: "-100%",
          transition: { duration: 0.25 },
        }}
        transition={{
          duration: 0.5,
          delay: 0.14 + order * 0.03,
          ease: LINK_CURVE,
        }}
      >
        <Link
          href={address}
          aria-current={isCurrent ? "page" : undefined}
          onPointerEnter={onShow}
          onFocus={onShow}
          onClick={onChoose}
          className="block rounded-lg py-0.5 font-serif text-[clamp(1.85rem,3.6vw,2.75rem)] leading-[1.12] tracking-[-0.015em] transition-opacity duration-200 focus-visible:-outline-offset-2 aria-[current=page]:text-accent"
        >
          {name}
        </Link>
      </motion.div>
    </li>
  );
}

function findMenuPage(pathname: string): MenuPageKey {
  return (
    MENU_PAGES.find(
      (key) => publicPages[key].address === pathname,
    ) ?? MENU_PAGES[0]
  );
}
