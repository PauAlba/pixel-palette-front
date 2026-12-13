import { apiFetch } from "@/lib/api";

const MAX_SIDE = 1280;
const MAX_BYTES = 1024 * 1024;

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

// Reduce la foto a 1280 px como máximo y la convierte a WebP (o JPEG) para que pese menos de 1 MB.
// Los GIF no se tocan para conservar la animación; solo se valida su tamaño.
export async function prepareImage(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) throw new Error("that file is not an image");
  if (file.type === "image/gif") {
    if (file.size > MAX_BYTES) throw new Error("gif is larger than 1 MB — use a smaller one or paste a link");
    return file;
  }
  if (file.type === "image/svg+xml") throw new Error("svg is not supported — use jpg, png, webp or gif");

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();

  for (const quality of [0.85, 0.7, 0.55, 0.4]) {
    const webp = await toBlob(canvas, "image/webp", quality);
    const blob = webp && webp.type === "image/webp" ? webp : await toBlob(canvas, "image/jpeg", quality);
    if (blob && blob.size <= MAX_BYTES) return blob;
  }
  throw new Error("image is too big even after compressing — try a smaller one");
}

// Sube la imagen a tu backend (que la guarda en Supabase Storage) y devuelve su URL pública.
export async function uploadImage(file: File): Promise<string> {
  const blob = await prepareImage(file);
  const res = await apiFetch<{ url: string }>("/uploads", {
    method: "POST",
    headers: { "Content-Type": blob.type },
    body: blob,
  });
  return res.url;
}
