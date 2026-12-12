const ACCEPTED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
]);

const ACCEPTED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'];

export interface ImageMetadataCheck {
  ok: true;
}

export interface ImageValidationError {
  ok: false;
  message: string;
}

export function validateImageFileMetadata(
  file: Pick<File, 'name' | 'type' | 'size'>
): ImageMetadataCheck | ImageValidationError {
  const lowerName = file.name.toLowerCase();
  const hasValidExtension = ACCEPTED_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext)
  );
  const hasValidMime = ACCEPTED_MIME_TYPES.has(file.type.toLowerCase());

  if (!hasValidMime && !hasValidExtension) {
    return {
      ok: false,
      message:
        'Formato de archivo no compatible. Usa una imagen PNG, JPEG o WebP válida; tu diseño actual no se modificó.',
    };
  }

  if (file.type && !hasValidMime) {
    return {
      ok: false,
      message:
        'El tipo de archivo seleccionado no corresponde a una imagen PNG, JPEG o WebP compatible. Tu diseño actual sigue intacto.',
    };
  }

  if (file.size <= 0) {
    return {
      ok: false,
      message: 'El archivo seleccionado está vacío. Elige otra imagen válida.',
    };
  }

  if (file.size > 10 * 1024 * 1024) {
    return {
      ok: false,
      message:
        'La imagen supera el límite de 10 MB para el editor en navegador. Elige una imagen más ligera.',
    };
  }

  return { ok: true };
}

export type DecodedImageResult =
  | {
      ok: true;
      src: string;
      width: number;
      height: number;
    }
  | ImageValidationError;

export function readAndDecodeImageFile(file: File): Promise<DecodedImageResult> {
  const meta = validateImageFileMetadata(file);
  if (!meta.ok) {
    return Promise.resolve(meta);
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => {
      resolve({
        ok: false,
        message:
          'No se pudo leer el archivo desde tu equipo. Intenta con otra imagen PNG o JPEG.',
      });
    };
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        resolve({
          ok: false,
          message:
            'El archivo no pudo interpretarse como imagen. Tu diseño actual sigue intacto.',
        });
        return;
      }

      const img = new Image();
      img.onload = () => {
        if (img.naturalWidth <= 0 || img.naturalHeight <= 0) {
          resolve({
            ok: false,
            message:
              'La imagen no tiene dimensiones válidas. Selecciona otro archivo PNG o JPEG.',
          });
          return;
        }
        resolve({
          ok: true,
          src: result,
          width: img.naturalWidth,
          height: img.naturalHeight,
        });
      };
      img.onerror = () => {
        resolve({
          ok: false,
          message:
            'El navegador no pudo interpretar este archivo como una imagen PNG, JPEG o WebP válida. Tu diseño actual se conserva.',
        });
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
