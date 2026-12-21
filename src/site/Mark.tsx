/** The house mark: the pit board in miniature. Three rows of the day's meats, one struck off. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M8 4h16l-2 4H10z" fill="currentColor" />
      <rect x="4" y="11" width="24" height="3" fill="currentColor" />
      <rect x="4" y="17.5" width="9" height="3" fill="currentColor" />
      <rect x="15" y="16.5" width="13" height="5" fill="currentColor" opacity=".55" />
      <rect x="4" y="24" width="24" height="3" fill="currentColor" />
    </svg>
  );
}
