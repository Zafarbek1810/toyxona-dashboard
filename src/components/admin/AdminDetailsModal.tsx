import type { ReactNode } from "react";
import Modal from "../Modal";
import { mediaUrl } from "../../lib/api/client";

type AdminDetailsModalProps = {
  title: string;
  onClose: () => void;
  fields: [string, ReactNode][];
  image?: string | null;
  gallery?: string[];
  children?: ReactNode;
};

export default function AdminDetailsModal({ title, onClose, fields, image, gallery = [], children }: AdminDetailsModalProps) {
  const photos = [...new Set(image ? [image, ...gallery] : gallery)];

  return (
    <Modal open title={title} onClose={onClose} maxWidth="max-w-2xl">
      <div className="space-y-5 text-sm">
        {photos.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {photos.map((photo, index) => (
              <img key={photo} src={mediaUrl(photo)} alt={`${title} — ${index + 1}-rasm`} loading="lazy" className="h-32 w-full rounded-xl object-cover" />
            ))}
          </div>
        )}
        <dl className="grid grid-cols-2 gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-3">
          {fields.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-xs text-gray-500">{label}</dt>
              <dd className="mt-1 break-words font-medium text-gray-900">{value === "" || value == null ? "—" : value}</dd>
            </div>
          ))}
        </dl>
        {children}
      </div>
    </Modal>
  );
}
