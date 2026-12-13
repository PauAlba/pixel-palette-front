import { useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import { toast } from "sonner";
import { uploadImage } from "@/lib/image";

// Botón "subir foto": comprime, sube y entrega la URL pública. El campo de URL sigue disponible como alternativa.
export function ImageUploadButton({ onUploaded }: { onUploaded: (url: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      onUploaded(await uploadImage(file));
      toast.success("photo uploaded ♡");
    } catch (err: any) {
      toast.error(err.message || "could not upload the photo");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={onFile} data-testid="image-file-input" />
      <button type="button" className="y2k-button cyan" disabled={busy} onClick={() => input.current?.click()}>
        <ImagePlus size={14} /> {busy ? "uploading…" : "upload photo"}
      </button>
    </>
  );
}
