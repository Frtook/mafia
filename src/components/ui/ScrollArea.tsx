import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";

interface ScrollAreaProps {
  children: React.ReactNode;
  className?: string;
  viewportClassName?: string;
  contentClassName?: string;
}

export default function ScrollArea({
  children,
  className = "",
  viewportClassName = "",
  contentClassName = "",
}: ScrollAreaProps) {
  return (
    <BaseScrollArea.Root
      className={`flex min-h-0 w-full flex-col ${className}`.trim()}
    >
      <BaseScrollArea.Viewport
        className={`min-h-0 w-full flex-1 overscroll-contain rounded-xl focus-visible:outline-2 focus-visible:outline-main-100 ${viewportClassName}`.trim()}
      >
        <BaseScrollArea.Content
          className={`px-1 py-1 pe-3.5 ${contentClassName}`.trim()}
        >
          {children}
        </BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      <BaseScrollArea.Scrollbar
        orientation="vertical"
        className="pointer-events-none flex w-2 justify-center rounded-full bg-surface-elevated/70 p-0.5 opacity-60 transition-opacity duration-150 hover:opacity-100 data-[hovering]:pointer-events-auto data-[scrolling]:pointer-events-auto data-[hovering]:opacity-100 data-[scrolling]:opacity-100 data-[scrolling]:duration-0"
      >
        <BaseScrollArea.Thumb className="w-full rounded-full bg-main-100/75 hover:bg-main-100" />
      </BaseScrollArea.Scrollbar>
      <BaseScrollArea.Corner />
    </BaseScrollArea.Root>
  );
}
