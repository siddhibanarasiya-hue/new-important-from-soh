import { useState } from "react";
import { ChevronDown, Ruler } from "lucide-react";
import { SPECS, FORMATS } from "./specs";

export default function SizeGuide() {
  const [open, setOpen] = useState(true);
  return (
    <div data-testid="admin-size-guide" className="mt-6 overflow-hidden rounded-3xl border border-[#F7B282] bg-[#FFF8F1]">
      <button data-testid="admin-size-guide-toggle" onClick={() => setOpen(!open)} className="flex w-full items-center gap-3 px-5 py-4 text-left">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-[#172536] text-white"><Ruler className="h-4 w-4" /></span>
        <span className="flex-1">
          <span className="block font-display font-bold text-[#172536]">Image sizes guide</span>
          <span className="block text-xs text-[#64748B]">Every image slot and the exact size it needs · {FORMATS}</span>
        </span>
        <ChevronDown className={`h-4 w-4 text-[#64748B] transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="overflow-x-auto border-t border-[#F7B282]/50 bg-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-[#FAF6F1] text-xs uppercase tracking-[0.12em] text-[#64748B]">
              <tr><th className="px-5 py-2.5">Image</th><th className="px-3 py-2.5">Exact size</th><th className="px-3 py-2.5">Shape</th><th className="px-3 py-2.5">Smallest OK</th><th className="px-5 py-2.5">Where it shows</th></tr>
            </thead>
            <tbody>
              {Object.entries(SPECS).map(([k, s]) => (
                <tr key={k} data-testid={`size-guide-row-${k}`} className="border-t border-[#F1ECE5] align-top">
                  <td className="px-5 py-3 font-semibold text-[#172536]">{s.name}</td>
                  <td className="whitespace-nowrap px-3 py-3 font-bold text-[#2E936A]">{s.size}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-[#172536]">{s.ratioLabel}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-[#475569]">{s.min} px wide</td>
                  <td className="px-5 py-3 text-[#475569]">{s.where}<span className="mt-0.5 block text-xs text-[#64748B]">{s.tip}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
