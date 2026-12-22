/**
 * Cozy snowy Christmas night photographic backdrop with bright,
 * organic free-form fluffy snowflakes falling across the window area.
 */

type FlakeShape = 'puff' | 'tuft' | 'crystal' | 'drift';

interface SnowFlake {
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  sway: 'a' | 'b';
  shape: FlakeShape;
}

const WINDOW_SNOW: SnowFlake[] = [
  // Large foreground fluffy 함박눈 (organic varied shapes)
  { left: '4%', size: 13, duration: '12.2s', delay: '-1.1s', opacity: 0.96, sway: 'a', shape: 'puff' },
  { left: '12%', size: 11, duration: '14.4s', delay: '-6.2s', opacity: 0.92, sway: 'b', shape: 'crystal' },
  { left: '19%', size: 14, duration: '13.0s', delay: '-3.4s', opacity: 0.95, sway: 'a', shape: 'tuft' },
  { left: '27%', size: 10, duration: '15.2s', delay: '-9.7s', opacity: 0.9, sway: 'b', shape: 'drift' },
  { left: '34%', size: 13.5, duration: '12.8s', delay: '-0.6s', opacity: 0.96, sway: 'a', shape: 'puff' },
  { left: '42%', size: 11.5, duration: '14.0s', delay: '-7.8s', opacity: 0.92, sway: 'b', shape: 'tuft' },
  { left: '49%', size: 14.5, duration: '13.4s', delay: '-4.5s', opacity: 0.96, sway: 'a', shape: 'crystal' },
  { left: '57%', size: 11, duration: '14.9s', delay: '-11.2s', opacity: 0.9, sway: 'b', shape: 'puff' },
  { left: '64%', size: 13.5, duration: '12.5s', delay: '-2.3s', opacity: 0.95, sway: 'a', shape: 'drift' },
  { left: '72%', size: 12, duration: '13.8s', delay: '-8.4s', opacity: 0.93, sway: 'b', shape: 'tuft' },
  { left: '80%', size: 14, duration: '13.1s', delay: '-5.0s', opacity: 0.96, sway: 'a', shape: 'crystal' },
  { left: '88%', size: 11.5, duration: '14.6s', delay: '-10.1s', opacity: 0.92, sway: 'b', shape: 'puff' },
  { left: '95%', size: 12.5, duration: '12.9s', delay: '-1.8s', opacity: 0.94, sway: 'a', shape: 'tuft' },

  // Medium mid-depth flakes
  { left: '8%', size: 8.5, duration: '15.8s', delay: '-4.0s', opacity: 0.86, sway: 'b', shape: 'tuft' },
  { left: '16%', size: 7.5, duration: '16.5s', delay: '-12.3s', opacity: 0.84, sway: 'a', shape: 'drift' },
  { left: '23%', size: 9, duration: '15.1s', delay: '-7.1s', opacity: 0.88, sway: 'b', shape: 'puff' },
  { left: '31%', size: 8, duration: '16.9s', delay: '-2.6s', opacity: 0.85, sway: 'a', shape: 'crystal' },
  { left: '38%', size: 9.5, duration: '15.4s', delay: '-9.2s', opacity: 0.88, sway: 'b', shape: 'tuft' },
  { left: '46%', size: 8, duration: '16.2s', delay: '-13.6s', opacity: 0.85, sway: 'a', shape: 'drift' },
  { left: '53%', size: 9, duration: '15.6s', delay: '-1.4s', opacity: 0.88, sway: 'b', shape: 'puff' },
  { left: '61%', size: 7.5, duration: '17.1s', delay: '-6.5s', opacity: 0.84, sway: 'a', shape: 'crystal' },
  { left: '68%', size: 9, duration: '15.3s', delay: '-10.8s', opacity: 0.88, sway: 'b', shape: 'tuft' },
  { left: '76%', size: 8, duration: '16.7s', delay: '-3.9s', opacity: 0.85, sway: 'a', shape: 'drift' },
  { left: '84%', size: 9.5, duration: '15.0s', delay: '-12.0s', opacity: 0.88, sway: 'b', shape: 'puff' },
  { left: '92%', size: 8, duration: '16.4s', delay: '-7.6s', opacity: 0.85, sway: 'a', shape: 'crystal' },

  // Smaller distant flakes for depth
  { left: '6%', size: 5.5, duration: '18.8s', delay: '-8.2s', opacity: 0.74, sway: 'a', shape: 'drift' },
  { left: '21%', size: 5, duration: '20.0s', delay: '-14.5s', opacity: 0.7, sway: 'b', shape: 'puff' },
  { left: '36%', size: 5.5, duration: '19.2s', delay: '-5.7s', opacity: 0.74, sway: 'a', shape: 'tuft' },
  { left: '51%', size: 5, duration: '20.4s', delay: '-16.2s', opacity: 0.7, sway: 'b', shape: 'drift' },
  { left: '66%', size: 5.5, duration: '18.6s', delay: '-3.1s', opacity: 0.74, sway: 'a', shape: 'puff' },
  { left: '81%', size: 5, duration: '19.8s', delay: '-11.5s', opacity: 0.72, sway: 'b', shape: 'tuft' },
  { left: '94%', size: 5.5, duration: '19.0s', delay: '-9.0s', opacity: 0.74, sway: 'a', shape: 'drift' },
];

