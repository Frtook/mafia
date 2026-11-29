import { useEffect, useId, useRef } from "react";
import Button from "../../components/ui/Button";

interface PopupProps {
  title: string;
  children?: React.ReactNode;
  handleClick: () => void;
  className?: string;
  handleClose: () => void;
  confirmText?: string;
}

export default function Popup({
  title,
  children,
  handleClick,
  className = "",
  handleClose,
  confirmText = "موافق",
}: PopupProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    if ("closedBy" in HTMLDialogElement.prototype) {
      return () => {
        if (dialog.open) dialog.close();
      };
    }

    // Light-dismiss fallback for browsers without <dialog closedby="any">
    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleClose}
      {...({ closedby: "any" } as Record<string, string>)}
      className={`w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-surface-border bg-surface-card p-0 text-ink-primary shadow-2xl ${className}`.trim()}
    >
      <div className="flex flex-col gap-5 p-6">
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-surface-border">
          <h1 id={titleId} className="text-lg font-bold text-ink-primary">
            {title}
          </h1>
          <button
            type="button"
            aria-label="إغلاق النافذة"
            onClick={handleClose}
            className="inline-flex items-center justify-center transition-colors rounded-xl size-10 bg-surface-elevated text-ink-secondary hover:text-ink-primary hover:bg-surface-border"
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
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto">{children}</div>

        <div className="flex justify-end pt-2">
          <Button
            className="w-full sm:w-auto"
            text={confirmText}
            handleClick={handleClick}
          />
        </div>
      </div>
    </dialog>
  );
}
