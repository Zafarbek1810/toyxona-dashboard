import { useRef, useState } from "react";
import { uploadsApi } from "../lib/api";
import { mediaUrl } from "../lib/api/client";
import type { VenueDraft } from "./VenueForm";

function splitImages(value: string) {
  return value.split("\n").map((item) => item.trim()).filter(Boolean);
}

export default function OwnerVenueImageManager({ draft, onChange }: { draft: VenueDraft; onChange: (next: VenueDraft) => void }) {
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const upload = async (file: File | undefined, target: "image" | "gallery") => {
    if (!file || uploading) return;
    setUploading(true);
    setError("");
    try {
      const saved = await uploadsApi.image(file);
      const current = draftRef.current;
      if (target === "image") onChange({ ...current, image: saved.url });
      else onChange({ ...current, gallery: [...splitImages(current.gallery), saved.url].join("\n") });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Rasm yuklanmadi");
    } finally {
      setUploading(false);
    }
  };

  const gallery = splitImages(draft.gallery);

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border bg-white p-4 shadow-sm" style={{ borderColor: "var(--border)" }}>
        <div className="mb-3 flex items-start justify-between gap-3">
          <div><h3 className="font-bold text-gray-900">Asosiy rasm</h3><p className="mt-1 text-xs text-gray-500">Katalogda birinchi ko‘rinadigan rasm</p></div>
          {draft.image && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">Tanlangan</span>}
        </div>
        {draft.image ? (
          <div className="group relative overflow-hidden rounded-xl bg-gray-100">
            <img src={mediaUrl(draft.image)} alt="Asosiy rasm" className="h-56 w-full object-cover" />
            <button type="button" disabled={uploading} onClick={() => onChange({ ...draftRef.current, image: "" })} aria-label="Asosiy rasmni o‘chirish" className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/95 text-red-600 shadow-sm transition hover:bg-red-50">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4"><path d="M3 6h18M9 6V3h6v3m4 0-1 15H6L5 6m5 4v7m4-7v7" /></svg>
            </button>
          </div>
        ) : (
          <div className="grid h-56 place-items-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 text-center">
            <div><p className="text-sm font-semibold text-gray-600">Asosiy rasm tanlanmagan</p><p className="mt-1 text-xs text-gray-400">JPG, PNG, WEBP yoki GIF</p></div>
          </div>
        )}
        <label className="mt-3 flex cursor-pointer items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100">
          {draft.image ? "Asosiy rasmni almashtirish" : "Asosiy rasm qo‘shish"}
          <input type="file" disabled={uploading} accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => { void upload(event.target.files?.[0], "image"); event.target.value = ""; }} className="sr-only" />
        </label>
      </section>

      <section className="rounded-2xl border bg-white p-4 shadow-sm" style={{ borderColor: "var(--border)" }}>
        <div className="mb-3 flex items-start justify-between gap-3">
          <div><h3 className="font-bold text-gray-900">Galereya</h3><p className="mt-1 text-xs text-gray-500">Qo‘shimcha rasmlarni boshqaring</p></div>
          <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-600">{gallery.length} ta</span>
        </div>
        {gallery.length ? (
          <div className="grid grid-cols-2 gap-2">
            {gallery.map((src, index) => (
              <div key={index + "-" + src} className="group relative overflow-hidden rounded-xl bg-gray-100">
                <img src={mediaUrl(src)} alt={"Galereya rasmi " + (index + 1)} className="h-28 w-full object-cover" />
                <button type="button" disabled={uploading} onClick={() => onChange({ ...draftRef.current, gallery: gallery.filter((_, itemIndex) => itemIndex !== index).join("\n") })} aria-label={(index + 1) + "-rasmni o‘chirish"} className="absolute right-2 top-2 grid size-8 place-items-center rounded-full bg-white/95 text-red-600 opacity-0 shadow-sm transition group-hover:opacity-100 focus-visible:opacity-100">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-3.5"><path d="M3 6h18M9 6V3h6v3m4 0-1 15H6L5 6m5 4v7m4-7v7" /></svg>
                </button>
              </div>
            ))}
          </div>
        ) : <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">Galereyada rasm yo‘q</div>}
        <label className="mt-3 flex cursor-pointer items-center justify-center rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700">
          <span className="mr-2 text-lg leading-none">+</span> Galereyaga rasm qo‘shish
          <input type="file" disabled={uploading} accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => { void upload(event.target.files?.[0], "gallery"); event.target.value = ""; }} className="sr-only" />
        </label>
      </section>
      {uploading && <p role="status" className="text-sm text-gray-500">Rasm yuklanmoqda…</p>}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
