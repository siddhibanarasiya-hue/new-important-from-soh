import { useRef, useState } from "react";
import { Camera, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api, errMsg } from "@/lib/api";
import { useApp } from "@/context/AppContext";
import { mediaSrc } from "@/lib/media";

const LOGO_BASE = `${process.env.REACT_APP_BACKEND_URL}/api/brand-logos`;

export default function BrandLogoSlot({ brandKey, version, fallbackSrc, onUploaded, Icon }) {
  const { user } = useApp();
  const input = useRef(null);
  const [busy, setBusy] = useState(false);

  const upload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) return toast.error("Upload a PNG, JPG or WEBP image");
    if (file.size > 2 * 1024 * 1024) return toast.error("Logo must be under 2 MB");
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await api.post(`/admin/brand-logos/${brandKey}`, fd);
      onUploaded(brandKey, r.data.id);
      toast.success("Logo updated");
    } catch (x) { toast.error(errMsg(x)); }
    setBusy(false);
  };

  return (
    <span className="relative inline-block">
      <span data-testid={`brand-logo-slot-${brandKey}`} className="grid h-9 w-9 place-items-center overflow-hidden rounded-full border-2 border-white bg-white text-[#172536] shadow-sm sm:h-14 sm:w-14">
        {version ? <img data-testid={`brand-logo-img-${brandKey}`} src={`${LOGO_BASE}/${brandKey}?v=${version}`} alt={`${brandKey} logo`} className="h-full w-full object-cover" />
          : fallbackSrc ? <img data-testid={`brand-logo-img-${brandKey}`} src={mediaSrc(fallbackSrc)} alt={`${brandKey} logo`} className="h-full w-full object-cover" />
          : <Icon className="h-4 w-4 sm:h-6 sm:w-6" />}
      </span>
      {user?.is_admin && (
        <>
          <button type="button" data-testid={`brand-logo-upload-${brandKey}`} onClick={() => input.current?.click()} disabled={busy} aria-label="Upload brand logo"
            className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-[#172536] text-white shadow ring-2 ring-white transition-transform hover:scale-110 sm:h-6 sm:w-6">
            {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Camera className="h-3 w-3" />}
          </button>
          <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={upload} data-testid={`brand-logo-input-${brandKey}`} />
        </>
      )}
    </span>
  );
}
