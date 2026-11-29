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
      className={`flex flex-col w-full min-h-0 ${className}`.trim()}
    >
      <BaseScrollArea.Viewport
        className={`flex-1 min-h-0 w-full rounded-xl overscroll-contain focus-visible:outline-2 focus-visible:outline-main-100 ${viewportClassName}`.trim()}
      >
        <BaseScrollArea.Content
          className={`px-1 py-1 pe-3.5 ${contentClassName}`.trim()}
        >
          {children}
        </BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      <BaseScrollArea.Scrollbar
        orientation="vertical"
        className="flex justify-center w-2 p-0.5 rounded-full bg-surface-elevated/70 opacity-60 transition-opacity duration-150 pointer-events-none hover:opacity-100 data-[hovering]:opacity-100 data-[hovering]:pointer-events-auto data-[scrolling]:opacity-100 data-[scrolling]:pointer-events-auto data-[scrolling]:duration-0"
      >
        <BaseScrollArea.Thumb className="w-full rounded-full bg-main-100/75 hover:bg-main-100" />
      </BaseScrollArea.Scrollbar>
      <BaseScrollArea.Corner />
    </BaseScrollArea.Root>
  );
}
