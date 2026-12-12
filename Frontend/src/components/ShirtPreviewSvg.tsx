import { getShirtColor } from '../data/catalog';
import type { ShirtColorId } from '../types/frecuency';

interface ShirtPreviewSvgProps {
  colorId?: ShirtColorId;
  printSrc?: string;
  alt?: string;
  className?: string;
}

export function ShirtPreviewSvg({
  colorId = 'blanco',
  printSrc,
  alt = 'Camiseta Frecuency',
  className = '',
}: ShirtPreviewSvgProps) {
  const color = getShirtColor(colorId);

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      role="img"
      aria-label={alt}
    >
      <svg
        viewBox="0 0 320 340"
        style={{ width: '100%', height: '100%' }}
        aria-hidden="true"
      >
        <path
          d="M112 36 C126 54 194 54 208 36 L246 48 L296 98 L266 146 L236 124 L236 304 L84 304 L84 124 L54 146 L24 98 L74 48 Z"
          fill={color.hex}
          stroke={color.borderHex}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M112 36 C128 60 192 60 208 36 C192 48 128 48 112 36 Z"
          fill={color.shadeHex}
        />
        <path
          d="M90 124 L90 298 M230 124 L230 298"
          stroke={color.shadeHex}
          strokeWidth="2"
          opacity="0.65"
        />
      </svg>
      {printSrc ? (
        <img
          src={printSrc}
          alt=""
          aria-hidden="true"
          style={{
            position: 'absolute',
            width: '46%',
            height: '46%',
            top: '27%',
            left: '27%',
            objectFit: 'contain',
            pointerEvents: 'none',
          }}
        />
      ) : null}
    </div>
  );
}
