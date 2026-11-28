function Card({ children, className = "", onClick, ...props }) {
  return (
    <div
      onClick={onClick}
      className={`rounded-xl border border-stone-200 bg-white p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
