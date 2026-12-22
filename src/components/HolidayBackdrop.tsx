/**
 * Cozy snowy Christmas night photographic backdrop + gentle falling snow overlay.
 */

const SNOW_PARTICLES = [
  { left: '6%', size: 4, duration: '11s', delay: '-2s', opacity: 0.7 },
  { left: '14%', size: 3, duration: '14s', delay: '-7s', opacity: 0.55 },
  { left: '22%', size: 5, duration: '12s', delay: '-4s', opacity: 0.65 },
  { left: '31%', size: 3, duration: '15s', delay: '-9s', opacity: 0.5 },
  { left: '42%', size: 4, duration: '13s', delay: '-1s', opacity: 0.6 },
  { left: '53%', size: 3, duration: '16s', delay: '-6s', opacity: 0.5 },
  { left: '64%', size: 5, duration: '11.5s', delay: '-3s', opacity: 0.65 },
  { left: '74%', size: 3.5, duration: '14.5s', delay: '-8s', opacity: 0.55 },
  { left: '83%', size: 4.5, duration: '12.5s', delay: '-5s', opacity: 0.7 },
  { left: '92%', size: 3, duration: '15.5s', delay: '-10s', opacity: 0.55 },
  { left: '19%', size: 2.5, duration: '17s', delay: '-12s', opacity: 0.45 },
  { left: '79%', size: 2.5, duration: '16.5s', delay: '-11s', opacity: 0.45 },
];

export function HolidayBackdrop() {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Full-bleed cozy snowy Christmas night photograph */}
      <img
        src="/images/bg-holiday-night.jpg"
        alt=""
        className="w-full h-full object-cover object-center holiday-photo"
      />

      {/* Atmospheric scrim & vignette for receipt legibility */}
      <div className="absolute inset-0 holiday-scrim" />

      {/* Gentle drifting snowflakes */}
      <div className="absolute inset-0 overflow-hidden">
        {SNOW_PARTICLES.map((p, i) => (
          <span
            key={i}
            className="holiday-snowflake"
            style={{
              left: p.left,
              width: `${p.size}px`,
              height: `${p.size}px`,
              opacity: p.opacity,
              animationDuration: p.duration,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Photographic cozy snowy Christmas night backdrop for the PNG Export Canvas.
 */
export function ExportHolidayFrame() {
  return (
    <div
      className="absolute inset-0 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      <img
        src="/images/bg-holiday-night.jpg"
        alt=""
        className="w-full h-full object-cover object-center holiday-photo"
      />
      <div className="absolute inset-0 holiday-scrim" />
    </div>
  );
}
