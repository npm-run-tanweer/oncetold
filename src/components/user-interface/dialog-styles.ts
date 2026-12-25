/** Shared by the dialog and the confirmation dialog. */
export const overlayStyle =
  "fixed inset-0 z-50 bg-black/55 duration-200 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:duration-150";

export const dialogPanelStyle =
  "fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 gap-5 overflow-y-auto overscroll-contain rounded-lg border bg-popover p-6 duration-200 ease-out outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-97 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-97 data-[state=closed]:duration-150 sm:p-7";

export const dialogTitleStyle =
  " text-2xl leading-tight tracking-[-0.035em]";

export const dialogDescriptionStyle =
  "text-[0.9375rem] leading-relaxed text-muted-foreground";

/** Menus, lists and other small panels on top of a page. */
export const popoverPanelStyle =
  "z-50 rounded-lg border bg-popover p-1.5 text-foreground duration-150 ease-out data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-97 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-97 data-[state=closed]:duration-100";

export const popoverItemStyle =
  "relative flex min-h-9 cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-45 data-highlighted:bg-panel-strong";
