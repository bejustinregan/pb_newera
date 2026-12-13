type Props = { className?: string };

export function CrownIcon({ className }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M3 7.5a1.5 1.5 0 1 1 2.3 1.27L8.5 12l2.6-5.2a1.5 1.5 0 1 1 1.8 0l2.6 5.2 3.2-3.23A1.5 1.5 0 1 1 20.2 9L18.6 17H5.4L3.8 9A1.5 1.5 0 0 1 3 7.5ZM5.5 18.5h13V20a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-1.5Z" />
    </svg>
  );
}

export function MedalIcon({ className }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M6 2h4.2l2 5.2a7 7 0 0 0-3.9 1.1L6 2Zm7.8 0H18l-2.3 6.3a7 7 0 0 0-2.4-1l-.8-2.1L13.8 2Z" opacity="0.6" />
      <path
        fillRule="evenodd"
        d="M12 8.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13Zm0 2.7-1.1 2.3-2.5.3 1.8 1.8-.4 2.5 2.2-1.2 2.2 1.2-.4-2.5 1.8-1.8-2.5-.3L12 11.2Z"
      />
    </svg>
  );
}

export function TrophyIcon({ className }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M7 3h10v2h3.5v2.5a4.5 4.5 0 0 1-4.2 4.5A5 5 0 0 1 13 14.9V18h3v3H8v-3h3v-3.1A5 5 0 0 1 7.7 12a4.5 4.5 0 0 1-4.2-4.5V5H7V3Zm0 4H5.5v.5A2.5 2.5 0 0 0 7 9.8V7Zm10 0v2.8a2.5 2.5 0 0 0 1.5-2.3V7H17Z" />
    </svg>
  );
}