function FlakeSvg({ shape }: { shape: FlakeShape }) {
  switch (shape) {
    // Organic irregular cotton-like snow clump
    case 'puff':
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <path
            d="M11.5 3.2 C15.2 2.4, 18.8 5.2, 19.6 8.4 C21.8 10.6, 20.6 15.6, 17.4 17.8 C15.2 20.8, 10.2 21.4, 7.2 18.8 C3.6 17.4, 2.2 12.6, 4.4 9.2 C5.2 5.4, 8.2 3.8, 11.5 3.2 Z"
            fill="#ffffff"
          />
        </svg>
      );
    // Asymmetric fluffy snow tuft
    case 'tuft':
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <path
            d="M9.4 4.2 C12.8 2.8, 16.4 4.6, 17.8 7.6 C20.8 8.8, 21.6 13.4, 18.8 16.2 C17.6 19.6, 12.6 20.6, 9.8 18.4 C6.4 19.4, 3.2 16.0, 4.2 12.4 C2.8 9.2, 5.8 5.4, 9.4 4.2 Z"
            fill="#ffffff"
          />
        </svg>
      );
    // Soft hand-drawn 6-point fluffy snow star
    case 'crystal':
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <path
            d="M12 2.5 C13.4 6.5, 14.5 7.2, 19.2 6.8 C16.2 10.2, 16.2 11.6, 20.5 14.8 C15.6 14.6, 14.6 15.6, 14.2 20.8 C11.4 17.2, 10.2 17.2, 6.2 20.2 C7.8 15.6, 7.2 14.4, 2.8 13.2 C6.8 10.8, 7.0 9.6, 5.2 5.2 C9.4 7.4, 10.6 6.8, 12 2.5 Z"
            fill="#ffffff"
          />
        </svg>
      );
    // Elongated wind-drifted flake
    case 'drift':
      return (
        <svg viewBox="0 0 24 24" className="w-full h-full" aria-hidden="true">
          <path
            d="M7.2 6.4 C11.4 4.2, 17.8 5.8, 19.8 10.2 C21.2 13.8, 17.6 18.2, 12.8 18.6 C7.6 19.2, 3.6 16.2, 3.8 11.8 C4.0 9.2, 5.2 7.4, 7.2 6.4 Z"
            fill="#ffffff"
          />
        </svg>
      );
  }
}

const BG_IMAGE_URL = `${import.meta.env.BASE_URL}images/bg-holiday-night.jpg`;

export function HolidayBackdrop() {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Aspect-locked 16:9 cover stage so window snow aligns cleanly with the window area */}
      <div className="window-cover-stage">
        <img
          src={BG_IMAGE_URL}
          alt=""
          className="w-full h-full object-cover holiday-photo"
        />

        {/* Free-form fluffy snowfall across the window area (no harsh mullion clipping) */}
        <div className="absolute left-[22.5%] top-[15%] w-[55%] h-[68%] overflow-hidden window-snow-mask">
          {WINDOW_SNOW.map((p, i) => (
            <span
              key={i}
              className={
                p.sway === 'b'
                  ? 'window-snowflake window-snowflake-b'
                  : 'window-snowflake'
              }
              style={{
                left: p.left,
                width: `${p.size}px`,
                height: `${p.size}px`,
                opacity: p.opacity,
                animationDuration: p.duration,
                animationDelay: p.delay,
              }}
            >
              <FlakeSvg shape={p.shape} />
            </span>
          ))}
        </div>
      </div>

      {/* Atmospheric scrim & vignette for receipt legibility */}
      <div className="absolute inset-0 holiday-scrim" />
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
        src={BG_IMAGE_URL}
        alt=""
        className="w-full h-full object-cover object-center holiday-photo"
      />
      <div className="absolute inset-0 holiday-scrim" />
    </div>
  );
}
