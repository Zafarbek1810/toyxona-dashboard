import TableActionButton from "../TableActionButton";
import TableLoader from "../TableLoader";
import { useTableRequest } from "../../hooks/useTableRequest";
import { useEffect, useState } from "react";
import Modal, { inputClass } from "../Modal";
import AdminDeleteModal from "./AdminDeleteModal";
import AdminDetailsModal from "./AdminDetailsModal";
import StatusPill from "../StatusPill";
import VenueForm, { draftToBody, emptyVenue, venueToDraft, type VenueDraft } from "../VenueForm";
import { adminApi } from "../../lib/api";
import type { Venue } from "../../lib/api/types";
import { STATUS_LABEL } from "../../lib/wedding";
import { formatDateShort, formatPrice } from "../../lib/format";

export default function AdminVenuesSection() {
  const [rows, setRows] = useState<Venue[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Venue | null>(null);
  const [venueToDelete, setVenueToDelete] = useState<Venue | null>(null);
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
  const [draft, setDraft] = useState<VenueDraft>(emptyVenue());
  const [error, setError] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("");
  const [uploading, setUploading] = useState(false);

  const { loading, updating, error: tableError, refresh, run } = useTableRequest();

  const load = async () => {
    setRows(await adminApi.venues());
  };

  useEffect(() => {
    void refresh(load);
  }, []);

  const save = async () => {
    if (loading || uploading) return;
    setError("");
    if (!editing && ownerPassword.trim().length < 8) {
      setError("Egasi uchun kamida 8 belgili parol kiriting");
      return;
    }
    await run(async () => {
      try {
        const body = draftToBody(draft, true);
        if (editing) await adminApi.updateVenue(editing.id, body);
        else await adminApi.createVenue({ ...body, ownerPassword });
        setOwnerPassword("");
        setOpen(false);
        await refresh(load);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Saqlanmadi");
      }
    });
  };

  return (
    <div className="max-w-[1400px] space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-gray-900">To&apos;yxonalar</h1>
          <p className="text-sm text-gray-400">{rows.length} ta zal</p>
        </div>
        <button type="button" className="rounded-xl bg-[#00A86B] text-white text-sm font-semibold px-4 py-2" onClick={() => { setEditing(null); setDraft(emptyVenue()); setOwnerPassword(""); setError(""); setOpen(true); }}>
          Qo&apos;shish
        </button>
      </div>
      {tableError && <p role="alert" className="text-sm text-red-600">{tableError}</p>}
      <div className="bg-white rounded-2xl border overflow-hidden" style={{ borderColor: "var(--border)" }}>
        <table className="w-full min-w-[980px] text-sm">
          <thead className="bg-gray-50 text-left text-xs text-gray-400">
            <tr>
              <th className="px-4 py-3">Nomi</th>
              <th className="px-4 py-3">Joylashuv</th>
              <th className="px-4 py-3">Telefon</th>
              <th className="px-4 py-3">Login</th>
              <th className="px-4 py-3">Parol</th>
              <th className="px-4 py-3">Sig&apos;im</th>
              <th className="px-4 py-3">Holat</th>
              <th className="px-4 py-3 text-right">Amallar</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <TableLoader columns={8} updating={updating} /> : rows.map((venue) => (
              <tr key={venue.id} onClick={() => setSelectedVenue(venue)} className="cursor-pointer border-t hover:bg-gray-50" style={{ borderColor: "var(--border)" }}>
                <td className="px-4 py-3 font-semibold">
                  <button type="button" aria-haspopup="dialog" className="text-left hover:underline" onClick={(event) => { event.stopPropagation(); setSelectedVenue(venue); }}>{venue.name}</button>
                </td>
                <td className="px-4 py-3 text-gray-500">{venue.region}, {venue.district}</td>
                <td className="px-4 py-3 whitespace-nowrap text-gray-700">{venue.phone || "—"}</td>
                <td className="px-4 py-3 whitespace-nowrap text-gray-700">{venue.owner?.phone || "—"}</td>
                <td className="px-4 py-3 whitespace-nowrap"><span className={venue.owner ? "rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700" : "text-gray-400"}>{venue.owner ? "O‘rnatilgan" : "—"}</span></td>
                <td className="px-4 py-3">{venue.maxGuests ? `${venue.minGuests}–${venue.maxGuests}` : "—"}</td>
                <td className="px-4 py-3"><StatusPill status={venue.status} label={venue.statusLabel || STATUS_LABEL[venue.status || ""]} /></td>
                <td className="px-4 py-3 text-right space-x-2" onClick={(event) => event.stopPropagation()}>
                  {venue.status !== "active" && (
                    <TableActionButton icon="check" label="Tasdiqlash" tone="success" onClick={() => void refresh(load, () => adminApi.setVenueStatus(venue.id, "active"))} />
                  )}
                  <TableActionButton icon="edit" label="Tahrirlash" tone="neutral" onClick={() => { setEditing(venue); setDraft(venueToDraft(venue)); setError(""); setOpen(true); }} />
                  <TableActionButton icon="trash" label="O'chirish" tone="danger" onClick={() => setVenueToDelete(venue)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={open} onClose={() => {
        if (uploading || loading) return;
        setOwnerPassword("");
        setOpen(false);
      }} title={editing ? "To'yxonani tahrirlash" : "Yangi to'yxona"} maxWidth="max-w-2xl">
        <form autoComplete="off" onSubmit={(event) => { event.preventDefault(); void save(); }}>
          <VenueForm
            draft={draft}
            onChange={setDraft}
            showStatus
            showImageLinks={!!editing}
            onUploadChange={setUploading}
            ownerPasswordField={!editing && (
              <input
                type="password"
                aria-label="To‘yxona egasining paroli"
                placeholder="Parol (kamida 8 belgi)"
                autoComplete="new-password"
                required
                minLength={8}
                value={ownerPassword}
                onChange={(event) => setOwnerPassword(event.target.value)}
                className={inputClass()}
                style={{ borderColor: "var(--border)" }}
              />
            )}
          />
          {error && <p role="alert" className="text-sm text-red-500 mt-3">{error}</p>}
          <button type="submit" disabled={loading || uploading} className="mt-4 w-full rounded-xl bg-[#00A86B] text-white font-semibold py-2.5 disabled:opacity-50">{loading ? "Kutilmoqda…" : "Saqlash"}</button>
        </form>
      </Modal>
      {selectedVenue && (
        <AdminDetailsModal
          title={selectedVenue.name}
          onClose={() => setSelectedVenue(null)}
          image={selectedVenue.image}
          gallery={selectedVenue.gallery}
          fields={[
            ["Holat", <StatusPill status={selectedVenue.status} label={selectedVenue.statusLabel} />],
            ["Joylashuv", [selectedVenue.region, selectedVenue.district].filter(Boolean).join(", ")],
            ["Manzil", selectedVenue.address],
            ["Telefon", selectedVenue.phone],
            ["Ish vaqti", selectedVenue.hours],
            ["Sig'im", selectedVenue.maxGuests ? `${selectedVenue.minGuests}–${selectedVenue.maxGuests} kishi` : null],
            ["Boshlang'ich narx", selectedVenue.priceFrom == null ? null : formatPrice(selectedVenue.priceFrom)],
            ["Egasi", selectedVenue.owner?.name],
            ["Reyting", `${selectedVenue.rating} (${selectedVenue.reviewCount} ta sharh)`],
            ["Bronlar", selectedVenue.bookingCount],
            ["Qo'shilgan sana", formatDateShort(selectedVenue.createdAt)],
          ]}
        >
          {selectedVenue.description && <p className="whitespace-pre-wrap text-gray-700">{selectedVenue.description}</p>}
          {selectedVenue.halls?.length > 0 && (
            <section>
              <h3 className="font-semibold text-gray-900">Zallar</h3>
              <ul className="mt-1 space-y-1 text-gray-700">
                {selectedVenue.halls.map((hall) => (
                  <li key={hall.id}>{hall.name} · {hall.capacity} kishi{hall.price != null && ` · ${formatPrice(hall.price)}`}</li>
                ))}
              </ul>
            </section>
          )}
          {selectedVenue.amenities?.length > 0 && <p><strong>Qulayliklar</strong><br />{selectedVenue.amenities.join(", ")}</p>}
          {selectedVenue.menu?.length > 0 && <p><strong>Menyu</strong><br />{selectedVenue.menu.join(", ")}</p>}
        </AdminDetailsModal>
      )}
      {venueToDelete && (
        <AdminDeleteModal
          title="To'yxonani o'chirish"
          name={venueToDelete.name}
          onClose={() => setVenueToDelete(null)}
          onConfirm={() => run(async () => {
            await adminApi.deleteVenue(venueToDelete.id);
            await refresh(load);
          })}
        />
      )}
    </div>
  );
}
