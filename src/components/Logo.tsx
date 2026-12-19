import { Link } from "react-router-dom";

export function Logo({ size = 34, withText = true }: { size?: number; withText?: boolean }) {
  return (
    <Link to="/" className="wordmark group flex items-center gap-1.5" aria-label="Lumen home">
      <img
        src="/logo.svg"
        alt=""
        width={size}
        height={size}
        className="transition-transform duration-500 ease-[var(--ease-spring)] group-hover:rotate-[20deg] group-hover:scale-110"
      />
      {withText && (
        <span className="text-[1.55rem] italic font-extrabold tracking-[-.065em] text-fg-strong">Lumen</span>
      )}
    </Link>
  );
}
