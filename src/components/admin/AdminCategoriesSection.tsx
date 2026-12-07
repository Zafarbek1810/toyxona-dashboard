import { useEffect, useState } from "react";
import { adminApi } from "../../lib/api";
import type { SpecialistCategory } from "../../lib/api/types";
import Modal from "../Modal";
import AdminDeleteModal from "./AdminDeleteModal";

type CategoryDraft = {
  id: string;
  name: string;
  short: string;
  icon: string;
  isRental: boolean;
};

const CATEGORY_ICONS = [
  "🎤", "📷", "🎬", "🎻", "🚗", "🎵", "🎧", "🎈", "🎀", "🌸", "🍽️", "💄", "🥁", "🎺", "🚁", "🔥", "🎂", "🥂",
  "🥜", "💧", "🍎", "👰", "🤵", "🪑", "🎁", "🚚", "♻️", "🥗", "✨", "🎭", "🎹", "🎷", "🎸", "🪕", "💐", "💡",
];

const emptyDraft = (): CategoryDraft => ({ id: "", name: "", short: "", icon: "✨", isRental: false });

export default function AdminCategoriesSection() {
  const [rows, setRows] = useState<SpecialistCategory[]>([]);
  const [editing, setEditing] = useState<SpecialistCategory | null>(null);
  const [draft, setDraft] = useState<CategoryDraft>(emptyDraft());
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState<SpecialistCategory | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setRows(await adminApi.categories());
    } catch {
      setRows([]);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const body = {
        name: draft.name.trim(),
        short: draft.short.trim(),
        icon: draft.icon.trim() || "✨",
        group: draft.isRental ? "rental" : null,
      };
      if (editing) await adminApi.updateCategory(editing.id, body);
      else await adminApi.createCategory({ id: draft.id.trim(), ...body });
      setFormOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kategoriya saqlanmadi");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[1200px] space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#00A86B]">Katalog</p>
          <h1 className="mt-1 text-2xl font-black text-gray-900">Yo&apos;nalishlar</h1>
          <p className="mt-1 text-sm text-gray-400">Mutaxassis kategoriyalarini boshqaring</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-2xl border bg-white px-4 py-2 text-right shadow-sm" style={{ borderColor: "var(--border)" }}>
            <p className="text-2xl font-black text-gray-900">{rows.length}</p>
            <p className="text-[11px] font-medium text-gray-400">jami kategoriya</p>
          </div>
          <button type="button" onClick={() => { setEditing(null); setDraft(emptyDraft()); setError(""); setFormOpen(true); }} className="rounded-2xl bg-[#00A86B] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#008f5b]">+ Kategoriya</button>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((item) => (
          <article key={item.id} className="group relative overflow-hidden rounded-3xl border bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg" style={{ borderColor: "var(--border)" }}>
            <div className={item.active ? "absolute inset-x-0 top-0 h-1 bg-[#00A86B]" : "absolute inset-x-0 top-0 h-1 bg-gray-300"} />
            <div className="flex items-start justify-between gap-3">
              <div className="grid size-14 place-items-center rounded-2xl bg-[#E8F8F1] text-3xl shadow-inner">
                {item.icon || "✨"}
              </div>
              <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => adminApi.updateCategory(item.id, { active: !item.active }).then(load)}
                className={item.active ? "rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700 transition hover:bg-green-100" : "rounded-full bg-gray-100 px-3 py-1.5 text-xs font-bold text-gray-500 transition hover:bg-gray-200"}
              >
                <span className={item.active ? "mr-1.5 inline-block size-1.5 rounded-full bg-green-500 align-middle" : "mr-1.5 inline-block size-1.5 rounded-full bg-gray-400 align-middle"} />
                {item.active ? "Faol" : "Yashirin"}
              </button>
              <button type="button" title="Tahrirlash" aria-label="Tahrirlash" onClick={() => { setEditing(item); setDraft({ id: item.id, name: item.name, short: item.short, icon: item.icon, isRental: item.group === "rental" }); setError(""); setFormOpen(true); }} className="grid size-8 place-items-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-700">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4"><path d="m14 6 4 4M5 19l3.5-.7L19 7.8a2.1 2.1 0 0 0-3-3L5.5 15.3 5 19Z" /></svg>
              </button>
              <button type="button" title="O‘chirish" aria-label="O‘chirish" onClick={() => setDeleting(item)} className="grid size-8 place-items-center rounded-full text-gray-400 transition hover:bg-red-50 hover:text-red-600">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4"><path d="M3 6h18M9 6V3h6v3m4 0-1 15H6L5 6m5 4v7m4-7v7" /></svg>
              </button>
              </div>
            </div>
            <div className="mt-5">
              <h2 className="text-lg font-black text-gray-900">{item.name}</h2>
              <p className="mt-1 min-h-10 text-sm leading-5 text-gray-500">{item.short || "Kategoriya tavsifi kiritilmagan."}</p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t pt-4" style={{ borderColor: "var(--border)" }}>
              <span className="text-xs font-medium text-gray-400">Ro&apos;yxatdan o&apos;tgan mutaxassislar</span>
              <span className="rounded-xl bg-gray-50 px-3 py-1.5 text-sm font-black text-gray-800">{item.count || 0}</span>
            </div>
          </article>
        ))}
      </div>
      {rows.length === 0 && (
        <div className="rounded-3xl border border-dashed bg-white px-6 py-12 text-center text-sm text-gray-500" style={{ borderColor: "var(--border)" }}>
          Hozircha kategoriya mavjud emas.
        </div>
      )}
      <Modal open={formOpen} onClose={() => !saving && setFormOpen(false)} title={editing ? "Kategoriyani tahrirlash" : "Yangi kategoriya"}>
        <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); void save(); }}>
          {!editing && <input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="ID, masalan: florist" value={draft.id} onChange={(event) => setDraft({ ...draft, id: event.target.value })} className="w-full rounded-xl border px-3 py-2.5 text-sm" />}
          <input required placeholder="Kategoriya nomi" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} className="w-full rounded-xl border px-3 py-2.5 text-sm" />
          <input required placeholder="Qisqa tavsif" value={draft.short} onChange={(event) => setDraft({ ...draft, short: event.target.value })} className="w-full rounded-xl border px-3 py-2.5 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1 text-sm font-semibold text-gray-700"><span>Icon</span><select required value={draft.icon} onChange={(event) => setDraft({ ...draft, icon: event.target.value })} className="w-full rounded-xl border bg-white px-3 py-2.5 text-xl" aria-label="Kategoriya iconi">{CATEGORY_ICONS.map((icon) => <option key={icon} value={icon}>{icon}</option>)}</select></label>
            <label className="flex items-center gap-3 self-end rounded-xl border px-3 py-3 text-sm font-semibold text-gray-700"><input type="checkbox" checked={draft.isRental} onChange={(event) => setDraft({ ...draft, isRental: event.target.checked })} className="size-4 accent-[#00A86B]" /><span>Ijarachi</span></label>
          </div>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={saving} className="w-full rounded-xl bg-[#00A86B] py-2.5 text-sm font-bold text-white disabled:opacity-50">{saving ? "Saqlanmoqda…" : "Saqlash"}</button>
        </form>
      </Modal>
      {deleting && <AdminDeleteModal title="Kategoriyani o‘chirish" name={deleting.name} onClose={() => setDeleting(null)} onConfirm={() => adminApi.deleteCategory(deleting.id).then(load)} />}
    </div>
  );
}
