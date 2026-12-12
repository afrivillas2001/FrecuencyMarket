import { useEffect, useRef, useState, type RefObject } from 'react';
import type Konva from 'konva';
import { Image as KonvaImage, Text as KonvaText } from 'react-konva';
import type { EditorLayer } from '../../types/frecuency';

interface EditorLayerNodeProps {
  layer: EditorLayer;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onChange: (id: string, patch: Partial<EditorLayer>) => void;
  registerNode: (id: string, node: Konva.Node | null) => void;
}

export function EditorLayerNode({
  layer,
  onSelect,
  onChange,
  registerNode,
}: EditorLayerNodeProps) {
  const nodeRef = useRef<Konva.Text | Konva.Image | null>(null);
  const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    registerNode(layer.id, nodeRef.current);
    return () => registerNode(layer.id, null);
  }, [layer.id, registerNode, loadedImage]);

  useEffect(() => {
    if (layer.type !== 'image') {
      setLoadedImage(null);
      return;
    }

    let cancelled = false;
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!cancelled) {
        setLoadedImage(img);
      }
    };
    img.src = layer.src;

    return () => {
      cancelled = true;
    };
  }, [layer.type, layer.type === 'image' ? layer.src : '']);

  function handleSelect() {
    onSelect(layer.id);
  }

  function handleDragEnd(event: Konva.KonvaEventObject<DragEvent>) {
    onChange(layer.id, {
      x: Math.round(event.target.x()),
      y: Math.round(event.target.y()),
    });
  }

  function handleTransformEnd() {
    const node = nodeRef.current;
    if (!node) return;
    onChange(layer.id, {
      x: Math.round(node.x()),
      y: Math.round(node.y()),
      scaleX: Number(Math.max(0.15, node.scaleX()).toFixed(3)),
      scaleY: Number(Math.max(0.15, node.scaleY()).toFixed(3)),
      rotation: Math.round(node.rotation()),
    });
  }

  if (layer.type === 'text') {
    return (
      <KonvaText
        ref={nodeRef as RefObject<Konva.Text>}
        text={layer.text || 'Texto'}
        x={layer.x}
        y={layer.y}
        padding={6}
        scaleX={layer.scaleX}
        scaleY={layer.scaleY}
        rotation={layer.rotation}
        opacity={layer.opacity}
        fontFamily={layer.fontFamily}
        fontSize={layer.fontSize}
        fontStyle={layer.fontStyle}
        fill={layer.fill}
        align="center"
        draggable
        onClick={handleSelect}
        onTap={handleSelect}
        onDragStart={handleSelect}
        onDragEnd={handleDragEnd}
        onTransformEnd={handleTransformEnd}
      />
    );
  }

  if (!loadedImage) {
    return null;
  }

  return (
    <KonvaImage
      ref={nodeRef as RefObject<Konva.Image>}
      image={loadedImage}
      x={layer.x}
      y={layer.y}
      width={layer.width}
      height={layer.height}
      scaleX={layer.scaleX}
      scaleY={layer.scaleY}
      rotation={layer.rotation}
      opacity={layer.opacity}
      draggable
      onClick={handleSelect}
      onTap={handleSelect}
      onDragStart={handleSelect}
      onDragEnd={handleDragEnd}
      onTransformEnd={handleTransformEnd}
    />
  );
}
