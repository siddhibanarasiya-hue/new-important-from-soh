import { useRef, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { api, errMsg } from "@/lib/api";
import { mediaSrc } from "@/lib/media";

const TYPES = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];

const sizeOf = (file) => new Promise((res) => {
  const img = new Image();
  img.onload = () => { res([img.naturalWidth, img.naturalHeight]); URL.revokeObjectURL(img.src); };
  img.onerror = () => res(null);
  img.src = URL.createObjectURL(file);
});

export default function MediaUploadField({ label, value, onChange, testId, round = false, wide = false, hint, fallback, checkRatio = false, imgFit = "cover" }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const shown = value ? mediaSrc(value) : fallback;

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!TYPES.includes(file.type)) return toast.error("Upload a PNG, JPG, WEBP or SVG image");
    if (file.size > 2 * 1024 * 1024) return toast.error("Image must be under 2 MB");
    if (checkRatio && file.type !== "image/svg+xml") {
      const dims = await sizeOf(file);
      if (dims && (Math.abs(dims[0] / dims[1] - 16 / 9) > 0.25 || dims[0] < 800))
        toast.warning(`This image is ${dims[0]} × ${dims[1]} px. For a perfect fill use 1600 × 900 px, or pick "Fit inside on white" for logos.`, { duration: 7000 });
    }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await api.post("/admin/media/upload", fd);
      onChange(r.data.url);
      toast.success(`${label} uploaded. Press Save to publish.`);
    } catch (x) { toast.error(errMsg(x)); }
    setBusy(false);
  };

  return (
    <div data-testid={testId}>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#64748B]">{label}</p>
      {hint && <p className="mt-1 text-xs text-[#64748B]">{hint}</p>}
      <div className={`mt-2 flex gap-3 ${wide ? "flex-col items-start" : "items-center"}`}>
        <span className={`keep-light grid shrink-0 place-items-center overflow-hidden border border-[#E2DDD6] bg-[#FAF6F1] ${round ? "h-14 w-14 rounded-full" : wide ? "aspect-[16/9] w-full max-w-sm rounded-2xl" : "h-14 w-24 rounded-xl"}`}>
          {shown ? <img data-testid={`${testId}-preview`} src={shown} alt="" className={`h-full w-full ${round ? "object-contain p-1" : imgFit === "contain" ? "bg-white object-contain p-[10%]" : "object-cover"}`} /> : <ImagePlus className="h-5 w-5 text-[#94A3B8]" />}
        </span>
        <div className="flex flex-wrap gap-2">
          <button type="button" data-testid={`${testId}-upload-btn`} onClick={() => input.current?.click()} disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#172536] px-3.5 py-1.5 text-xs font-semibold text-[#172536] transition-colors hover:bg-[#172536] hover:text-white disabled:opacity-50">
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}{value ? "Replace" : "Upload"}
          </button>
          {value && (
            <button type="button" data-testid={`${testId}-clear-btn`} onClick={() => onChange("")}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-[#64748B] hover:text-[#172536]">
              <X className="h-3.5 w-3.5" />Use default
            </button>
          )}
        </div>
        <input ref={input} type="file" accept={TYPES.join(",")} hidden onChange={pick} data-testid={`${testId}-input`} />
      </div>
    </div>
  );
}
