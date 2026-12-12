import type { RefObject } from 'react';
import type Konva from 'konva';
import { Group, Layer, Line, Path, Rect, Text } from 'react-konva';
import { getShirtColor } from '../../data/catalog';
import type { ShirtColorId } from '../../types/frecuency';

export const LOGICAL_WIDTH = 600;
export const LOGICAL_HEIGHT = 680;
export const PRINT_AREA = {
  x: 180,
  y: 170,
  width: 240,
  height: 300,
};

interface ShirtSilhouetteProps {
  colorId: ShirtColorId;
  side: 'frontal' | 'trasera';
  guideRef: RefObject<Konva.Group | null>;
}

export function ShirtSilhouette({
  colorId,
  side,
  guideRef,
}: ShirtSilhouetteProps) {
  const color = getShirtColor(colorId);
  const neckPath =
    side === 'frontal'
      ? 'M222 86 C248 134 352 134 378 86 C352 104 248 104 222 86 Z'
      : 'M222 86 C250 104 350 104 378 86 C352 94 248 94 222 86 Z';

  return (
    <Layer listening={false}>
      <Rect
        x={0}
        y={0}
        width={LOGICAL_WIDTH}
        height={LOGICAL_HEIGHT}
        fill="#07070c"
      />
      {/* T-shirt base silhouette */}
      <Path
        data="M222 86 C248 124 352 124 378 86 L448 108 L544 212 L486 306 L432 264 L432 606 L168 606 L168 264 L114 306 L56 212 L152 108 Z"
        fill={color.hex}
        stroke={color.borderHex}
        strokeWidth={3}
        lineJoin="round"
        shadowColor="rgba(255, 60, 166, 0.25)"
        shadowBlur={24}
      />

      {/* Collar shading */}
      <Path data={neckPath} fill={color.shadeHex} />

      {/* Subtle sleeve & hem seams */}
      <Line
        points={[174, 264, 174, 594]}
        stroke={color.shadeHex}
        strokeWidth={2}
        opacity={0.55}
      />
      <Line
        points={[426, 264, 426, 594]}
        stroke={color.shadeHex}
        strokeWidth={2}
        opacity={0.55}
      />
      <Line
        points={[170, 588, 430, 588]}
        stroke={color.shadeHex}
        strokeWidth={2}
        dash={[6, 5]}
        opacity={0.45}
      />

      {side === 'frontal' ? (
        <Rect
          x={280}
          y={114}
          width={40}
          height={12}
          cornerRadius={3}
          fill={color.isDark ? '#272936' : '#dfe2ec'}
          opacity={0.8}
        />
      ) : null}

      {/* Print area guide (hidden on thumbnail export) */}
      <Group ref={guideRef}>
        <Rect
          x={PRINT_AREA.x}
          y={PRINT_AREA.y}
          width={PRINT_AREA.width}
          height={PRINT_AREA.height}
          stroke="#ff6bc1"
          strokeWidth={1.5}
          dash={[8, 6]}
          opacity={0.7}
          cornerRadius={6}
        />
        <Text
          x={PRINT_AREA.x}
          y={PRINT_AREA.y - 20}
          width={PRINT_AREA.width}
          align="center"
          text={`Área de estampado (${side === 'frontal' ? 'Frontal' : 'Trasera'})`}
          fontSize={12}
          fill="#ff8ad0"
          opacity={0.85}
        />
      </Group>
    </Layer>
  );
}
