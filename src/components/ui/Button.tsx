interface ButtonProps {
  text: string;
  handleClick: () => void;
  className?: string;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "outline";
  type?: "button" | "submit" | "reset";
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-main-200 hover:bg-[#a33756] text-white shadow-sm shadow-black/25",
  secondary:
    "bg-surface-elevated hover:bg-surface-border text-ink-primary border border-surface-border",
  outline:
    "bg-transparent hover:bg-main-100/10 text-main-100 border border-main-100/60",
};

export default function Button({
  text,
  handleClick,
  className = "",
  disabled = false,
  variant = "primary",
  type = "button",
}: ButtonProps) {
  const stateClass = disabled
    ? "bg-surface-elevated text-ink-secondary/60 border border-surface-border cursor-not-allowed"
    : `${VARIANT_CLASSES[variant]} active:scale-[0.99]`;

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center min-h-[46px] px-6 py-2.5 font-semibold rounded-xl transition-colors duration-150 ${stateClass} ${className}`.trim()}
      onClick={handleClick}
      disabled={disabled}
    >
      {text && <span>{text}</span>}
    </button>
  );
}
