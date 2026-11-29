import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog } from "@base-ui/react/dialog";
import homeImage from "../../assets/icons/home.svg";
import Button from "./Button";

interface GameHeaderProps {
  round: number;
  statusLabel: string;
  confirmOnLeave?: boolean;
}

export default function GameHeader({
  round,
  statusLabel,
  confirmOnLeave = true,
}: GameHeaderProps) {
  const navigate = useNavigate();
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false);

  const handleHomeClick = () => {
    if (!confirmOnLeave) {
      navigate("/");
      return;
    }
    setLeaveDialogOpen(true);
  };

  return (
    <>
      <header className="flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={handleHomeClick}
          className="inline-flex items-center gap-2 min-h-[42px] px-3.5 py-2 text-sm font-medium transition-colors border rounded-xl border-surface-border bg-surface-card text-ink-secondary hover:text-ink-primary hover:bg-surface-elevated shrink-0"
        >
          <img src={homeImage} alt="" className="size-5" />
          <span>الرئيسية</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1.5 text-xs font-semibold border rounded-full border-main-100/35 bg-main-100/10 text-main-100">
            الجولة {round}
          </span>
          <span className="px-2.5 py-1.5 text-xs font-medium border rounded-full border-surface-border bg-surface-card text-ink-secondary">
            {statusLabel}
          </span>
        </div>
      </header>

      <Dialog.Root open={leaveDialogOpen} onOpenChange={setLeaveDialogOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 min-h-dvh bg-black/70 backdrop-blur-sm transition-opacity duration-150 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 motion-reduce:transition-none" />
          <Dialog.Popup className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100%-2rem)] max-w-md rounded-2xl border border-surface-border bg-surface-card p-6 text-ink-primary shadow-2xl transition-[transform,opacity] duration-150 ease-out data-[starting-style]:opacity-0 data-[starting-style]:scale-95 data-[ending-style]:opacity-0 data-[ending-style]:scale-95 motion-reduce:transition-none">
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between gap-4 pb-3 border-b border-surface-border">
                <Dialog.Title className="text-lg font-bold text-ink-primary">
                  إنهاء اللعبة الحالية؟
                </Dialog.Title>
                <Dialog.Close
                  aria-label="إغلاق النافذة"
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
                </Dialog.Close>
              </div>

              <Dialog.Description className="text-sm leading-relaxed text-ink-secondary">
                اللعبة لا تزال قيد التشغيل، وإذا رجعت للرئيسية سيتم فقدان تقدم
                الجولة الحالية.
              </Dialog.Description>

              <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
                <Dialog.Close className="inline-flex items-center justify-center min-h-[46px] px-5 py-2.5 font-semibold transition-colors border rounded-xl border-surface-border bg-surface-elevated text-ink-primary hover:bg-surface-border">
                  متابعة اللعب
                </Dialog.Close>
                <Button
                  text="خروج للرئيسية"
                  handleClick={() => navigate("/")}
                />
              </div>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
