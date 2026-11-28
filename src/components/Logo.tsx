export function Logo() {
  return (
    <div className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 44 44" fill="none">
        <circle cx="22" cy="22" r="16.5" stroke="currentColor" strokeOpacity=".35" />
        <circle cx="22" cy="22" r="10.5" stroke="currentColor" strokeOpacity=".65" />
        <path d="M22 2v8M22 34v8M2 22h8M34 22h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="22" cy="22" r="4.25" fill="var(--acid)" />
        <circle cx="22" cy="22" r="9" stroke="var(--acid)" strokeOpacity=".28" className="brand-ping" />
      </svg>
    </div>
  );
}
