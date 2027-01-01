// Ikon dari ekspor Figma (reservasi.svg). Warna mengikuti class text-*.

type P = { className?: string };

export function IkonKalender({ className }: P) {
  return (
    <svg viewBox="298.5 29.5 31.9 31.9" className={className} aria-hidden="true">
      <path d="M300.047 58.7969C300.047 59.4364 300.564 59.9531 301.203 59.9531H327.797C328.436 59.9531 328.953 59.4364 328.953 58.7969V43.6211H300.047V58.7969ZM327.797 33.6484H321.727V31.3359C321.727 31.177 321.596 31.0469 321.438 31.0469H319.414C319.255 31.0469 319.125 31.177 319.125 31.3359V33.6484H309.875V31.3359C309.875 31.177 309.745 31.0469 309.586 31.0469H307.562C307.404 31.0469 307.273 31.177 307.273 31.3359V33.6484H301.203C300.564 33.6484 300.047 34.1651 300.047 34.8047V41.1641H328.953V34.8047C328.953 34.1651 328.436 33.6484 327.797 33.6484Z" fill="currentColor" />
    </svg>
  );
}

export function IkonNaik({ className }: P) {
  return (
    <svg viewBox="296.2 126.3 19.7 11.3" className={className} aria-hidden="true">
      <path d="M314.333 127.833L307.25 134.917L303.083 130.75L297.667 136.167" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M309.333 127.833H314.333V132.833" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IkonDaftar({ className }: P) {
  return (
    <svg viewBox="299.3 451.3 31.3 31.3" className={className} aria-hidden="true">
      <path d="M310.042 475.5C309.103 475.5 308.202 475.127 307.537 474.463C306.873 473.799 306.5 472.898 306.5 471.958V461.333H303.667C302.108 461.333 300.833 462.608 300.833 464.167V478.333C300.833 479.892 302.108 481.167 303.667 481.167H317.833C319.392 481.167 320.667 479.892 320.667 478.333V475.5H310.042Z" fill="currentColor" />
      <path d="M326.333 452.833H312.167C310.608 452.833 309.333 454.108 309.333 455.667V469.833C309.333 471.392 310.608 472.667 312.167 472.667H326.333C327.892 472.667 329.167 471.392 329.167 469.833V455.667C329.167 454.108 327.892 452.833 326.333 452.833ZM324.917 467H313.583V464.167H324.917V467ZM324.917 461.333H313.583V458.5H324.917V461.333Z" fill="currentColor" />
    </svg>
  );
}
