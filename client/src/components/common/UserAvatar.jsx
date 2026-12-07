import { useState } from "react";

const SIZE_CLASSES = {
  xs: "h-7 w-7 text-xs",
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-12 w-12 text-base",
  xl: "h-16 w-16 text-xl sm:h-20 sm:w-20 sm:text-2xl",
};

function UserAvatar({
  src = "",
  name = "User",
  size = "sm",
  variant = "solid",
  rounded = "full",
  className = "",
}) {
  const [failedSrc, setFailedSrc] = useState("");
  const initial = (name || "U").trim().charAt(0).toUpperCase() || "U";
  const showImage = Boolean(src) && failedSrc !== src;
  const roundedClass = rounded === "xl" ? "rounded-xl" : rounded === "md" ? "rounded-md" : "rounded-full";
  const toneClass =
    variant === "soft"
      ? "bg-navy-soft text-navy"
      : "bg-navy text-white";

  if (showImage) {
    return (
      <img
        src={src}
        alt={name || "User profile"}
        onError={() => setFailedSrc(src)}
        className={`shrink-0 border border-stone-200 object-cover ${
          SIZE_CLASSES[size] || SIZE_CLASSES.sm
        } ${roundedClass} ${className}`}
      />
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center font-display font-bold ${
        SIZE_CLASSES[size] || SIZE_CLASSES.sm
      } ${roundedClass} ${toneClass} ${className}`}
      aria-label={name}
    >
      {initial}
    </div>
  );
}

export default UserAvatar;
