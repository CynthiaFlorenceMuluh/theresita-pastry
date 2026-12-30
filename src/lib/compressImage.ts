export const MAX_IMAGE_EDGE = 1000;
export const MAX_IMAGE_BYTES = 250 * 1024;

export type CompressedImage = {
  dataUrl: string;
  mimeType: "image/webp" | "image/jpeg";
  width: number;
  height: number;
  bytes: number;
};

export type CompressProgress = (percent: number, label: string) => void;

function dataUrlBytes(dataUrl: string): number {
  const comma = dataUrl.indexOf(",");
  const base64 = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
  return Math.ceil((base64.length * 3) / 4);
}

function loadImage(source: Blob | string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not read that photo."));
    if (typeof source === "string") {
      image.crossOrigin = "anonymous";
      image.src = source;
      return;
    }
    image.src = URL.createObjectURL(source);
  });
}

function canvasToDataUrl(canvas: HTMLCanvasElement, type: string, quality: number): string {
  return canvas.toDataURL(type, quality);
}

export async function compressImage(
  source: Blob | string,
  onProgress?: CompressProgress,
): Promise<CompressedImage> {
  onProgress?.(8, "Reading photo");
  const image = await loadImage(source);
  const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not prepare the photo.");
  context.drawImage(image, 0, 0, width, height);
  if (typeof source !== "string") URL.revokeObjectURL(image.src);

  const types: Array<"image/webp" | "image/jpeg"> = ["image/webp", "image/jpeg"];
  let best: CompressedImage | null = null;

  for (const mimeType of types) {
    for (let quality = 0.86; quality >= 0.45; quality -= 0.08) {
      onProgress?.(Math.round(20 + (0.86 - quality) * 80), `Compressing ${mimeType === "image/webp" ? "WebP" : "JPEG"}`);
      const dataUrl = canvasToDataUrl(canvas, mimeType, quality);
      if (!dataUrl.startsWith(`data:${mimeType}`)) continue;
      const bytes = dataUrlBytes(dataUrl);
      const candidate: CompressedImage = { dataUrl, mimeType, width, height, bytes };
      if (!best || bytes < best.bytes) best = candidate;
      if (bytes <= MAX_IMAGE_BYTES) {
        onProgress?.(100, "Photo ready");
        return candidate;
      }
    }
  }

  if (!best) throw new Error("Could not compress that photo.");
  if (best.bytes > MAX_IMAGE_BYTES) {
    throw new Error("That photo is still too large after compression. Try a smaller picture.");
  }
  onProgress?.(100, "Photo ready");
  return best;
}

export async function compressImageFromUrl(url: string, onProgress?: CompressProgress): Promise<CompressedImage> {
  onProgress?.(4, "Downloading photo");
  const response = await fetch(url);
  if (!response.ok) throw new Error("Could not download that photo.");
  const blob = await response.blob();
  return compressImage(blob, onProgress);
}
