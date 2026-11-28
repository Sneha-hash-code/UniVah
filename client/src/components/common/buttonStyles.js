const VARIANT_CLASSES = {
  primary:
    "bg-navy text-white hover:bg-navy-hover border border-transparent shadow-xs",
  secondary:
    "border border-stone-300 bg-white text-zinc-800 hover:bg-stone-50 hover:border-stone-400",
  ghost:
    "border border-transparent bg-transparent text-zinc-700 hover:bg-stone-100 hover:text-zinc-900",
  success:
    "bg-pine text-white hover:bg-pine-hover border border-transparent shadow-xs",
  danger:
    "border border-red-200 bg-white text-red-700 hover:bg-red-50 hover:border-red-300",
  dangerSolid:
    "bg-red-700 text-white hover:bg-red-800 border border-transparent shadow-xs",
};

const SIZE_CLASSES = {
  sm: "px-3.5 py-2 text-sm",
  md: "px-5 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

export function getButtonClassName({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
} = {}) {
  return [
    "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy/30 focus-visible:ring-offset-1 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-55",
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}
