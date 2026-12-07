import { useState } from "react";
import Modal from "../Modal";

type AdminDeleteModalProps = {
  title: string;
  name: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
};

export default function AdminDeleteModal({ title, name, onClose, onConfirm }: AdminDeleteModalProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const close = () => {
    if (!pending) onClose();
  };

  const confirm = async () => {
    setPending(true);
    setError("");
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "O'chirib bo'lmadi. Qayta urinib ko'ring.");
      setPending(false);
    }
  };

  return (
    <Modal
      open
      onClose={close}
      title={title}
      footer={
        <>
          <button type="button" autoFocus disabled={pending} onClick={close} className="rounded-xl border px-4 py-2 text-sm font-semibold text-gray-700 disabled:opacity-50">
            Bekor qilish
          </button>
          <button type="button" disabled={pending} onClick={() => void confirm()} className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
            {pending ? "O'chirilmoqda…" : "O'chirish"}
          </button>
        </>
      }
    >
      <p className="text-sm text-gray-700">«{name}»ni haqiqatan ham o‘chirmoqchimisiz?</p>
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
    </Modal>
  );
}
