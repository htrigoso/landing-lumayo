import { useId } from "react";
import QRCode from "qrcode";
import { site } from "@/lib/site";

// Real, scannable QR: opens WhatsApp with the clinic number shown on the card.
// Error correction "H" (30%) keeps it readable behind the centre brand badge.
export const CARD_QR_URL = `https://wa.me/${site.whatsappNumber}`;

const qr = QRCode.create(CARD_QR_URL, { errorCorrectionLevel: "H" });
const SIZE = qr.modules.size;
const FINDER = 7; // 7x7 finder pattern, drawn as rounded squares below
const MARGIN = 1; // light quiet zone inside the white card frame
const VIEW = SIZE + MARGIN * 2;

const BADGE_SIZE = 7;
const BADGE_X = SIZE / 2 - BADGE_SIZE / 2;
const BADGE_PAD = 1.4;
const LOGO_SIZE = BADGE_SIZE - BADGE_PAD * 2;

/** True when (x, y) sits inside one of the three finder patterns. */
function isInFinderZone(x: number, y: number): boolean {
  const inTopLeft = x < FINDER && y < FINDER;
  const inTopRight = x >= SIZE - FINDER && y < FINDER;
  const inBottomLeft = x < FINDER && y >= SIZE - FINDER;
  return inTopLeft || inTopRight || inBottomLeft;
}

/** True when the module (x, y) is covered by the centre brand badge. */
function isUnderBadge(x: number, y: number): boolean {
  return x + 1 > BADGE_X && x < BADGE_X + BADGE_SIZE && y + 1 > BADGE_X && y < BADGE_X + BADGE_SIZE;
}

const dots: Array<{ x: number; y: number }> = [];
for (let y = 0; y < SIZE; y++) {
  for (let x = 0; x < SIZE; x++) {
    if (isInFinderZone(x, y) || isUnderBadge(x, y)) continue;
    if (qr.modules.get(y, x)) dots.push({ x, y });
  }
}

const finderOrigins = [
  { x: 0, y: 0 },
  { x: SIZE - FINDER, y: 0 },
  { x: 0, y: SIZE - FINDER },
];

const DEFAULT_STOPS: [string, string] = ["var(--color-azul-700)", "var(--color-aqua-500)"];

export function CardQr({ className, stops = DEFAULT_STOPS }: { className?: string; stops?: [string, string] }) {
  // useId output can contain characters that are unsafe inside url(#...); keep only the safe ones.
  const gradientId = `qr-grad-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const fill = `url(#${gradientId})`;

  return (
    <svg
      viewBox={`${-MARGIN} ${-MARGIN} ${VIEW} ${VIEW}`}
      className={className}
      role="img"
      aria-label="Código QR para escribir a Lumayo por WhatsApp"
      shapeRendering="geometricPrecision"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2={SIZE} y2={SIZE} gradientUnits="userSpaceOnUse">
          <stop offset="0" style={{ stopColor: stops[0] }} />
          <stop offset="1" style={{ stopColor: stops[1] }} />
        </linearGradient>
      </defs>

      {dots.map(({ x, y }) => (
        <circle key={`${x}-${y}`} cx={x + 0.5} cy={y + 0.5} r={0.42} fill={fill} />
      ))}

      {finderOrigins.map(({ x, y }) => (
        <g key={`${x}-${y}`}>
          <rect x={x + 0.5} y={y + 0.5} width="6" height="6" rx="2" fill="none" stroke={fill} strokeWidth="1" />
          <rect x={x + 2} y={y + 2} width="3" height="3" rx="1" fill={fill} />
        </g>
      ))}

      <rect
        x={BADGE_X}
        y={BADGE_X}
        width={BADGE_SIZE}
        height={BADGE_SIZE}
        rx={1.8}
        style={{ fill: "var(--color-bg)", stroke: "var(--color-azul-200)" }}
        strokeWidth={0.1}
      />
      <image
        href="/brand/lumayo-isotipo.svg"
        x={BADGE_X + BADGE_PAD}
        y={BADGE_X + BADGE_PAD}
        width={LOGO_SIZE}
        height={LOGO_SIZE}
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
}
