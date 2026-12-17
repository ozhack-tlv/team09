// Small illustrations for the two routes, drawn in the logo's style.

export function InnerIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <circle cx="60" cy="60" r="44" fill="none" stroke="currentColor" strokeWidth="9" />
      {[0, 72, 144, 216, 288].map((deg) => {
        const r = (deg * Math.PI) / 180;
        return <circle key={deg} cx={60 + 22 * Math.cos(r)} cy={60 + 22 * Math.sin(r)} r="9" fill="currentColor" />;
      })}
    </svg>
  );
}

export function OpenIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <path d="M 92 30 A 44 44 0 1 0 104 66" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" />
      <circle cx="52" cy="50" r="9" fill="currentColor" />
      <circle cx="66" cy="74" r="9" fill="currentColor" />
      <circle cx="42" cy="76" r="9" fill="currentColor" />
      <circle cx="112" cy="44" r="9" fill="currentColor" className="step" />
    </svg>
  );
}
