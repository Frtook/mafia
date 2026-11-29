import { Dialog } from "@base-ui/react/dialog";
import Button from "../../components/ui/Button";

interface PopupProps {
  open: boolean;
  title: string;
  children?: React.ReactNode;
  handleClick: () => void;
  handleClose: () => void;
  confirmText?: string;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
}

export default function Popup({
  open,
  title,
  children,
  handleClick,
  handleClose,
  confirmText = "موافق",
  initialFocusRef,
}: PopupProps) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          handleClose();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 min-h-dvh bg-black/70 backdrop-blur-sm transition-opacity duration-150 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none" />
        <Dialog.Popup
          initialFocus={initialFocusRef}
          className="fixed left-1/2 top-1/2 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-surface-border bg-surface-card p-6 text-ink-primary shadow-2xl transition-[transform,opacity] duration-150 ease-out data-[ending-style]:scale-95 data-[starting-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 motion-reduce:transition-none"
        >
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between gap-4 border-b border-surface-border pb-3">
              <Dialog.Title className="text-lg font-bold text-ink-primary">
                {title}
              </Dialog.Title>
              <Dialog.Close
                aria-label="إغلاق النافذة"
                className="inline-flex size-10 items-center justify-center rounded-xl bg-surface-elevated text-ink-secondary transition-colors hover:bg-surface-border hover:text-ink-primary"
              >
                <svg
                  aria-hidden="true"
                  className="size-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </Dialog.Close>
            </div>

            <div className="max-h-[65vh] overflow-y-auto p-1">{children}</div>

            <div className="flex justify-end pt-2">
              <Button
                className="w-full sm:w-auto"
                text={confirmText}
                handleClick={handleClick}
              />
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
