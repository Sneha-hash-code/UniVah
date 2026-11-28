function Input({
  label,
  type = "text",
  placeholder = "",
  className = "",
  id,
  ...props
}) {
  const inputId = id || props.name;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-zinc-700"
        >
          {label}
        </label>
      )}

      <input
        id={inputId}
        type={type}
        placeholder={placeholder}
        className={`w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-navy focus:ring-2 focus:ring-navy/10 ${className}`}
        {...props}
      />
    </div>
  );
}

export default Input;
