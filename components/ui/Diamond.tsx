export function Diamond({ size = 38 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-tan">
      <rect x="11" y="11" width="26" height="26" transform="rotate(45 24 24)" />
      <path d="M19.5 19.5l9 9M28.5 19.5l-9 9" />
    </svg>
  );
}
