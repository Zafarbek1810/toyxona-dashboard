import TableActionButton from "../TableActionButton";
import TableLoader from "../TableLoader";
import { useTableRequest } from "../../hooks/useTableRequest";
import { useEffect, useState } from "react";
import Modal from "../Modal";
import AdminDeleteModal from "./AdminDeleteModal";
import AdminDetailsModal from "./AdminDetailsModal";
import StatusPill from "../StatusPill";
import { adminApi } from "../../lib/api";
import type { Specialist, SpecialistCategory } from "../../lib/api/types";
import { DISTRICTS, REGIONS, STATUS_LABEL } from "../../lib/wedding";
import { formatDateShort, formatPrice } from "../../lib/format";

const field = "w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus:border-[#00A86B]";

export default function AdminSpecialistsSection() {
  const [rows, setRows] = useState<Specialist[]>([]);
  const [categories, setCategories] = useState<SpecialistCategory[]>([]);
  const [open, setOpen] = useState(false);
  const [specialistToDelete, setSpecialistToDelete] = useState<Specialist | null>(null);
  const [selectedSpecialist, setSelectedSpecialist] = useState<Specialist | null>(null);
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("host");
  const [region, setRegion] = useState("Xorazm");
  const [district, setDistrict] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [priceFrom, setPriceFrom] = useState("");
  const [formError, setFormError] = useState("");

  const { loading, updating, error: tableError, refresh, run } = useTableRequest();

  const load = async () => {
    const [list, cats] = await Promise.all([adminApi.specialists(), adminApi.categories()]);
    setRows(list);
    setCategories(cats);
    if (cats[0]) setCategoryId(cats[0].id);
  };

  useEffect(() => {
    void refresh(load);
  }, []);

  const create = () => run(async () => {
    setFormError("");
    try {
      await adminApi.createSpecialist({
        name,
        categoryId,
        region,
        district,
        phone,
        bio,
        priceFrom: priceFrom ? Number(priceFrom) : null,
        status: "active",
      });
      setOpen(false);
      setName("");
      setBio("");
      await refresh(load);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Saqlanmadi");
    }
  });

  return (
    <div className="max-w-[1400px] space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-gray-900">Mutaxassislar</h1>
          <p className="text-sm text-gray-400">{rows.length} ta profil</p>
        </div>
        <button type="button" className="rounded-xl bg-[#00A86B] text-white text-sm font-semibold px-4 py-2" onClick={() => { setFormError(""); setOpen(true); }}>Qo&apos;shish</button>
      </div>
      {tableError && <p role="alert" className="text-sm text-red-600">{tableError}</p>}
      <div className="bg-white rounded-2xl border overflow-hidden" style={{ borderColor: "var(--border)" }}>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs text-gray-400">
            <tr>
              <th className="px-4 py-3">Ism</th>
              <th className="px-4 py-3">Yo&apos;nalish</th>
              <th className="px-4 py-3">Hudud</th>
              <th className="px-4 py-3">Holat</th>
              <th className="px-4 py-3 text-right">Amallar</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <TableLoader columns={5} updating={updating} /> : rows.map((item) => (
              <tr key={item.id} onClick={() => setSelectedSpecialist(item)} className="cursor-pointer border-t hover:bg-gray-50" style={{ borderColor: "var(--border)" }}>
                <td className="px-4 py-3 font-semibold">
                  <button type="button" aria-haspopup="dialog" className="text-left hover:underline" onClick={(event) => { event.stopPropagation(); setSelectedSpecialist(item); }}>{item.name}</button>
                </td>
                <td className="px-4 py-3">{item.category || item.categoryId}</td>
                <td className="px-4 py-3 text-gray-500">{item.region}</td>
                <td className="px-4 py-3"><StatusPill status={item.status} label={item.statusLabel || STATUS_LABEL[item.status || ""]} /></td>
                <td className="px-4 py-3 text-right space-x-2" onClick={(event) => event.stopPropagation()}>
                  {item.status !== "active" && (
                    <TableActionButton icon="check" label="Tasdiqlash" tone="success" onClick={() => void refresh(load, () => adminApi.updateSpecialist(item.id, { status: "active" }))} />
                  )}
                  <TableActionButton icon="star" label={item.featured ? "Tavsiyadan olish" : "Tavsiya qilish"} tone="warning" active={!!item.featured} onClick={() => void refresh(load, () => adminApi.updateSpecialist(item.id, { featured: !item.featured }))} />
                  <TableActionButton icon="trash" label="O'chirish" tone="danger" onClick={() => setSpecialistToDelete(item)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Mutaxassis qo'shish">
        <div className="space-y-3">
          <input className={field} style={{ borderColor: "var(--border)" }} placeholder="Ism" value={name} onChange={(e) => setName(e.target.value)} />
          <select className={field} style={{ borderColor: "var(--border)" }} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
          <select className={field} style={{ borderColor: "var(--border)" }} value={region} onChange={(e) => { setRegion(e.target.value); setDistrict(""); }}>
            {REGIONS.map((item) => <option key={item}>{item}</option>)}
          </select>
          <select className={field} style={{ borderColor: "var(--border)" }} value={district} onChange={(e) => setDistrict(e.target.value)}>
            <option value="">Tuman</option>
            {(DISTRICTS[region] || []).map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <input className={field} style={{ borderColor: "var(--border)" }} placeholder="Telefon" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <input className={field} style={{ borderColor: "var(--border)" }} placeholder="Narx dan" value={priceFrom} onChange={(e) => setPriceFrom(e.target.value)} />
          <textarea className={field} style={{ borderColor: "var(--border)" }} rows={3} placeholder="Qisqa tavsif" value={bio} onChange={(e) => setBio(e.target.value)} />
          {formError && <p role="alert" className="text-sm text-red-600">{formError}</p>}
          <button type="button" disabled={loading} onClick={() => void create()} className="w-full rounded-xl bg-[#00A86B] text-white font-semibold py-2.5 disabled:opacity-50">{loading ? "Kutilmoqda…" : "Saqlash"}</button>
        </div>
      </Modal>
      {selectedSpecialist && (
        <AdminDetailsModal
          title={selectedSpecialist.name}
          onClose={() => setSelectedSpecialist(null)}
          image={selectedSpecialist.image}
          gallery={selectedSpecialist.gallery}
          fields={[
            ["Holat", <StatusPill status={selectedSpecialist.status} label={selectedSpecialist.statusLabel} />],
            ["Yo'nalish", selectedSpecialist.category || selectedSpecialist.categoryId],
            ["Hudud", [selectedSpecialist.region, selectedSpecialist.district].filter(Boolean).join(", ")],
            ["Telefon", selectedSpecialist.phone],
            ["Boshlang'ich narx", selectedSpecialist.priceFrom == null ? "Kelishiladi" : formatPrice(selectedSpecialist.priceFrom)],
            ["Reyting", `${selectedSpecialist.rating} (${selectedSpecialist.reviewCount} ta sharh)`],
            ["Tavsiya", selectedSpecialist.featured ? "Ha" : "Yo'q"],
            ["Qo'shilgan sana", formatDateShort(selectedSpecialist.createdAt)],
          ]}
        >
          {selectedSpecialist.bio && <p className="whitespace-pre-wrap text-gray-700">{selectedSpecialist.bio}</p>}
        </AdminDetailsModal>
      )}
      {specialistToDelete && (
        <AdminDeleteModal
          title="Mutaxassisni o'chirish"
          name={specialistToDelete.name}
          onClose={() => setSpecialistToDelete(null)}
          onConfirm={() => run(async () => {
            await adminApi.deleteSpecialist(specialistToDelete.id);
            await refresh(load);
          })}
        />
      )}
    </div>
  );
}
