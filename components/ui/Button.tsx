import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline"; loading?: boolean };

export function Button({ variant = "primary", loading, children, disabled, className = "", ...props }: Props) {
  const gaya =
    variant === "primary"
      ? "bg-brand text-white hover:bg-brand-dark"
      : "border border-brand-line bg-white text-brand-dark hover:bg-brand-soft";
  return (
    <button
      className={`h-10 w-full rounded-[10px] text-sm font-semibold shadow-figma transition disabled:opacity-60 ${gaya} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? "Memproses..." : children}
    </button>
  );
}
