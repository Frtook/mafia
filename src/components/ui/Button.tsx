interface ButtonProps {
  text: string;
  handleClick: () => void;
  className?: string;
  disabled?: boolean;
}

export default function Button({
  text,
  handleClick,
  className = "",
  disabled = false,
}: ButtonProps) {
  const backgroundClass = disabled ? "bg-gray-500" : "bg-main-200";

  return (
    <button
      className={`${className} ${backgroundClass} font-bold text-white rounded-lg px-5 py-2`.trim()}
      onClick={handleClick}
      disabled={disabled}
    >
      {text && <span>{text}</span>}
    </button>
  );
}
