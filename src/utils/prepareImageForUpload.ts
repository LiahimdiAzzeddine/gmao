const HEIC_MIME_TYPES = new Set([
  'image/heic',
  'image/heif',
  'image/heic-sequence',
  'image/heif-sequence',
]);

function isHeicImage(file: File): boolean {
  return HEIC_MIME_TYPES.has(file.type.toLowerCase()) || /\.(heic|heif)$/i.test(file.name);
}

export async function prepareImageForUpload(file: File): Promise<File> {
  if (!isHeicImage(file)) return file;

  try {
    const { default: heic2any } = await import('heic2any');
    const conversionResult = await heic2any({
      blob: file,
      toType: 'image/jpeg',
      quality: 0.9,
    });
    const jpegBlob = Array.isArray(conversionResult) ? conversionResult[0] : conversionResult;
    const baseName = file.name.replace(/\.(heic|heif)$/i, '') || 'photo';

    return new File([jpegBlob], `${baseName}.jpg`, {
      type: 'image/jpeg',
      lastModified: file.lastModified,
    });
  } catch (error) {
    console.error(`Échec de la conversion HEIC de ${file.name}:`, error);
    throw new Error(`Impossible de convertir la photo HEIC « ${file.name} » en JPEG.`);
  }
}
